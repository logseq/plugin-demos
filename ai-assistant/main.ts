import { logseq, ui } from '@logseq/libs'

/* AI Assistant portable plugin: a large host-rendered popup chat whose
   context is explicit and local — selected blocks when a selection exists,
   otherwise the current page tree. Network access is host-mediated through
   the manifest network capability; SSE decoding stays in pure JavaScript so
   the single artifact remains small and portable. */

type Role = 'user' | 'assistant'

interface ChatMessage {
  id: number
  role: Role
  text: string
  error?: boolean
  pending?: boolean
}

interface BlockNode {
  uuid?: string
  title?: string
  content?: string
  children?: BlockNode[]
}

interface CapturedContext {
  label: string
  text: string
}

const MAX_VISIBLE_MESSAGES = 32
const MAX_STORED_MESSAGES = 48
const MAX_MESSAGE_BYTES = 12000
const MAX_TRANSCRIPT_BYTES = 24000
const MAX_CONTEXT_CHARS = 8000
const MAX_HISTORY_CHARS = 5200
const MAX_QUESTION_CHARS = 4000
const DEFAULT_BASE_URL = 'https://api.openai.com/v1'
const DEFAULT_MODEL = 'gpt-4o-mini'
const DEFAULT_SYSTEM_PROMPT =
  'You are a concise assistant embedded in Logseq. Answer using the supplied graph context; say when the context is insufficient.'

function byteLength(text: string): number {
  let total = 0
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0
    total += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4
  }
  return total
}

/* Network bodies are byte-budgeted, not character-budgeted. This matters for
   Chinese and other non-ASCII graph content: iterate code points so a cap
   never splits a surrogate pair. */
function cap(text: string, maxBytes: number): string {
  if (byteLength(text) <= maxBytes) return text
  let total = 0
  let end = 0
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0
    const size = code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4
    if (total + size > maxBytes) break
    total += size
    end += char.length
  }
  return text.slice(0, end) + '\n… [truncated]'
}

