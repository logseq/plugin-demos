import { Parser } from 'htmlparser2'
import { logseq, ui, type UiTree } from '@logseq/libs'

/* Link Preview portable plugin. HTML parsing, metadata precedence, card
   composition, caching and command behavior live here; the host supplies only
   link-hover input, macro occurrence slots, popup placement and network. */

const urlRegex = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)$/
const conversionLabel = '[Link Preview] Convert current link to a Link Card 🪧'
const staticLabel = '[Link Preview] Insert a static Link Card (will be very long)'
const conversionWarning = 'The block content does not seem to be a valid URL'
const staticWarning = 'Enter a valid http or https URL.'
const promptPlaceholder = 'https://example.com/article'
const failedMetadata = 'Failed to load link metadata'
const loadingText = 'Loading preview…'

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
   consumes each small event chunk without requiring a complete document.

   Stream notifications arrive as LATER network event invocations, and only
   after the initiating invocation retires: the QuickJS runtime serializes
   all invocations, so an invocation that awaits stream completion deadlocks
   against delivery of the very events that would complete it, and dies at
   the 10 s wall-clock invocation budget as Resource_limit — which closes
   the plugin runtime for the rest of the session. Every consumer is
   therefore fire-and-forget: start the stream, retire the invocation, and
   let the completion callback continue the work inside the network event
   invocation that delivers it. */
/* A journalful of renderer cards can legitimately activate together after
   restart. Concurrent htmlparser2 instances are large enough to exhaust the
   QuickJS runtime's fixed memory budget on real pages (GitHub reproducibly
   dies before </head>), so serialize metadata streams plugin-side. Early
   cancellation keeps each fetch short; correctness matters more here than
   parallel metadata discovery. */
const maxMetadataStreams = 1
let activeMetadataStreams = 0
const metadataStreamQueue: Array<() => void> = []

function fetchHtmlMetadata(url: string, done: (result: HtmlFetchResult) => Promise<void> | void): void {
  const startFetch = () => {
    activeMetadataStreams += 1
    fetchHtmlMetadataNow(url, (result) => {
      activeMetadataStreams -= 1
      const next = metadataStreamQueue.shift()
      if (next) next()
      return done(result)
    })
  }
  if (activeMetadataStreams >= maxMetadataStreams) {
    metadataStreamQueue.push(startFetch)
    return
  }
  startFetch()
}

