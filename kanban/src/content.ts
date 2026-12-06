import type { InlineRun } from './model'
import { readBlock } from './host'

const MARKERS = [
  'NOW',
  'LATER',
  'DOING',
  'DONE',
  'CANCELLED',
  'CANCELED',
  'IN-PROGRESS',
  'TODO',
  'WAITING',
  'WAIT',
]

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/* Intentional parity fix: the release replaced marker literals anywhere, so
   words containing TODO/NOW/etc. lost letters. A marker is suppressed only as
   an alphanumeric-delimited token; all other v3.8.1 stripping semantics stay
   formatting-only and have no write side effects. */
export function removeMarkers(text: string): string {
  let result = text
  for (const marker of MARKERS) {
    const rx = new RegExp(`(^|[^\\p{L}\\p{N}_])${escapeRegExp(marker)}(?=$|[^\\p{L}\\p{N}_])`, 'u')
    result = result.replace(rx, '$1')
  }
  return result
}

export function stripTaskMetadata(content: string): string {
  let text = removeMarkers(content)
  const logbook = text.indexOf(':LOGBOOK:')
  if (logbook >= 0) text = text.substring(0, logbook)
  if (text.includes('SCHEDULED:') || text.includes('DEADLINE:')) {
    text = text.replace(/(SCHEDULED|DEADLINE): <\d{4}-\d{2}-\d{2} [A-Za-z]{3} \d{2}:\d{2}>/g, '')
  }
  return text
}

type TokenKind = 'image' | 'block-ref' | 'tag' | 'page' | 'markdown-link' | 'url' | 'bold' | 'italic'

interface Token {
  readonly start: number
  readonly end: number
  readonly kind: TokenKind
  readonly priority: number
  readonly raw: string
  readonly groups: readonly (string | undefined)[]
}

const UUID_RE = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}'

function collect(
  output: Token[],
  text: string,
  regex: RegExp,
  kind: TokenKind,
  priority: number,
  adjust?: (match: RegExpExecArray) => { start: number; end: number } | undefined
): void {
  regex.lastIndex = 0
  for (let match = regex.exec(text); match; match = regex.exec(text)) {
    if (match[0].length === 0) {
      regex.lastIndex += 1
      continue
    }
    const range = adjust?.(match) ?? { start: match.index, end: match.index + match[0].length }
    if (!range || range.end <= range.start) continue
    output.push({
      start: range.start,
      end: range.end,
      kind,
      priority,
      raw: text.slice(range.start, range.end),
      groups: match.slice(1),
    })
  }
}

function trimUrl(match: RegExpExecArray): { start: number; end: number } | undefined {
  let url = match[0]
  /* Keep query strings, fragments and paths (the release's host/path regex
     truncated them), while excluding ordinary sentence punctuation. */
  url = url.replace(/[.,;:!?]+$/g, '')
  if (!url) return undefined
  return { start: match.index, end: match.index + url.length }
}

