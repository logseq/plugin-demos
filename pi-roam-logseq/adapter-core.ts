import type { Entry } from '../shared/agents.ts'
export type { Entry, Session } from '../shared/agents.ts'

export type SignInTarget = {
  origin: string
  path: string
  token: string
  webSocket: string
}

const SIGN_IN_PATH = /^\/_pi-roam\/sign-in\/(?:owner|link)\/$/

function loopback(hostname: string): boolean {
  const host = hostname.toLowerCase()
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '::1'
}

/** Parse a local Pi Roam owner or device sign-in link without exposing its token in errors. */
export function parseSignInLink(input: string): SignInTarget {
  let url: URL
  try {
    url = new URL(input.trim())
  } catch {
    throw new Error('invalid sign-in link')
  }
  if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !loopback(url.hostname)) {
    throw new Error('sign-in link must use a loopback HTTP address')
  }
  if (url.username || url.password || url.search || !SIGN_IN_PATH.test(url.pathname))
    throw new Error('not a Pi Roam sign-in link')
  const token = url.hash.slice(1)
  if (token === '' || token.includes('/') || token.includes('#'))
    throw new Error('sign-in link has no usable token')
  const origin = url.origin
  const webSocket = `${url.protocol === 'https:' ? 'wss' : 'ws'}://${url.host}/chord`
  return { origin, path: url.pathname, token, webSocket }
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function textParts(content: unknown): string[] {
  if (typeof content === 'string') return [content]
  if (!Array.isArray(content)) return []
  const text: string[] = []
  for (const part of content) {
    if (object(part) && part.type === 'text' && typeof part.text === 'string') text.push(part.text)
  }
  return text
}

function joined(content: unknown): string {
  return textParts(content).join('\n\n')
}

function firstModel(entry: Record<string, unknown>): Record<string, unknown> | undefined {
  const model = entry.model
  return Array.isArray(model) && object(model[0]) ? model[0] : undefined
}

function inputText(entry: Record<string, unknown>): string {
  const data = entry.data
  if (object(data) && typeof data.said === 'string') return data.said
  const message = firstModel(entry)
  const content = message?.content
  if (!Array.isArray(content)) return joined(content)
  const expansions =
    object(data) && Array.isArray(data.mentions)
      ? data.mentions.reduce(
          (sum, mention) =>
            sum + (object(mention) && typeof mention.blocks === 'number' ? mention.blocks : 0),
          0,
        )
      : 0
  const hasAuthor = object(data) && object(data.author)
  const hasChat = object(data) && object(data.chat)
  const start = hasAuthor ? (hasChat ? 2 : 1) : 0
  const end = Math.max(start, content.length - expansions)
  return textParts(content.slice(start, end)).join('\n\n')
}

function assistantText(message: Record<string, unknown>): { text: string; calls: Record<string, unknown>[] } {
  const content = Array.isArray(message.content) ? message.content : []
  const text: string[] = []
  const calls: Record<string, unknown>[] = []
  for (const part of content) {
    if (!object(part)) continue
    if (part.type === 'text' && typeof part.text === 'string') text.push(part.text)
    else if (part.type === 'toolCall') calls.push(part)
  }
  return { text: text.join('\n\n'), calls }
}

function toolResultText(message: Record<string, unknown>): string {
  const name = typeof message.toolName === 'string' ? message.toolName : 'tool'
  const text = joined(message.content)
  const failed = message.isError === true ? ' (error)' : ''
  return text === '' ? `${name}${failed}` : `${name}${failed}\n${text}`
}

function callText(call: Record<string, unknown>): string {
  const name = typeof call.name === 'string' ? call.name : 'tool'
  const args = object(call.arguments)
    ? JSON.stringify(call.arguments)
    : object(call.args) && object(call.args.value)
      ? JSON.stringify(call.args.value)
      : ''
  return args === '' || args === '{}' ? name : `${name}\n${args}`
}

