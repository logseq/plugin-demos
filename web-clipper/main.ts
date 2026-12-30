import { logseq, ui } from '@logseq/libs'

type Clip = {
  url: string
  domain: string
  title: string
  author: string
  published: string
  description: string
  excerpt: string
  content: string
  image: string
  truncated: boolean
}

type SavedClip = {
  pageUuid: string
  pageTitle: string
}

const INK = '#111827'
const MUTED = '#64748b'
const FAINT = '#94a3b8'
const PAPER = '#fffdf7'
const LINE = '#e2e8f0'
const BLUE = '#2563eb'
const GREEN = '#059669'
const AMBER = '#b45309'
const MAX_TITLE = 160
const MAX_EXCERPT = 1200
const MAX_CONTENT = 9000

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function clipText(value: string, length: number): string {
  const characters = Array.from(value.replace(/\s+/g, ' ').trim())
  return characters.length > length ? `${characters.slice(0, length - 1).join('')}…` : characters.join('')
}

function decodeEntities(value: string): string {
  const named: Record<string, string> = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
    lsquo: '‘',
    rsquo: '’',
    ldquo: '“',
    rdquo: '”',
    ndash: '–',
    mdash: '—',
    hellip: '…',
  }
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);/gi, (whole, body) => {
    const lower = String(body).toLowerCase()
    if (lower.startsWith('#x') || lower.startsWith('#')) {
      const code = lower.startsWith('#x') ? parseInt(lower.slice(2), 16) : parseInt(lower.slice(1), 10)
      return Number.isInteger(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '�'
    }
    return named[lower] ?? whole
  })
}

function attribute(tag: string, name: string): string {
  const expression = new RegExp(`${name}\\s*=\\s*(["'])(.*?)\\1`, 'i')
  const match = tag.match(expression)
  return match ? decodeEntities(match[2] ?? '').trim() : ''
}

function taggedElements(html: string, tagName: string): string[] {
  const tags: string[] = []
  const opener = new RegExp(`<${tagName}\\b`, 'gi')
  let match: RegExpExecArray | null
  while ((match = opener.exec(html))) {
    let quote = ''
    for (let index = opener.lastIndex; index < html.length; index += 1) {
      const character = html[index]
      if (quote) {
        if (character === quote) quote = ''
      } else if (character === '"' || character === "'") {
        quote = character
      } else if (character === '>') {
        tags.push(html.slice(match.index, index + 1))
        opener.lastIndex = index + 1
        break
      }
    }
  }
  return tags
}

function metaContent(html: string, names: string[]): string {
  const tags = taggedElements(html, 'meta')
  for (const wanted of names) {
    for (const tag of tags) {
      const key = attribute(tag, 'property') || attribute(tag, 'name')
      if (key.toLowerCase() !== wanted) continue
      const value = attribute(tag, 'content')
      if (value) return value
    }
  }
  return ''
}

function firstMatch(html: string, patterns: RegExp[]): string {
  for (const pattern of patterns) {
    const match = html.match(pattern)
    if (match?.[1]) return decodeEntities(match[1]).trim()
  }
  return ''
}

function htmlToText(html: string): string {
  const paragraphBreak = '\u0000'
  const cleaned = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<form\b[\s\S]*?<\/form>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<\/(p|div|li|h1|h2|h3|h4|blockquote|section|article)>/gi, paragraphBreak)
    .replace(/<br\s*\/?>/gi, paragraphBreak)
    .replace(/<[^>]+>/g, ' ')
  return decodeEntities(cleaned)
    .replace(/\r?\n/g, ' ')
    .split(paragraphBreak)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length >= 36)
    .slice(0, 12)
    .join('\n\n')
}