function tokenize(text: string): Token[] {
  const candidates: Token[] = []
  collect(
    candidates,
    text,
    /!\[([^\]\n]*)\]\((\.\.\/assets\/[^)\s]+)\)(\{[^}\n]*\})?/g,
    'image',
    0
  )
  collect(candidates, text, new RegExp(`\\(\\((${UUID_RE})\\)\\)`, 'g'), 'block-ref', 1)
  /* The release's unbracketed multi-word tag expression could swallow the
     following prose word (for example the host of a URL). Preserve deliberate
     multi-word #[[tag names]], while bare #tag remains one word. */
  collect(candidates, text, /#(?:\[\[(\w+(?:[ \t]+\w+)*)\]\]|(\w+))/g, 'tag', 2)
  collect(candidates, text, /\[\[([^\]\n]+)\]\]/g, 'page', 3)
  collect(candidates, text, /\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/gi, 'markdown-link', 4)
  collect(candidates, text, /https:\/\/[^\s<>"']+/gi, 'url', 5, trimUrl)
  collect(candidates, text, /\*\*([^\n]+?)\*\*/g, 'bold', 6)
  collect(
    candidates,
    text,
    /(^|[^*])\*([^*\n]+?)\*(?!\*)/g,
    'italic',
    7,
    (match) => ({
      start: match.index + (match[1]?.length ?? 0),
      end: match.index + match[0].length,
    })
  )
  candidates.sort((a, b) => a.start - b.start || a.priority - b.priority || b.end - a.end)
  const accepted: Token[] = []
  let occupiedUntil = -1
  for (const candidate of candidates) {
    if (candidate.start < occupiedUntil) continue
    accepted.push(candidate)
    occupiedUntil = candidate.end
  }
  return accepted
}

function firstNumericAfter(prefix: string, text: string | undefined): number | undefined {
  if (!text) return undefined
  const escaped = escapeRegExp(prefix)
  const match = new RegExp(`${escaped}(.*?)(\\d+)`).exec(text)
  if (!match) return undefined
  const value = Number(match[2])
  return Number.isFinite(value) && value > 0 ? value : undefined
}

function assetPath(value: string | undefined): string | undefined {
  if (!value || !value.startsWith('../assets/')) return undefined
  const filename = value.slice('../assets/'.length)
  if (!filename || filename.includes('\\') || filename.split('/').some((part) => part === '..')) return undefined
  return filename
}

function plain(text: string, bold = false, italic = false): InlineRun[] {
  if (!text) return []
  const run: { kind: 'text'; text: string; bold?: boolean; italic?: boolean } = { kind: 'text', text }
  if (bold) run.bold = true
  if (italic) run.italic = true
  return [run]
}

async function resolveBlockReference(uuid: string): Promise<string | null> {
  try {
    const block = await readBlock(uuid)
    if (!block) return null
    const content = String((block as { content?: unknown }).content ?? (block as { title?: unknown }).title ?? '')
    /* v3.8.1 uses the text before the textual id:: property. When that
       property is absent this can legitimately be empty; do not expand
       recursively. References are deliberately not cached across snapshots:
       a graph-change refresh must see the target's current text. */
    const idIndex = content.indexOf('id:: ')
    return idIndex >= 0 ? content.substring(0, idIndex) : ''
  } catch {
    return null
  }
}

/* Card-preview formatter. Unlike the release's chain of lossy replacements,
   this tokenizer owns one non-overlapping source partition: adjacent text,
   multiple references, complete URLs and repeated emphasis survive. The token
   priority follows the release pipeline (image/block/tag/page/link/emphasis),
   while malformed or unresolved constructs remain literal. */
export async function formatCardContent(content: string): Promise<InlineRun[]> {
  if (!content) return []
  const stripped = stripTaskMetadata(content)
  const tokens = tokenize(stripped)
  const referenceTexts = new Map<string, string | null>()
  const referenceUuids = tokens.filter((token) => token.kind === 'block-ref').map((token) => token.groups[0]!)
  const pageUuidTokens = tokens.filter((token) => token.kind === 'page' && new RegExp(`^${UUID_RE}$`).test(token.groups[0] ?? ''))
  await Promise.all([
    ...[...new Set(referenceUuids)].map(async (uuid) => {
      referenceTexts.set(uuid, await resolveBlockReference(uuid))
    }),
    ...[...new Set(pageUuidTokens.map((token) => token.groups[0]!))].map(async (uuid) => {
      try {
        const block = await readBlock(uuid)
        const title = String((block as { title?: unknown } | null)?.title ?? (block as { content?: unknown } | null)?.content ?? '')
        referenceTexts.set(`page:${uuid}`, title || null)
      } catch {
        referenceTexts.set(`page:${uuid}`, null)
      }
    }),
  ])

  const runs: InlineRun[] = []
  let cursor = 0
  const pushText = (value: string) => {
    runs.push(...plain(value))
  }

  for (const token of tokens) {
    pushText(stripped.slice(cursor, token.start))
    cursor = token.end
    if (token.kind === 'bold') {
      runs.push(...plain(token.groups[0] ?? '', true))
    } else if (token.kind === 'italic') {
      runs.push(...plain(token.groups[1] ?? '', false, true))
    } else if (token.kind === 'page') {
      const rawName = token.groups[0] ?? ''
      const resolved = referenceTexts.get(`page:${rawName}`)
      const name = resolved ?? rawName
      runs.push({ kind: 'link', text: name, target: { kind: 'page', name } })
    } else if (token.kind === 'tag') {
      const name = token.groups[0] ?? token.groups[1] ?? ''
      const badge = name !== 'A' && name !== 'B' && name !== 'C'
      runs.push({ kind: 'link', text: name, target: { kind: 'page', name }, badge })
    } else if (token.kind === 'markdown-link') {
      const label = token.groups[0] ?? ''
      const url = token.groups[1] ?? ''
      runs.push({ kind: 'link', text: label, target: { kind: 'external', url } })
    } else if (token.kind === 'url') {
      const url = token.raw
      runs.push({ kind: 'link', text: url, target: { kind: 'external', url } })
    } else if (token.kind === 'image') {
      const filename = assetPath(token.groups[1])
      if (!filename) {
        pushText(token.raw)
        continue
      }
      const dimensions = token.groups[2]
      const height = firstNumericAfter(':height', dimensions)
      const width = firstNumericAfter(':width', dimensions)
      const image: { kind: 'image'; url: string; alt: string; width?: number; height?: number } = {
        kind: 'image',
        url: `asset:${filename}`,
        alt: token.groups[0] ?? '',
      }
      if (width !== undefined) image.width = width
      if (height !== undefined) image.height = height
      runs.push(image)
    } else if (token.kind === 'block-ref') {
      const uuid = token.groups[0] ?? ''
      const text = referenceTexts.get(uuid)
      if (text === null || text === undefined) pushText(token.raw)
      else runs.push({ kind: 'link', text, target: { kind: 'block', uuid } })
    }
  }
  pushText(stripped.slice(cursor))
  return runs
}

export function inlinePlainText(runs: InlineRun[]): string {
  return runs
    .map((run) => {
      if (run.kind === 'image') return run.alt
      return run.text
    })
    .join('')
}
