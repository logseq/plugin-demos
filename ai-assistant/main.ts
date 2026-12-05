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
  const content = String(block.content ?? '').trim()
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
  const contextLabel = logseq.state('Context: current page (not refreshed yet)')
  let contextSnapshot: CapturedContext | null = null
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

  async function captureContext(): Promise<CapturedContext> {
    let selected: BlockNode[] = []
    try {
      selected = (await logseq.Editor.getSelectedBlocks()) as BlockNode[]
    } catch {
      selected = []
    }
    if (selected.length > 0) {
      const label = `${selected.length} selected block${selected.length === 1 ? '' : 's'}`
      contextLabel.value = `Context: ${label}`
      return { label, text: blocksText(selected) }
    }

    let title = 'current page'
    let tree: BlockNode[] = []
    try {
      title = pageTitle(await logseq.Editor.getCurrentPage())
    } catch {
      title = 'current page'
    }
    try {
      tree = (await logseq.Editor.getCurrentPageBlocksTree()) as BlockNode[]
    } catch {
      tree = []
    }
    const label = `current page: ${title}`
    contextLabel.value = `Context: ${label}`
    return { label, text: blocksText(tree) }
  }

  async function refreshContextSnapshot(): Promise<void> {
    try {
      contextSnapshot = await captureContext()
    } catch {
      contextSnapshot = null
      contextLabel.value = 'Context: unavailable'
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
    const question = cap(rawQuestion.trim(), MAX_QUESTION_CHARS)
    if (!question || busy.value) return

    const prior = messages.value
    input.value = ''
    appendMessage('user', question)
    const assistantId = appendMessage('assistant', '', { pending: true })
    busy.value = true

    try {
      const settings = (await logseq.Settings.all()) as Record<string, unknown>
      const apiKey = settingString(settings, 'apiKey', '')
      if (!apiKey) throw new Error('Set the API key in the AI Assistant plugin settings first.')
      const baseUrl = settingString(settings, 'baseUrl', DEFAULT_BASE_URL).replace(/\/+$/, '')
      const model = settingString(settings, 'model', DEFAULT_MODEL)
      const systemPrompt = cap(settingString(settings, 'systemPrompt', DEFAULT_SYSTEM_PROMPT), 2000)
      /* Submit uses the invocation-time snapshot. Selection is transient:
         clicking or submitting the popup clears the live outliner selection,
         so re-reading here would silently widen the question to the whole
         page. Explicit Refresh or reopening the surface captures anew. */
      const context = contextSnapshot ?? (await captureContext())
      contextSnapshot = context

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
      const finishWithError = (text: string): void => {
        mutateMessage(assistantId, (message) => ({
          ...message,
          text: message.text ? `${message.text}\n\n[stream failed: ${text}]` : text,
          error: true,
          pending: false,
        }))
        busy.value = false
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
            mutateMessage(assistantId, (message) => ({
              ...message,
              text:
                message.text ||
                (result.truncated
                  ? 'The response was truncated by the host network budget before any text arrived.'
                  : sawDone
                    ? 'The model returned an empty response.'
                    : 'The stream ended before the model completed its response.'),
              error: result.truncated || (!message.text && !sawDone),
              pending: false,
            }))
            busy.value = false
          },
          onError: (error) => {
            finishWithError(error.error || 'Network request failed.')
          },
        }
      )
    } catch (error) {
      mutateMessage(assistantId, (message) => ({
        ...message,
        text: errorText(error),
        error: true,
        pending: false,
      }))
      busy.value = false
    }
  }

  function visibleMessage(index: number): ChatMessage | null {
    const visible = messages.value.slice(-MAX_VISIBLE_MESSAGES)
    return visible[index] ?? null
  }

  function slotText(index: number, role: Role): string {
    const message = visibleMessage(index)
    if (!message || message.role !== role) return ''
    const speaker = role === 'user' ? 'You' : 'AI'
    const text = plainMarkdown(message.text)
    const cursor = message.pending ? ' ▍' : ''
    const prefix = message.error ? `${speaker} error` : speaker
    return `${prefix} · ${text}${cursor}\n`
  }

  await logseq.UI.popup(
    { key: 'main', title: 'AI Assistant', width: 0.72, height: 0.78, chrome: 'framed' },
    () => {
      /* Fixed positional slots keep the tree shape stable. Appending a chat
         message and streaming into it therefore update text props in place
         instead of remounting the popup and stealing focus from the input. */
      const rows = Array.from({ length: MAX_VISIBLE_MESSAGES }, (_, index) =>
        ui.row({ gap: 8 }, [
          ui.text({ content: slotText(index, 'assistant'), size: 13, lineHeight: 19 }),
          ui.spacer({ fraction: 1 }),
          ui.text({ content: slotText(index, 'user'), size: 13, lineHeight: 19, align: 'end' }),
        ])
      )
      return ui.column({ gap: 8, padding: 4, grow: 1 }, [
        ui.row({ gap: 8, cross: 'center' }, [
          ui.text({ content: contextLabel, size: 12 }),
          ui.spacer({ fraction: 1 }),
          ui.button({
            label: 'Refresh context',
            variant: 'ghost',
            onPress: () => {
              void refreshContextSnapshot()
            },
          }),
        ]),
        ui.scroll(
          ui.column({ gap: 0, padding: 2 }, rows),
          { grow: 1 }
        ),
        ui.text({ content: busy.value ? 'Assistant is thinking…' : '', size: 12 }),
        ui.row({ gap: 8, cross: 'end' }, [
          ui.column({ grow: 1 }, [
            ui.input({
              value: input,
              placeholder: 'Ask about the selected blocks or current page…',
              onChange: (args) => {
                input.value = String((args as { value?: unknown }).value ?? '')
              },
              onSubmit: () => {
                void ask(input.value)
              },
            }),
          ]),
          ui.button({
            label: 'Send',
            variant: 'primary',
            onPress: () => {
              void ask(input.value)
            },
          }),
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
  void refreshContextSnapshot()
})