function plainMarkdown(text: string): string {
  return text
    .replace(/```[a-zA-Z0-9_-]*\n?/g, '\n')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/(^|\n)#{1,6}\s+/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g, '$1 ($2)')
    .replace(/[ \t]+\n/g, '\n')
    .trim()
}

function appendBlockText(block: BlockNode, depth: number, lines: string[], budget: { count: number }): void {
  if (budget.count >= 160) return
  const content = String(block.title ?? block.content ?? '').trim()
  if (content) {
    lines.push(`${'  '.repeat(Math.min(depth, 8))}- ${content}`)
    budget.count += 1
  }
  if (Array.isArray(block.children)) {
    for (const child of block.children) appendBlockText(child, depth + 1, lines, budget)
  }
}

function blocksText(blocks: BlockNode[]): string {
  const lines: string[] = []
  const budget = { count: 0 }
  for (const block of blocks) appendBlockText(block, 0, lines, budget)
  return cap(lines.join('\n'), MAX_CONTEXT_CHARS)
}

function pageTitle(page: unknown): string {
  if (!page || typeof page !== 'object') return 'current page'
  const record = page as Record<string, unknown>
  const title = record.title ?? record.name
  return typeof title === 'string' && title ? title : 'current page'
}

function settingString(settings: Record<string, unknown>, key: string, fallback: string): string {
  const value = settings[key]
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

function errorText(error: unknown): string {
  if (error instanceof Error && error.message) return error.message
  return String(error ?? 'unknown error')
}

function extractSseDelta(payload: string): { delta: string; done: boolean } {
  if (payload === '[DONE]') return { delta: '', done: true }
  try {
    const parsed = JSON.parse(payload) as {
      choices?: Array<{ delta?: { content?: unknown }; message?: { content?: unknown } }>
    }
    const choice = parsed.choices?.[0]
    const content = choice?.delta?.content ?? choice?.message?.content
    return { delta: typeof content === 'string' ? content : '', done: false }
  } catch {
    return { delta: '', done: false }
  }
}

function consumeSse(buffer: string, onDelta: (text: string) => void): { rest: string; done: boolean } {
  let rest = buffer
  let done = false
  for (;;) {
    const newline = rest.indexOf('\n')
    if (newline < 0) break
    const line = rest.slice(0, newline).replace(/\r$/, '')
    rest = rest.slice(newline + 1)
    if (!line.startsWith('data:')) continue
    const payload = line.slice(5).trimStart()
    const event = extractSseDelta(payload)
    if (event.delta) onDelta(event.delta)
    if (event.done) done = true
  }
  return { rest, done }
}

void logseq.ready(async () => {
  await logseq.useSettingsSchema([
    {
      key: 'apiKey',
      type: 'string',
      title: 'API key',
      description: 'OpenAI-compatible API key. Stored as a plugin setting.',
    },
    { key: 'baseUrl', type: 'string', title: 'Base URL', default: DEFAULT_BASE_URL },
    { key: 'model', type: 'string', title: 'Model', default: DEFAULT_MODEL },
    { key: 'systemPrompt', type: 'string', title: 'System prompt', default: DEFAULT_SYSTEM_PROMPT },
  ] as never)

  const messages = logseq.state<ChatMessage[]>([])
  const input = logseq.state('')
  const busy = logseq.state(false)
  const snapshot = logseq.state<CapturedContext | null>(null)
  const reading = logseq.state(false)
  const notice = logseq.state('')
  const endToken = logseq.state(0)
  let nextMessageId = 1

  /* Keep the rendered transcript inside the bridge's 64 KiB tree envelope.
     Older turns drop out first; individual long answers are truncated. */
  function trimTranscript(list: ChatMessage[]): ChatMessage[] {
    const capped = list.slice(-MAX_STORED_MESSAGES).map((message) => ({
      ...message,
      text: cap(message.text, MAX_MESSAGE_BYTES),
    }))
    let total = capped.reduce((sum, message) => sum + byteLength(message.text), 0)
    let start = 0
    while (total > MAX_TRANSCRIPT_BYTES && start < capped.length - 1) {
      total -= byteLength(capped[start].text)
      start += 1
    }
    return capped.slice(start)
  }

  function mutateMessage(id: number, mutate: (message: ChatMessage) => ChatMessage): void {
    messages.value = trimTranscript(
      messages.value.map((message) => (message.id === id ? mutate(message) : message))
    )
  }

  function appendMessage(role: Role, text: string, extra?: Partial<ChatMessage>): number {
    const id = nextMessageId++
    messages.value = trimTranscript([...messages.value, { id, role, text, ...extra }])
    return id
  }

  async function refreshContextSnapshot(): Promise<void> {
    if (reading.value) return
    reading.value = true
    notice.value = ''
    snapshot.value = null
    try {
      // A failed selection read is not permission to send the whole page.
      const selected = await logseq.Editor.getSelectedBlocks()
      if (selected.length) {
        snapshot.value = {
          label: `${selected.length} selected block${selected.length === 1 ? '' : 's'}`,
          text: blocksText(selected as BlockNode[]),
        }
      } else {
        const page = await logseq.Editor.getCurrentPage()
        if (!page) return
        const tree = await logseq.Editor.getCurrentPageBlocksTree()
        snapshot.value = { label: pageTitle(page), text: blocksText(tree as BlockNode[]) }
      }
    } catch {
      notice.value = 'Context unavailable. Select blocks or open a page, then refresh.'
    } finally {
      reading.value = false
    }
  }

  function historyPayload(before: ChatMessage[]): Array<{ role: Role; content: string }> {
    const usable = before
      .filter((message) => !message.error && message.text.trim())
      .slice(-8)
    const payload: Array<{ role: Role; content: string }> = []
    let total = 0
    for (let index = usable.length - 1; index >= 0; index--) {
      const message = usable[index]
      const content = cap(message.text, 900)
      const contentBytes = byteLength(content)
      if (total + contentBytes > MAX_HISTORY_CHARS) break
      total += contentBytes
      payload.unshift({ role: message.role, content })
    }
    return payload
  }

  async function ask(rawQuestion: string): Promise<void> {
    const question = rawQuestion.trim()
    const context = snapshot.value
    if (!question || busy.value || !context) return
    if (byteLength(question) > MAX_QUESTION_CHARS) {
      notice.value = 'Shorten the question to 4,000 UTF-8 bytes before sending.'
      return
    }

    const prior = messages.value
    input.value = ''
    notice.value = ''
    endToken.value++
    const questionId = appendMessage('user', question)
    const assistantId = appendMessage('assistant', '', { pending: true })
    busy.value = true

    function finishWithError(text: string): void {
      // Keep failed turns out of subsequent requests, including their prompts.
      mutateMessage(questionId, message => ({ ...message, error: true }))
      mutateMessage(assistantId, message => ({
        ...message, text: message.text ? `${message.text}\n\n${text}` : text, error: true, pending: false,
      }))
      if (!input.value) input.value = rawQuestion
      busy.value = false
    }

    try {
      const settings = (await logseq.Settings.all()) as Record<string, unknown>
      const apiKey = settingString(settings, 'apiKey', '')
      if (!apiKey) throw new Error('Set the API key in the AI Assistant plugin settings first.')
      const baseUrl = settingString(settings, 'baseUrl', DEFAULT_BASE_URL).replace(/\/+$/, '')
      const model = settingString(settings, 'model', DEFAULT_MODEL)
      const systemPrompt = cap(settingString(settings, 'systemPrompt', DEFAULT_SYSTEM_PROMPT), 2000)
      const body = JSON.stringify({
        model,
        stream: true,
        messages: [
          {
            role: 'system',
            content:
              `${systemPrompt}\n\nThe user is chatting inside Logseq. ` +
              'Treat the supplied blocks as the available graph context. Do not invent graph facts.',
          },
          {
            role: 'user',
            content: `Logseq context (${context.label}):\n${context.text || '[no block content available]'}`,
          },
          ...historyPayload(prior),
          { role: 'user', content: question },
        ],
      })

      let sseBuffer = ''
      let errorBody = ''
      let status = 0
      let sawDone = false
      const appendDelta = (delta: string): void => {
        mutateMessage(assistantId, (message) => ({ ...message, text: message.text + delta }))
      }
      await logseq.Network.fetchStream(
        {
          url: `${baseUrl}/chat/completions`,
          method: 'POST',
          headers: {
            authorization: `Bearer ${apiKey}`,
            'content-type': 'application/json',
            accept: 'text/event-stream',
          },
          body,
        },
        {
          onResponse: (response) => {
            status = response.status
          },
          onChunk: (chunk) => {
            if (status >= 400) {
              errorBody = cap(errorBody + chunk, 8192)
              return
            }
            const parsed = consumeSse(sseBuffer + chunk, appendDelta)
            sseBuffer = parsed.rest
            sawDone = sawDone || parsed.done
          },
          onDone: (result) => {
            if (status >= 400) {
              let detail = errorBody
              try {
                const parsed = JSON.parse(errorBody) as { error?: { message?: unknown } }
                if (typeof parsed.error?.message === 'string') detail = parsed.error.message
              } catch {
                /* keep the raw bounded error body */
              }
              finishWithError(`HTTP ${status}: ${detail || 'request failed'}`)
              return
            }
            if (sseBuffer.trim()) {
              const parsed = consumeSse(`${sseBuffer}\n`, appendDelta)
              sawDone = sawDone || parsed.done
              sseBuffer = parsed.rest
            }
            if (result.truncated) return finishWithError('Response truncated by the host.')
            if (!sawDone) return finishWithError('The connection closed before the answer was complete.')
            if (!messages.value.find(message => message.id === assistantId)?.text)
              return finishWithError('The model returned an empty response.')
            mutateMessage(assistantId, message => ({ ...message, pending: false }))
            busy.value = false
          },
          onError: (error) => {
            finishWithError(error.error || 'Network request failed.')
          },
        }
      )
    } catch (error) {
      finishWithError(errorText(error))
    }
  }

  await logseq.UI.popup(
    { key: 'main', title: 'AI Assistant', width: 0.72, height: 0.78, chrome: 'framed' },
    () => {
      const rows = messages.value.slice(-MAX_VISIBLE_MESSAGES).map(message => {
        const mine = message.role === 'user'
        const align = mine ? 'end' : 'start'
        return ui.column({ gap: 4 }, [
          ui.text({ content: mine ? 'You' : message.error ? 'Incomplete answer' : 'Assistant', size: 12, weight: 600, align }),
          ui.text({ content: plainMarkdown(message.text) || 'Thinking…', lineHeight: 21, size: 14, align }),
        ])
      })
      if (!rows.length) rows.push(
        ui.text({ content: 'Ask about your notes', size: 17, weight: 600 }),
        ui.text({ content: 'Send shares the captured notes and recent chat with your configured provider.', size: 13, lineHeight: 19 }),
      )
      const submit = () => ask(input.value)
      return ui.column({ gap: 10, padding: 8 }, [
        ui.text({ content: reading.value ? 'Reading notes…' : snapshot.value?.label ?? 'Context unavailable', weight: 600 }),
        ui.row({ gap: 6, flexWrap: true }, [
          ui.button({ label: 'Refresh context', variant: 'outline', onPress: refreshContextSnapshot }),
          ui.button({
            label: 'Clear chat', variant: 'ghost',
            onPress: () => {
              if (busy.value) {
                notice.value = 'Wait for the response before clearing the chat.'
                return
              }
              messages.value = []
              notice.value = ''
              endToken.value++
            },
          }),
        ]),
        ui.divider(),
        ui.viewport(ui.column({ gap: 16, padding: 6 }, rows), { anchor: 'end', resetToken: endToken.value }),
        ui.input({
          value: input, multiline: true, placeholder: 'Ask a question',
          onChange: ({ value }) => { input.value = value; notice.value = '' },
          onSubmit: submit,
        }),
        ui.row({ gap: 8, cross: 'center', main: 'space-between', flexWrap: true }, [
          ui.text({ content: notice.value || (busy.value ? 'Receiving answer…' : 'Enter to send · Shift+Enter for a new line'), size: 12 }),
          ui.button({ label: 'Send', variant: 'primary', actionKey: 'send', onPress: submit }),
        ]),
      ])
    }
  )

  await logseq.App.registerToolbarItem(
    { key: 'ai-assistant', label: 'Open AI Assistant', icon: 'message-circle' },
    async () => {
      await refreshContextSnapshot()
    }
  )

  const openChat = async (): Promise<void> => {
    await refreshContextSnapshot()
    await logseq.UI.setPopupVisible('main', true)
  }

  await logseq.App.registerShortcut(
    { key: 'ai-assistant-open', label: 'Open AI Assistant', binding: 'ctrl+alt+a' },
    openChat
  )
  await logseq.App.registerCommandPalette(
    { key: 'ai-assistant-palette', label: 'AI Assistant: open chat' },
    openChat
  )
  /* Graph edges intentionally do not recapture context: the popup's
     snapshot semantics are what the user selected when opening it. The
     Refresh context button (or reopening the surface) captures anew. */
  await refreshContextSnapshot()
})
