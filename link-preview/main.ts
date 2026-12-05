import { Parser } from 'htmlparser2'
import { logseq, ui } from '@logseq/libs'

/* Link Preview portable plugin. HTML parsing, metadata precedence, card
   composition, caching and command behavior live here; the host supplies only
   link-hover input, macro occurrence slots, popup placement and network. */

const urlRegex = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)$/
const conversionLabel = '[Link Preview] Convert current link to a Link Card 🪧'
const staticLabel = '[Link Preview] Insert a static Link Card (will be very long)'
const conversionWarning = 'The block content does not seem to be a valid URL'
const staticWarning = 'This does not seem to be a valid URL'
const promptPlaceholder = 'Give a valid URL'
const failedMetadata = 'Failed to load link metadata'
const loadingText = 'loading ...'

interface Metadata {
  url: string
  title: string
  description: string
  contentType: string
  images: string[]
  favicons: string[]
  anchorText?: string
  error?: boolean
}

const cache = new Map<string, Promise<Metadata>>()

/* QuickJS is deliberately a bare ECMAScript runtime: it has no DOM URL
   constructor. Keep resolution small and local instead of exposing a host
   object or pulling in a spec polyfill many times the size of this plugin. */
function splitHttpUrl(url: string): { scheme: string; origin: string; path: string } | undefined {
  const match = /^(https?):\/\/([^/?#]*)((?:\/[^?#]*)?)(?:\?[^#]*)?(?:#.*)?$/i.exec(url)
  if (!match) return undefined
  return { scheme: match[1].toLowerCase(), origin: `${match[1].toLowerCase()}://${match[2]}`, path: match[3] || '/' }
}

function removeDotSegments(path: string): string {
  const absolute = path.startsWith('/')
  const trailing = path.endsWith('/')
  const parts: string[] = []
  for (const part of path.split('/')) {
    if (part === '' || part === '.') continue
    if (part === '..') parts.pop()
    else parts.push(part)
  }
  return `${absolute ? '/' : ''}${parts.join('/')}${trailing && parts.length ? '/' : ''}` || (absolute ? '/' : '')
}

function absoluteUrl(value: string | undefined, base: string): string | undefined {
  if (!value) return undefined
  const input = value.trim()
  if (!input || /[\u0000-\u0020]/.test(input)) return undefined
  const parsedBase = splitHttpUrl(base)
  if (!parsedBase) return undefined
  if (/^https?:\/\//i.test(input)) return splitHttpUrl(input) ? input : undefined
  if (/^[a-z][a-z0-9+.-]*:/i.test(input)) return undefined
  if (input.startsWith('//')) {
    const resolved = `${parsedBase.scheme}:${input}`
    return splitHttpUrl(resolved) ? resolved : undefined
  }
  if (input.startsWith('/')) return parsedBase.origin + removeDotSegments(input)
  const withoutHash = input.replace(/^#.*$/, '')
  const queryIndex = withoutHash.search(/[?#]/)
  const relativePath = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash
  const suffix = queryIndex >= 0 ? withoutHash.slice(queryIndex) : ''
  const directory = parsedBase.path.replace(/\/[^/]*$/, '/')
  return parsedBase.origin + removeDotSegments(directory + relativePath) + suffix
}

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

function firstDefined(...values: Array<string | undefined>): string {
  for (const value of values) if (value && value.trim()) return decodeEntities(value)
  return ''
}

/* Exact precedence used by link-preview-js for the fields cards consume:
   OpenGraph before Twitter before plain HTML metadata. Multiple og:image /
   twitter:image values preserve document order; only the first is displayed.
   The parser is incremental: network chunks can be written one at a time and
   a truncated or head-only prefix still yields the metadata seen so far. */
function createHtmlMetadataParser(url: string): {
  parser: Parser
  complete: () => boolean
  result: () => Pick<Metadata, 'title' | 'description' | 'images' | 'favicons'>
} {
  const meta = new Map<string, string[]>()
  const icons: string[] = []
  let inTitle = false
  let titleText = ''
  let headClosed = false
  let bodyStarted = false
  const put = (key: string, content: string | undefined) => {
    if (!content) return
    const existing = meta.get(key) ?? []
    existing.push(content)
    meta.set(key, existing)
  }
  const parser = new Parser({
    onopentag(name, attrs) {
      const tag = name.toLowerCase()
      if (tag === 'title') inTitle = true
      else if (tag === 'body') bodyStarted = true
      if (tag === 'meta') {
        const key = String(attrs.property ?? attrs.name ?? '').toLowerCase()
        if (key) put(key, attrs.content)
      } else if (tag === 'link') {
        const rel = String(attrs.rel ?? '').toLowerCase()
        if (/(^|\s)(shortcut icon|icon|apple-touch-icon|apple-touch-icon-precomposed)(\s|$)/.test(rel)) {
          const href = absoluteUrl(attrs.href, url)
          if (href) icons.push(href)
        }
      }
    },
    ontext(text) {
      if (inTitle) titleText += text
    },
    onclosetag(name) {
      const tag = name.toLowerCase()
      if (tag === 'title') inTitle = false
      else if (tag === 'head') headClosed = true
    },
  }, { decodeEntities: true })
  const result = () => {
    const first = (key: string) => meta.get(key)?.[0]
    const imageValues = [...(meta.get('og:image') ?? []), ...(meta.get('og:image:url') ?? []), ...(meta.get('og:image:secure_url') ?? []), ...(meta.get('twitter:image') ?? []), ...(meta.get('twitter:image:src') ?? [])]
    const images = imageValues.map((value) => absoluteUrl(value, url)).filter((value): value is string => !!value)
    const favicons = icons.length ? icons : [absoluteUrl('/favicon.ico', url) || '']
    return {
      title: firstDefined(first('og:title'), first('twitter:title'), titleText),
      description: firstDefined(first('og:description'), first('twitter:description'), first('description')),
      images,
      favicons,
    }
  }
  return { parser, complete: () => headClosed || bodyStarted, result }
}


type HtmlFetchResult =
  | { ok: true; status: number; headers: Record<string, string>; metadata: Pick<Metadata, 'title' | 'description' | 'images' | 'favicons'> }
  | { ok: false }

/* fetchStream's 1 MiB progressive budget is the real metadata budget. It
   avoids the non-streaming bridge response cap (24 KiB), while the parser
   consumes each small event chunk without requiring a complete document. */
async function fetchHtmlMetadata(url: string): Promise<HtmlFetchResult> {
  const streaming = createHtmlMetadataParser(url)
  let status = 0
  let headers: Record<string, string> = {}
  return await new Promise<HtmlFetchResult>((resolve) => {
    let settled = false
    const finish = (ok: boolean) => {
      if (settled) return
      settled = true
      try { streaming.parser.end() } catch { /* a partial prefix is still useful */ }
      resolve(ok
        ? { ok: true, status, headers, metadata: streaming.result() }
        : { ok: false })
    }
    void logseq.Network.fetchStream({ url, method: 'GET' }, {
      onResponse(response) {
        status = response.status
        headers = headersOf(response)
      },
      onChunk(chunk) {
        if (!streaming.complete() && !settled) {
          try { streaming.parser.write(chunk) } catch { finish(false) }
        }
      },
      onDone() { finish(true) },
      onError() { finish(false) },
    }).catch(() => finish(false))
  })
}

function headersOf(response: { headers?: Record<string, unknown> }): Record<string, string> {
  const result: Record<string, string> = {}
  for (const [key, value] of Object.entries(response.headers ?? {})) result[key.toLowerCase()] = String(value)
  return result
}

function mediaKind(contentType: string): 'audio' | 'video' | 'image' | undefined {
  if (contentType.startsWith('audio')) return 'audio'
  if (contentType.startsWith('video')) return 'video'
  if (contentType.startsWith('image')) return 'image'
  return undefined
}

async function fetchMetadata(url: string, anchorText?: string, fresh = false): Promise<Metadata> {
  const label = anchorText === url ? '' : anchorText
  if (!fresh && cache.has(url)) {
    const cached = await cache.get(url)!
    return { ...cached, anchorText: label }
  }
  const promise = (async (): Promise<Metadata> => {
    try {
      const response = await fetchHtmlMetadata(url)
      if (!response.ok) throw new Error('metadata fetch failed')
      const headers = response.headers
      const contentType = String(headers['content-type'] ?? 'text/html').split(';')[0].trim().toLowerCase() || 'text/html'
      if (response.status < 200 || response.status >= 400) throw new Error(`HTTP ${response.status}`)
      if (mediaKind(contentType)) {
        const kind = mediaKind(contentType)!
        return {
          url,
          title: label || url,
          /* v1 portable simplification: direct media renders as a card and
             clicks through instead of embedding audio/video playback. */
          description: kind === 'image' ? '' : `Open ${kind} media`,
          contentType,
          images: kind === 'image' ? [url] : [],
          favicons: [absoluteUrl('/favicon.ico', url) || ''],
        }
      }
      if (!contentType.startsWith('text/html') && !contentType.startsWith('application/xhtml')) {
        return { url, title: label || url, description: failedMetadata, contentType, images: [], favicons: [absoluteUrl('/favicon.ico', url) || ''], error: true }
      }
      const parsed = response.metadata
      return {
        url,
        title: parsed.title || label || url,
        description: parsed.description,
        contentType,
        images: parsed.images,
        favicons: parsed.favicons,
      }
    } catch {
      return { url, title: label || url, description: failedMetadata, contentType: 'text/html', images: [], favicons: [], error: true }
    }
  })()
  if (!fresh) cache.set(url, promise)
  const value = await promise
  return { ...value, anchorText: label }
}

function getCardSize(data: Metadata): [number, number] {
  let width = data.images && data.images.length > 0 && data.description ? 720 : 400
  let height = 140
  if (data.contentType.startsWith('text/html') || data.contentType.startsWith('audio')) height = 140
  else if (data.contentType.startsWith('image') || data.contentType.startsWith('video')) height = 300
  else height = 100
  if (!data.description && data.images?.length !== 0) height -= 60
  return [width, height]
}

function ellipsize(text: string, max = 72): string {
  return text.length > max ? text.slice(0, max - 1) + '…' : text
}

function cardTree(data: Metadata, inline = false, onHover?: (args: unknown) => unknown): unknown {
  const [width, height] = getCardSize(data)
  const title = data.title || data.anchorText || data.url
  const cover = data.images[0]
  const favicon = data.favicons[0]
  const textChildren: unknown[] = []
  if (title) textChildren.push(ui.text({ content: ellipsize(title, 120), size: 16, weight: 500, lineHeight: 26 }))
  if (data.description) textChildren.push(ui.scroll(ui.text({ content: ellipsize(data.description, 1200), size: 12, lineHeight: 20 })))
  else textChildren.push(ui.spacer(6))
  const footerChildren: unknown[] = []
  if (favicon) footerChildren.push(ui.image({ url: favicon, alt: '', width: 16, height: 16 }))
  footerChildren.push(ui.link({ label: ellipsize(data.url, 88), url: data.url }))
  textChildren.push(ui.row({ gap: 8, cross: 'center' }, footerChildren))
  const body = ui.row({ gap: 0, width, height, background: '#00000000', borderColor: '#8b949e66', borderWidth: 1, cornerRadius: 6 }, [
    ui.column({ gap: 4, padding: 12, grow: 1 }, textChildren),
    ...(cover ? [ui.image({ url: cover, alt: '', width: Math.max(150, Math.floor(width / 3)), height, minWidth: 150 })] : []),
  ])
  if (onHover) return ui.hoverable({ child: body, onHover })
  return inline ? ui.column({ width, height }, [body]) : body
}

function loadingTree(url: string, width = 400): unknown {
  return ui.row({ width, height: 80, padding: 12, borderColor: '#8b949e66', borderWidth: 1, cornerRadius: 6 }, [
    ui.text({ content: `${loadingText} ${ellipsize(url, 64)}`, size: 12 }),
  ])
}

let hoverToken = 0
let cardHovered = false
let currentHoverUrl = ''

async function showHover(payload: Record<string, unknown>): Promise<void> {
  const phase = String(payload.phase ?? '')
  const url = String(payload.url ?? '')
  const rect = payload.rect as { x?: number; y?: number; width?: number; height?: number } | undefined
  if (phase === 'enter' && urlRegex.test(url) && rect) {
    const token = ++hoverToken
    currentHoverUrl = url
    cardHovered = false
    const anchor = {
      x: Number(rect.x ?? 0), y: Number(rect.y ?? 0),
      width: Number(rect.width ?? 0), height: Number(rect.height ?? 0),
    }
    await logseq.UI.setPopupAnchor('card', anchor)
    await logseq.UI.setTree('card', loadingTree(url) as never)
    await logseq.UI.setPopupVisible('card', true)
    const metadata = await fetchMetadata(url, String(payload.text ?? ''))
    if (token === hoverToken && currentHoverUrl === url) {
      await logseq.UI.setTree('card', cardTree(metadata, false, (args) => {
        const hovered = !!(args as { hovered?: unknown }).hovered
        cardHovered = hovered
        if (!hovered) {
          hoverToken += 1
          void logseq.UI.setPopupVisible('card', false)
        }
      }) as never)
    }
  } else if (phase === 'leave') {
    if (!cardHovered) {
      hoverToken += 1
      currentHoverUrl = ''
      await logseq.UI.setPopupVisible('card', false)
    }
  }
}

async function renderMacro(payload: Record<string, unknown>): Promise<void> {
  const slot = String(payload.slot ?? '')
  const name = String(payload.name ?? '')
  const args = Array.isArray(payload.arguments) ? payload.arguments.map(String) : []
  if (!slot || name !== 'renderer' || !args[0]?.startsWith(':linkpreview')) return
  const url = args[1] ?? ''
  if (!urlRegex.test(url)) {
    await logseq.UI.setTree(slot, ui.text({ content: staticWarning, size: 12 }) as never)
    return
  }
  await logseq.UI.setTree(slot, loadingTree(url, 400) as never)
  const metadata = await fetchMetadata(url)
  await logseq.UI.setTree(slot, cardTree(metadata, true) as never)
}

const promptValue = logseq.state('')
let promptSourceBlock = ''

function staticHiccup(metadata: Metadata): string {
  /* Restart-persistent representation. Raw executable HTML/event handlers are
     deliberately outside the portable model, so this uses Logseq's persistent
     hiccup markup with inline layout attributes rather than plugin-owned code. */
  const [width, height] = getCardSize(metadata)
  const cover = metadata.images[0]
  const favicon = metadata.favicons[0]
  const esc = (value: string) => value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ')
  return `[:div {:style "width:${width}px;min-height:${height}px;border:1px solid rgba(128,128,128,.4);border-radius:6px;display:flex;overflow:hidden"} [:div {:style "flex:1;padding:12px 16px;display:flex;flex-direction:column;gap:4px"} [:a {:href "${esc(metadata.url)}" :style "font-size:16px;line-height:26px;font-weight:500"} "${esc(metadata.title)}"] [:div {:style "font-size:12px;line-height:20px;max-height:60px;overflow:hidden"} "${esc(metadata.description)}"] [:div {:style "font-size:12px;line-height:17px;display:flex;align-items:center;gap:8px"} ${favicon ? `[:img {:src "${esc(favicon)}" :width 16 :height 16}]` : ''} [:a {:href "${esc(metadata.url)}"} "${esc(metadata.url)}"]]] ${cover ? `[:img {:src "${esc(cover)}" :style "min-width:150px;object-fit:cover"}]` : ''}]]`
}

async function submitStaticUrl(url: string): Promise<void> {
  url = url.trim()
  if (!urlRegex.test(url)) {
    promptValue.value = staticWarning
    return
  }
  await logseq.UI.setPopupVisible('prompt', false)
  const marker = `Fetching metadata for ${url} ... ⏳`
  const parent = promptSourceBlock
  const created = parent
    ? await logseq.Editor.insertBlock(parent, marker, { sibling: true })
    : await logseq.Editor.getCurrentBlock()
  const targetUuid = created && typeof created === 'object' && 'uuid' in created ? String((created as { uuid?: unknown }).uuid) : ''
  if (!targetUuid) return
  const metadata = await fetchMetadata(url, undefined, true)
  const current = await logseq.Editor.getBlock(targetUuid)
  const content = current && typeof current === 'object' && 'content' in current ? String((current as { content?: unknown }).content ?? '') : ''
  if (!content.includes(marker)) return
  const replacement = metadata.error ? `Failed to get metadata for ${url}` : staticHiccup(metadata)
  await logseq.Editor.updateBlock(targetUuid, content.replace(marker, replacement), {})
}

void logseq.ready(async () => {
  await logseq.UI.popup({ key: 'card', title: 'Link preview', chrome: 'frameless' }, async () => ui.column({}, []))
  await logseq.UI.popup({ key: 'prompt', title: 'Insert a static Link Card', chrome: 'framed' }, async () =>
    ui.column({ gap: 8, padding: 8 }, [
      ui.input({
        value: promptValue,
        placeholder: promptPlaceholder,
        onChange: (args) => {
          promptValue.value = String((args as { value?: unknown }).value ?? '')
        },
        onSubmit: async () => {
          const url = promptValue.value
          promptValue.value = ''
          await submitStaticUrl(url)
        },
      }),
      ui.text({ content: promptValue.value === staticWarning ? staticWarning : '', size: 12 }),
    ])
  )

  await logseq.App.onLinkHover(showHover)
  await logseq.Editor.onMacroRenderer(renderMacro)

  await logseq.Commands.registerEditorCommand(
    { key: 'convert-link-card', label: conversionLabel },
    async () => {
      const editing = await logseq.Editor.getEditingBlockContent()
      const block = await logseq.Editor.getCurrentBlock()
      const url = (editing ?? '').trim()
      if (!block || !urlRegex.test(url)) {
        /* No toast primitive exists in the portable host vocabulary yet. Log
           the exact upstream warning so the rejection is at least visible in
           plugin diagnostics rather than silently succeeding. */
        console.warn(conversionWarning)
        return []
      }
      return [
        { kind: 'replaceBlock', text: `{{renderer :linkpreview,${url}}}` },
        { kind: 'exitEditing' },
      ]
    }
  )

  await logseq.Commands.registerEditorCommand(
    { key: 'insert-static-link-card', label: staticLabel },
    async () => {
      const block = await logseq.Editor.getCurrentBlock()
      const editing = await logseq.Editor.getEditingBlockContent()
      promptSourceBlock = block && typeof block === 'object' && 'uuid' in block ? String((block as { uuid?: unknown }).uuid) : ''
      promptValue.value = ''
      await logseq.UI.setPopupAnchor('prompt', null)
      await logseq.UI.setPopupVisible('prompt', true)
      return [
        /* Preserve the logical block content while consuming the physical
           slash trigger in the same validated editor transaction. */
        { kind: 'replaceBlock', text: editing ?? '' },
        { kind: 'exitEditing' },
      ]
    }
  )
})