/** Map committed Durable entries and the current live generation/tools to provider entries. */
export function transcriptEntries(records: readonly unknown[], live?: unknown): Entry[] {
  const entries: Entry[] = []
  const calls = new Map<string, Entry>()
  const completed = new Set<string>()
  function addCall(prefix: string, call: Record<string, unknown>) {
    const id = typeof call.id === 'string' ? call.id : undefined
    if (id && (calls.has(id) || completed.has(id))) return
    const row: Entry = { id: `${prefix}:call:${id ?? entries.length}`, role: 'tool', text: callText(call) }
    entries.push(row)
    if (id) calls.set(id, row)
  }
  for (const item of records) {
    if (!object(item) || typeof item.id !== 'number' || typeof item.kind !== 'string') continue
    const id = `e:${item.id}`
    const message = firstModel(item)
    if (item.kind === 'pi.user' || item.kind === 'pi.harness.input' || item.kind === 'pi.sessions.chat') {
      const text = inputText(item)
      if (text.trim() !== '') entries.push({ id, role: 'user', text })
      continue
    }
    if (item.kind === 'pi.assistant' && message !== undefined) {
      const answer = assistantText(message)
      if (answer.text.trim() !== '') entries.push({ id, role: 'assistant', text: answer.text })
      for (const call of answer.calls) addCall(id, call)
      if (message.stopReason === 'aborted')
        entries.push({ id: `${id}:stopped`, role: 'system', text: 'Run stopped' })
      else if (message.stopReason === 'error')
        entries.push({ id: `${id}:error`, role: 'system', text: 'Run failed' })
      continue
    }
    if (item.kind === 'pi.tool-result' && message !== undefined) {
      const callId = typeof message.toolCallId === 'string' ? message.toolCallId : ''
      entries.push({ id, role: 'tool', text: toolResultText(message) })
      if (callId !== '') completed.add(callId)
      continue
    }
    if (item.kind === 'pi.compaction') entries.push({ id, role: 'system', text: 'Context compacted' })
    else if (item.kind === 'pi.reset') entries.push({ id, role: 'system', text: 'Context reset' })
    else if (item.kind === 'pi.system') {
      const text = message === undefined ? '' : joined(message.content)
      if (text.trim() !== '') entries.push({ id, role: 'system', text })
    }
  }
  if (object(live)) {
    const generation = live.generation
    if (object(generation) && object(generation.message)) {
      const answer = assistantText(generation.message)
      if (answer.text.trim() !== '') entries.push({ id: 'live:answer', role: 'assistant', text: answer.text })
      for (const call of answer.calls) addCall('live', call)
    }
    if (Array.isArray(live.tools)) {
      for (const slot of live.tools) {
        if (!object(slot) || typeof slot.callId !== 'string' || completed.has(slot.callId)) continue
        const name = typeof slot.name === 'string' ? slot.name : 'tool'
        const output = typeof slot.output === 'string' && slot.output !== '' ? `\n${slot.output}` : ''
        const row = calls.get(slot.callId)
        if (row) row.text += output
        else entries.push({ id: `live:tool:${slot.callId}`, role: 'tool', text: `${name}${output}` })
      }
    }
    const last = entries.at(-1)
    if (object(live.runFailure) && !last?.id.endsWith(':error') && !last?.id.endsWith(':stopped')) {
      const text = live.runFailure.reason === 'no_model' ? 'No model configured in Pi Roam.' : 'Run failed'
      entries.push({ id: 'live:failure', role: 'system', text })
    }
  }
  return entries
}

/** Extract the live document from a Durable conversation view value. */
export function liveOf(view: unknown): unknown {
  if (!object(view) || !object(view.docs)) return undefined
  return view.docs['pi.live']
}

/** Entries of a Durable conversation view value. */
export function entriesOfView(view: unknown): unknown[] {
  return object(view) && Array.isArray(view.entries) ? view.entries : []
}