function fetchHtmlMetadataNow(url: string, done: (result: HtmlFetchResult) => Promise<void> | void): void {
  const streaming = createHtmlMetadataParser(url)
  let status = 0
  let headers: Record<string, string> = {}
  let settled = false
  let streamHandle: { cancel(): Promise<void> } | undefined
  /* The completion promise is returned to the SDK's event dispatch, which
     awaits it: the host object is only valid while the delivering network
     event invocation is open, so every host call the continuation makes
     must be chained into this promise. A floating continuation resumes
     after the invocation retires and its host calls reject (or worse). */
  const finish = (ok: boolean): Promise<void> => {
    if (settled) return Promise.resolve()
    settled = true
    if (streamHandle) void streamHandle.cancel().catch(() => {})
    try { streaming.parser.end() } catch { /* a partial prefix is still useful */ }
    return Promise.resolve(done(ok
      ? { ok: true, status, headers, metadata: streaming.result() }
      : { ok: false })).then(() => {}, () => {})
  }
  const start = logseq.Network.fetchStream({ url, method: 'GET' }, {
    onResponse(response) {
      status = response.status
      headers = headersOf(response)
      /* Binary audio/video bytes are not HTML input. Once the response
         headers establish a direct media type, stop feeding the progressive
         parser; the terminal metadata builder uses those headers to choose
         the original plugin's embedded-media path. */
      if (mediaKind(String(headers['content-type'] ?? '').split(';')[0].trim().toLowerCase())) return finish(true)
    },
    onChunk(chunk) {
      if (!streaming.complete() && !settled) {
        try {
          streaming.parser.write(chunk)
          // Metadata is complete at </head> (or once the body starts).
          // Do not wait for large HTML bodies to drain through the
          // serialized event runtime before rendering the card.
          if (streaming.complete()) return finish(true)
        } catch {
          return finish(false)
        }
      }
    },
    onDone() { return finish(true) },
    onError() { return finish(false) },
  })
  start.then((handle) => {
    streamHandle = handle
    if (settled) void handle.cancel().catch(() => {})
  }, () => {})
  start.catch(() => finish(false))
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

function buildMetadata(url: string, label: string, response: HtmlFetchResult): Metadata {
  const fallback: Metadata = { url, title: label || url, description: failedMetadata, contentType: 'text/html', images: [], favicons: [absoluteUrl('/favicon.ico', url) || ''], error: true }
  if (!response.ok) return fallback
  const headers = response.headers
  const contentType = String(headers['content-type'] ?? 'text/html').split(';')[0].trim().toLowerCase() || 'text/html'
  if (response.status < 200 || response.status >= 400) return fallback
  if (mediaKind(contentType)) {
    const kind = mediaKind(contentType)!
    return {
      url,
      title: label || url,
      /* Direct audio/video mirror the original: the media element itself
         occupies the description region, so there is no separate textual
         description or click-through placeholder. OpenGraph audio/video
         metadata is not embedded upstream either: link-preview-js exposes
         those fields, but the original card never consumes them. */
      description: '',
      contentType,
      images: kind === 'image' ? [url] : [],
      favicons: [absoluteUrl('/favicon.ico', url) || ''],
    }
  }
  if (!contentType.startsWith('text/html') && !contentType.startsWith('application/xhtml')) {
    return { ...fallback, contentType }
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
}

/* Callback-based metadata fetch. The completion runs inside whichever
   network event invocation delivers the stream's terminal notification —
   never inside the invocation that started the fetch — so consumers must
   treat it as a continuation, not as a promise they can await. */
const metadataCache = new Map<string, Metadata>()
const inflight = new Map<string, Array<(metadata: Metadata) => Promise<void> | void>>()

function fetchMetadata(url: string, anchorText: string | undefined, fresh: boolean, callback: (metadata: Metadata) => Promise<void> | void): Promise<void> | undefined {
  const label = anchorText === url ? '' : anchorText
  const deliver = (metadata: Metadata) => callback({ ...metadata, anchorText: label })
  if (!fresh && metadataCache.has(url)) {
    /* A cache hit completes inside the invocation that is merely asking for
       metadata, not inside a later network event. The caller must be able to
       keep that invocation open until the callback's tree push reaches the
       host: serializing a card crosses many local microtasks before its first
       host call, while the runtime only yields a small bounded number of
       unowned microtasks before retiring an invocation. Returning the
       synchronous completion is therefore part of the cache contract. */
    return Promise.resolve(deliver(metadataCache.get(url)!)).then(() => {}, () => {})
  }
  if (!fresh && inflight.has(url)) {
    inflight.get(url)!.push(deliver)
    return undefined
  }
  const waiting: Array<(metadata: Metadata) => Promise<void> | void> = [deliver]
  if (!fresh) inflight.set(url, waiting)
  fetchHtmlMetadata(url, (response): Promise<void> => {
    const metadata = buildMetadata(url, label || (anchorText ?? ''), response)
    if (!fresh) {
      inflight.delete(url)
      if (!metadata.error) {
        if (metadataCache.size >= 128) metadataCache.delete(metadataCache.keys().next().value!)
        metadataCache.set(url, metadata)
      }
    }
    return Promise.all(waiting.map((deliverWaiting) => deliverWaiting(metadata))).then(() => {}, () => {})
  })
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
  const characters = Array.from(text)
  return characters.length > max ? characters.slice(0, max - 1).join('') + '…' : text
}

function cardTree(data: Metadata, inline = false, onHover?: (args: unknown) => unknown): UiTree {
  const [width, height] = getCardSize(data)
  const title = data.title || data.anchorText || data.url
  const cover = data.images[0]
  const favicon = data.favicons[0]
  const textChildren: UiTree[] = []
  if (title) textChildren.push(ui.text({ content: ellipsize(title, 120), size: 15, weight: 650, lineHeight: 21 }))
  const embeddedKind = mediaKind(data.contentType)
  if (embeddedKind === 'audio' || embeddedKind === 'video') {
    /* Fit inside the exact outer dimensions produced by getCardSize while
       preserving a 16:9-ish video surface and the original's compact audio
       transport. Host controls live inside this media element. */
    textChildren.push(ui.media({
      kind: embeddedKind,
      url: data.url,
      width: width - 24,
      height: embeddedKind === 'audio' ? 40 : Math.max(120, height - 104),
    }))
  }
  else if (data.description) textChildren.push(ui.scroll(ui.text({ content: ellipsize(data.description, 1200), size: 12, lineHeight: 20 })))
  else textChildren.push(ui.spacer(6))
  const footerChildren: UiTree[] = []
  if (favicon) footerChildren.push(ui.image({ url: favicon, alt: '', width: 16, height: 16 }))
  footerChildren.push(ui.link({ label: ellipsize(data.url, 88), url: data.url }))
  textChildren.push(ui.row({ gap: 8, cross: 'center' }, footerChildren))
  const coverWidth = cover ? Math.max(150, Math.floor(width / 3)) : 0
  const body = ui.row({ gap: 0, width, height, background: '#00000000', borderColor: 'border', borderWidth: 1, cornerRadius: 6 }, [
    /* The portable row/column contract intentionally exposes explicit
       dimensions and shrink, not flex-grow. The card width is fixed, so the
       text column's share is exact rather than a flexible pseudo-property. */
    ui.column({ gap: 4, padding: 12, width: width - coverWidth, shrink: 1 }, textChildren),
    ...(cover ? [ui.image({ url: cover, alt: '', width: coverWidth, height, minWidth: 150 })] : []),
  ])
  if (onHover) return ui.hoverable({ child: body, onHover })
  return inline ? ui.column({ width, height }, [body]) : body
}

function loadingTree(url: string, width = 400): UiTree {
  return ui.row({ width, height: 80, padding: 12, borderColor: 'border', borderWidth: 1, cornerRadius: 6 }, [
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
    await logseq.UI.setTree('card', loadingTree(url))
    await logseq.UI.setPopupVisible('card', true)
    /* Fire-and-forget: the completion continues inside the network event
       invocation that delivers the stream result, after this hover
       invocation has retired. Awaiting it here would deadlock the
       serialized runtime and kill the plugin at the wall-clock budget. */
    const cachedCompletion = fetchMetadata(url, String(payload.text ?? ''), false, (metadata) => {
      if (token === hoverToken && currentHoverUrl === url) {
        /* returned: the delivering event invocation awaits this chain, so
           the host object is still valid when the tree push executes */
        return logseq.UI.setTree('card', cardTree(metadata, false, (args) => {
          const hovered = !!(args as { hovered?: unknown }).hovered
          cardHovered = hovered
          if (!hovered) {
            hoverToken += 1
            void logseq.UI.setPopupVisible('card', false)
          }
        })).catch(() => {})
      }
    })
    /* Network fetches stay fire-and-forget: awaiting their completion here
       would deadlock the serialized runtime. A cache hit is different — it
       completes synchronously in this invocation, so this hover invocation
       itself must remain open until the final tree push reaches the host. */
    if (cachedCompletion) await cachedCompletion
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
    await logseq.UI.setTree(slot, ui.text({ content: staticWarning, size: 12 }))
    return
  }
  const cached = metadataCache.get(url)
  if (cached) {
    /* Exiting edit mode refreshes and remounts the outliner row while the
       first fetch is still in flight. Replaying the loading tree on every
       remount would erase an already materialized card; cached metadata is
       the stable representation for this macro occurrence. */
    await logseq.UI.setTree(slot, cardTree(cached, true))
    return
  }
  await logseq.UI.setTree(slot, loadingTree(url, 400))
  /* Fire-and-forget for the same serialized-runtime reason as hover: the
     final tree is pushed from the stream completion's own invocation. */
  fetchMetadata(url, undefined, false, (metadata) =>
    /* returned for the same in-invocation chaining reason as hover */
    logseq.UI.setTree(slot, cardTree(metadata, true)).catch(() => {})
  )
}

const promptValue = logseq.state('')
const promptError = logseq.state('')
let promptSourceBlock = ''

function staticHiccup(metadata: Metadata): string {
  /* Restart-persistent representation. Raw executable HTML/event handlers are
     deliberately outside the portable model, so this uses Logseq's persistent
     hiccup markup with inline layout attributes rather than plugin-owned code. */
  const [width, height] = getCardSize(metadata)
  const cover = metadata.images[0]
  const favicon = metadata.favicons[0]
  const esc = (value: string) => value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ')
  return `[:div {:style "width:100%;max-width:${width}px;min-height:${height}px;border:1px solid rgba(128,128,128,.4);border-radius:6px;display:flex;overflow:hidden"} [:div {:style "flex:1;padding:12px 16px;display:flex;flex-direction:column;gap:4px"} [:a {:href "${esc(metadata.url)}" :style "font-size:16px;line-height:26px;font-weight:500"} "${esc(metadata.title)}"] [:div {:style "font-size:12px;line-height:20px;max-height:60px;overflow:hidden"} "${esc(metadata.description)}"] [:div {:style "font-size:12px;line-height:17px;display:flex;align-items:center;gap:8px"} ${favicon ? `[:img {:src "${esc(favicon)}" :width 16 :height 16}]` : ''} [:a {:href "${esc(metadata.url)}"} "${esc(metadata.url)}"]]] ${cover ? `[:img {:src "${esc(cover)}" :style "min-width:150px;object-fit:cover"}]` : ''}]]`
}

async function submitStaticUrl(url: string): Promise<void> {
  url = url.trim()
  if (!urlRegex.test(url)) {
    promptError.value = staticWarning
    return
  }
  const marker = `Fetching metadata for ${url} ... ⏳`
  const parent = promptSourceBlock || (await logseq.Editor.getCurrentBlock())?.uuid
  if (!parent) {
    promptError.value = 'Select a block before inserting a link card.'
    return
  }
  let targetUuid: string
  try {
    const created = await logseq.Editor.insertBlock(parent, marker, { sibling: true })
    if (!created?.uuid) throw new Error('The block could not be created.')
    targetUuid = created.uuid
  } catch (error) {
    promptError.value = `Could not insert the card. ${error instanceof Error ? error.message : String(error)}`
    return
  }
  promptValue.value = ''
  promptError.value = ''
  await logseq.UI.setPopupVisible('prompt', false)
  /* Fire-and-forget continuation: the marker replacement is a fresh editor
     transaction issued from the stream completion's invocation, not a
     write this invocation waits on. */
  fetchMetadata(url, undefined, true, (metadata) =>
    /* returned for the same in-invocation chaining reason as hover */
    (async () => {
      const current = await logseq.Editor.getBlock(targetUuid)
      const content = current?.content ?? current?.title
      if (content !== marker) return
      const replacement = metadata.error ? `Failed to get metadata for ${url}` : staticHiccup(metadata)
      await logseq.Editor.updateBlock(targetUuid, replacement, {})
    })().catch(async () => {
      await logseq.UI.showMsg('Could not update the link card. The source URL is still in the block.', 'warning')
    })
  )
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
          promptError.value = ''
        },
        onSubmit: () => submitStaticUrl(promptValue.value),
      }),
      ui.text({ content: promptError.value || 'The card will be inserted below this block.', size: 12, color: promptError.value ? 'destructive' : 'muted-foreground' }),
      ui.button({ label: 'Insert card', variant: 'primary', onPress: () => submitStaticUrl(promptValue.value) }),
    ])
  )

  await logseq.App.onLinkHover(showHover)
  await logseq.Editor.onMacroRenderer(renderMacro)

  await logseq.Commands.registerEditorCommand(
    { key: 'convert-link-card', label: conversionLabel },
    async () => {
      const editing = await logseq.Editor.getEditingBlockContent()
      const text = (editing ?? '').trim()
      /* The host logically removes the slash-menu input before exposing the
         editing block. Keep one deliberate compatibility repair here for the
         transient physical state seen while a portable command invocation is
         serialized: if that input is still present, accept the single URL in
         the block and ignore only the residual slash token. Arbitrary text
         around a URL remains invalid, preserving the upstream bare-URL rule. */
      let url = text
      if (!urlRegex.test(url)) {
        const match = /https?:\/\/\S+/.exec(text)
        if (match) {
          const residue = (text.slice(0, match.index) + ' ' + text.slice(match.index + match[0].length)).trim()
          if (residue === '' || /^\/\S*$/.test(residue)) url = match[0]
        }
      }
      if (!urlRegex.test(url)) {
        await logseq.UI.showMsg(conversionWarning, 'warning')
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
      promptError.value = ''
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