function domainOf(url: string): string {
  return (url.match(/^https?:\/\/([^/?#:]+)/i)?.[1] ?? '').replace(/^www\./i, '').toLowerCase()
}

function normalizeUrl(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(withScheme) ? withScheme : ''
}

function sanitizeTitle(value: string, fallback: string): string {
  const cleaned = value
    .replace(/[\[\]]/g, '')
    .replace(/\//g, '-')
    .replace(/\s+/g, ' ')
    .trim()
  return clipText(cleaned || fallback, MAX_TITLE)
}

function parseClip(url: string, html: string, truncated: boolean): Clip {
  const title = firstMatch(html, [/<title[^>]*>([\s\S]*?)<\/title>/i])
  const articleHtml =
    html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1] ??
    html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ??
    html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ??
    html
  const bodyText = htmlToText(articleHtml)
  const fallbackTitle = domainOf(url) || 'Untitled clip'
  const clip: Clip = {
    url,
    domain: domainOf(url),
    title: sanitizeTitle(
      metaContent(html, ['og:title', 'twitter:title']) || title,
      fallbackTitle
    ),
    author: metaContent(html, ['author', 'article:author', 'twitter:creator']),
    published: metaContent(html, ['article:published_time', 'date', 'pubdate']),
    description: metaContent(html, ['description', 'og:description', 'twitter:description']),
    excerpt: '',
    content: bodyText,
    image: metaContent(html, ['og:image', 'twitter:image']),
    truncated,
  }
  clip.excerpt = clipText(clip.description || bodyText, MAX_EXCERPT)
  return clip
}

function todayLabel(): string {
  const now = new Date()
  const month = `${now.getMonth() + 1}`.padStart(2, '0')
  const day = `${now.getDate()}`.padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function clipBlocks(clip: Clip, includeFullText: boolean): any[] {
  const children: any[] = [
    { content: `Source: [${clip.domain || clip.url}](${clip.url})` },
    { content: `Clipped: ${todayLabel()}` },
  ]
  if (clip.author) children.push({ content: `Author: ${clip.author}` })
  if (clip.published) children.push({ content: `Published: ${clip.published}` })
  if (clip.excerpt) children.push({ content: 'Excerpt', children: [{ content: clip.excerpt }] })
  if (includeFullText && clip.content) {
    const sections = clip.content
      .split(/\n\n+/)
      .map((part) => clipText(part, 1800))
      .filter(Boolean)
      .slice(0, 8)
      .map((part) => ({ content: part }))
    children.push({ content: 'Article text', children: sections })
  }
  if (clip.truncated) children.push({ content: 'Note: the source response was truncated by the portable network limit.' })

  const properties: Record<string, string> = {
    'source-url': clip.url,
    'clip-domain': clip.domain,
  }
  if (clip.author) properties['clip-author'] = clip.author
  if (clip.published) properties['clip-published'] = clip.published

  return [
    {
      content: `Clipped from [${clip.domain || 'source'}](${clip.url})`,
      properties,
      children,
    },
  ]
}

async function fetchText(url: string): Promise<{ body: string; statusCode: number; truncated: boolean }> {
  let statusCode = 0
  let body = ''
  let truncated = false
  await new Promise<void>((resolve, reject) => {
    void logseq.Network.fetchStream(
      {
        url,
        method: 'GET',
        headers: {
          accept: 'text/html,application/xhtml+xml',
          'user-agent': 'Logseq Web Clipper/0.1',
        },
      },
      {
        onResponse: (response: { status: number }) => {
          statusCode = response.status
        },
        onChunk: (chunk: string) => {
          if (body.length < 900000) body += chunk
        },
        onDone: (result: { truncated: boolean }) => {
          truncated = result.truncated
          resolve()
        },
        onError: (error: { error: string }) => {
          reject(new Error(error.error || 'Could not fetch that page.'))
        },
      }
    ).catch(reject)
  })
  return { body, statusCode, truncated }
}

void logseq.ready(async () => {
  const url = logseq.state('')
  const title = logseq.state('')
  const preview = logseq.state<Clip | null>(null)
  const status = logseq.state('Paste a public article URL, then fetch a preview before saving.')
  const loading = logseq.state(false)
  const saving = logseq.state(false)
  const includeFullText = logseq.state(false)
  const saved = logseq.state<SavedClip | null>(null)
  let fetchGeneration = 0

  async function fetchPreview(): Promise<void> {
    const normalized = normalizeUrl(url.value)
    if (!normalized) {
      status.value = 'Enter a valid public http(s) URL first.'
      return
    }
    if (loading.value) return
    const generation = ++fetchGeneration
    loading.value = true
    saving.value = false
    saved.value = null
    preview.value = null
    status.value = `Fetching ${domainOf(normalized) || normalized}…`
    try {
      const response = await fetchText(normalized)
      if (generation !== fetchGeneration) return
      if (response.statusCode < 200 || response.statusCode >= 300) {
        throw new Error(`The page returned HTTP ${response.statusCode}.`)
      }
      const clip = parseClip(normalized, response.body, response.truncated)
      preview.value = clip
      title.value = clip.title
      status.value = `Ready to save “${clipText(clip.title, 72)}”. Review the metadata first.`
    } catch (error) {
      if (generation !== fetchGeneration) return
      status.value = error instanceof Error ? error.message : String(error)
    } finally {
      if (generation === fetchGeneration) loading.value = false
    }
  }

  async function ensureClipTag(): Promise<any | null> {
    try {
      const existing = await logseq.Editor.getTagsByName('WebClip')
      if (Array.isArray(existing) && existing.length) return existing[0]
      return await logseq.Editor.createTag('WebClip')
    } catch {
      return null
    }
  }

  async function saveClip(): Promise<void> {
    const clip = preview.value
    if (!clip || saving.value) return
    saving.value = true
    saved.value = null
    status.value = `Saving “${clipText(title.value || clip.title, 72)}”…`
    try {
      const pageTitle = sanitizeTitle(title.value || clip.title, clip.domain || 'Untitled clip')
      let page = await logseq.Editor.getPage(pageTitle)
      if (!page?.uuid) page = await logseq.Editor.createPage(pageTitle, {}, { redirect: false })
      const inserted = await logseq.Editor.insertBatchBlock(page.uuid, clipBlocks({ ...clip, title: pageTitle }, includeFullText.value), {})
      const tag = await ensureClipTag()
      const rootUuid = Array.isArray(inserted) ? text((inserted[0] as any)?.uuid) : ''
      if (tag && rootUuid) {
        try {
          await logseq.Editor.addBlockTag(rootUuid, tag.uuid ?? tag.id)
        } catch {
          /* the clip remains useful even if the optional tag cannot be attached */
        }
      }
      try {
        const today = await logseq.Editor.getTodayPage()
        if (today?.uuid) await logseq.Editor.appendBlockInPage(today.uuid, `Clipped [[${pageTitle}]] — ${clip.domain}`)
      } catch {
        /* the article page is the durable save; the journal receipt is optional */
      }
      saved.value = { pageUuid: page.uuid, pageTitle }
      status.value = `Saved to [[${pageTitle}]]. A journal receipt was added when today's page was available.`
      await logseq.UI.showMsg('Clip saved to Logseq.', 'success')
    } catch (error) {
      status.value = error instanceof Error ? error.message : String(error)
    } finally {
      saving.value = false
    }
  }

  function metadataRow(label: string, value: string): unknown[] {
    return value
      ? [
          ui.row({ gap: 8 }, [
            ui.text({ content: label, size: 12, color: FAINT }),
            ui.text({ content: value, size: 12, color: MUTED }),
          ]),
        ]
      : []
  }

  function previewCard(clip: Clip): unknown {
    return ui.column({ gap: 10, padding: 14, background: PAPER, borderColor: LINE, borderWidth: 1, cornerRadius: 14 }, [
      ui.row({ gap: 8, cross: 'center' }, [
        ui.text({ content: 'Preview', size: 13, weight: 650, color: BLUE }),
        ...(clip.truncated ? [ui.text({ content: 'truncated source', size: 11, color: AMBER })] : []),
      ]),
      ui.input({
        value: title,
        placeholder: 'Clip title…',
        onChange: (args: any) => {
          title.value = String(args?.value ?? '')
        },
      }),
      ui.column({ gap: 5 }, [
        ...metadataRow('Domain', clip.domain),
        ...metadataRow('Author', clip.author),
        ...metadataRow('Published', clip.published),
        ...metadataRow('URL', clipText(clip.url, 96)),
      ]),
      ui.divider(),
      ui.text({ content: clip.excerpt || 'No article excerpt could be extracted. You can still save the metadata and source link.', size: 13, color: INK, lineHeight: 19 }),
      ui.row({ gap: 7, cross: 'center' }, [
        ui.checkbox({
          checked: includeFullText,
          label: 'Include extracted article text',
          onToggle: () => {
            includeFullText.value = !includeFullText.value
          },
        }),
        ui.text({ content: 'Include extracted article text', size: 12, color: MUTED }),
      ]),
      ui.row({ gap: 8 }, [
        ui.button({
          label: 'Save clip',
          variant: 'primary',
          onPress: () => {
            void saveClip()
          },
        }),
        ui.button({
          label: 'Refetch',
          variant: 'outline',
          onPress: () => {
            void fetchPreview()
          },
        }),
      ]),
    ])
  }

  await logseq.UI.popup(
    { key: 'main', title: 'Web Clipper', width: 0.72, height: 0.82, chrome: 'framed' },
    () => {
      const clip = preview.value
      return ui.column({ gap: 12, padding: 2 }, [
        ui.row({ gap: 8, cross: 'end' }, [
          ui.column({ widthViewport: 0.5 }, [
            ui.input({
              value: url,
              placeholder: 'https://example.com/article…',
              onChange: (args: any) => {
                url.value = String(args?.value ?? '')
              },
              onSubmit: () => {
                void fetchPreview()
              },
            }),
          ]),
          ui.button({
            label: 'Fetch preview',
            variant: 'primary',
            onPress: () => {
              void fetchPreview()
            },
          }),
        ]),
        ui.text({ content: status.value, size: 12, color: saved.value ? GREEN : MUTED, lineHeight: 17 }),
        ...(clip
          ? [ui.scroll(previewCard(clip), 'vertical')]
          : [
              ui.column({ main: 'center', cross: 'center', gap: 10, paddingVertical: 64 }, [
                ui.text({ content: 'Clip the substance, not the noise.', size: 18, weight: 650, color: INK }),
                ui.text({
                  content: 'Fetch a preview, check title and metadata, then save a structured page with a journal receipt.',
                  size: 13,
                  color: MUTED,
                  align: 'center',
                }),
              ]),
            ]),
        ...(saved.value
          ? [
              ui.row({ gap: 8 }, [
                ui.button({
                  label: `Open ${clipText(saved.value.pageTitle, 34)}`,
                  variant: 'outline',
                  onPress: () => {
                    const target = saved.value
                    if (target) void logseq.App.navigate({ kind: 'page', uuid: target.pageUuid })
                  },
                }),
              ]),
            ]
          : []),
      ])
    }
  )

  await logseq.App.registerToolbarItem(
    { key: 'web-clipper-open', label: 'Clip a web page', icon: 'link' },
    () => undefined
  )

  await logseq.App.registerCommandPalette(
    { key: 'web-clipper-palette', label: 'Web Clipper: clip a URL' },
    () => logseq.UI.setPopupVisible('main', true)
  )
})
