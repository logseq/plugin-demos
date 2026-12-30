import { logseq, ui, type UiTree } from '@logseq/libs'

/* A portable slide deck designed for the declarative host runtime.

   Design intent (not a port of the legacy reveal plugin): an outliner page is
   already a structured deck outline. The presenter therefore uses semantic
   defaults instead of slide-specific HTML/CSS properties: page title as the
   cover, each top-level block as a slide, nested blocks as progressively
   indented content. The presentation surface is a distraction-free stage with
   keyboard-first navigation, adaptive type, a slide overview, blackout pause,
   and native media/math rendering. */

interface BlockNode {
  uuid?: string
  title?: string
  content?: string
  children?: BlockNode[]
  collapsed?: boolean
  properties?: Record<string, unknown>
}

interface DeckSlide {
  key: string
  title: string
  sourceUuid?: string
  blocks: RenderBlock[]
  cover?: boolean
}

type RenderBlock =
  | { kind: 'text'; text: string; depth: number; heading: number; quote: boolean }
  | { kind: 'code'; text: string; depth: number }
  | { kind: 'image'; url: string; alt: string; depth: number }
  | { kind: 'media'; url: string; mediaKind: 'audio' | 'video'; depth: number }
  | { kind: 'math'; tex: string; display: boolean; depth: number }

interface Theme {
  key: 'light' | 'dark'
  background: string
  foreground: string
  muted: string
  subtle: string
  accent: string
  panel: string
}

const THEMES: Record<'light' | 'dark', Theme> = {
  light: {
    key: 'light',
    background: '#f8fafc',
    foreground: '#0f172a',
    muted: '#475569',
    subtle: '#cbd5e1',
    accent: '#2563eb',
    panel: '#ffffff',
  },
  dark: {
    key: 'dark',
    background: '#020617',
    foreground: '#f8fafc',
    muted: '#94a3b8',
    subtle: '#334155',
    accent: '#60a5fa',
    panel: '#0f172a',
  },
}

const IMAGE_AT = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/
const LINKED_IMAGE_AT = /^\[(!\[[^\]]*\]\([^)\s]+(?:\s+"[^"]*")?\))\]\([^)\s]+(?:\s+"[^"]*")?\)/
const MARKDOWN_LINK_AT = /^\[([^\]]+)\]\([^)\s]+(?:\s+"[^"]*")?\)/
const DISPLAY_MATH_AT = /^\$\$([\s\S]+?)\$\$/
const INLINE_MATH_AT = /^\$(?!\s)([^$\n]+?)(?<!\s)\$(?![\d$])/
const WIKI_ALIAS_AT = /^\[\[([^\]|]*)\|([^\]]*)\]\]/
const WIKI_LINK_AT = /^\[\[([^\]]*)\]\]/
const BLOCK_REF_AT = /^\(\(([^)]*)\)\)/
const MEDIA_EXTENSIONS = /\.(mp4|webm|mov|m4v|mp3|wav|ogg|m4a)(\?.*)?$/i
const VIDEO_EXTENSIONS = /\.(mp4|webm|mov|m4v)(\?.*)?$/i
const AUDIO_EXTENSIONS = /\.(mp3|wav|ogg|m4a)(\?.*)?$/i
const MAX_RENDER_BLOCKS = 24
const MAX_DEPTH = 3

function protectCodeSpans(text: string): { text: string; codeSpans: string[] } {
  const codeSpans: string[] = []
  const protectedText = text.replace(/`([^`]*)`/g, (_match, code) => {
    codeSpans.push(String(code))
    return `\u0001${codeSpans.length - 1}\u0001`
  })
  return { text: protectedText, codeSpans }
}

function restoreCodeSpans(text: string, codeSpans: string[]): string {
  return text.replace(/\u0001(\d+)\u0001/g, (_match, index) => codeSpans[Number(index)] ?? '')
}

function stripLinkMarkup(text: string): string {
  return text
    .replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, '$2')
    .replace(/\[\[([^\]]*)\]\]/g, '$1')
    .replace(/\(\(([^)]*)\)\)/g, '$1')
}

function stripMarkup(text: string): string {
  const protectedCode = protectCodeSpans(text)
  const stripped = stripLinkMarkup(protectedCode.text)
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/==(.*?)==/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .trim()
  return protectedCode.codeSpans.length ? restoreCodeSpans(stripped, protectedCode.codeSpans) : stripped
}

function stripStructuralLines(raw: string): string {
  const output: string[] = []
  let inFence = false
  let inLogbook = false
  for (const line of raw.split('\n')) {
    if (/^```/.test(line.trim())) {
      if (!inLogbook) output.push(line)
      inFence = !inFence
      continue
    }
    if (inLogbook) {
      if (/^\s*:END:\s*$/.test(line)) inLogbook = false
      continue
    }
    if (!inFence && /^\s*:LOGBOOK:\s*$/.test(line)) {
      inLogbook = true
      continue
    }
    if (!inFence && /^\s*collapsed::/.test(line)) continue
    if (!inFence && /^\s*[A-Za-z0-9_.-]+::\s*/.test(line)) continue
    output.push(line)
  }
  return output.join('\n').trim()
}

function normalizeAssetUrl(url: string): string | null {
  const trimmed = url.trim().replace(/^`+|`+$/g, '')
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (trimmed.startsWith('asset:')) return trimmed
  if (trimmed.startsWith('../assets/')) return `asset:${trimmed.slice('../assets/'.length)}`
  if (trimmed.startsWith('assets/')) return `asset:${trimmed.slice('assets/'.length)}`
  return null
}

function headingLevel(line: string): number {
  const match = /^(#{1,6})\s+/.exec(line)
  return match ? match[1].length : 0
}

function withoutHeadingMarker(line: string): string {
  return line.replace(/^#{1,6}\s+/, '').trim()
}

function titleOf(block: BlockNode, fallback: string): string {
  const content = stripStructuralLines(String(block.content ?? block.title ?? ''))
  const first = content.split('\n').map((line) => line.trim()).find(Boolean) ?? ''
  const title = stripMarkup(withoutHeadingMarker(first))
  return title || fallback
}

function blockHidden(block: BlockNode): boolean {
  const content = String(block.content ?? block.title ?? '').toLowerCase()
  const props = block.properties ?? {}
  for (const key of Object.keys(props)) {
    const normalized = key.toLowerCase()
    if ((normalized.endsWith('visibility') || normalized.endsWith('hidden')) && props[key] === 'hidden') return true
  }
  return /(?:data|slide)-visibility::\s*hidden/i.test(content)
}

function displayTypeOf(block: BlockNode): string | null {
  const record = block as Record<string, unknown>
  const value = record[':logseq.property.node/display-type'] ?? record.displayType
  return typeof value === 'string' ? value : null
}

function joinDisplayMathLines(lines: string[]): string[] {
  const output: string[] = []
  let mathLines: string[] | null = null
  let inFence = false
  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      if (mathLines) {
        output.push(...mathLines)
        mathLines = null
      }
      output.push(line)
      inFence = !inFence
      continue
    }
    if (inFence) {
      output.push(line)
      continue
    }
    const delimiterCount = (line.match(/\$\$/g) ?? []).length
    if (mathLines) {
      mathLines.push(line)
      if (delimiterCount % 2 === 1) {
        output.push(mathLines.join('\n'))
        mathLines = null
      }
      continue
    }
    if (delimiterCount % 2 === 1) {
      mathLines = [line]
    } else {
      output.push(line)
    }
  }
  if (mathLines) output.push(...mathLines)
  return output
}

function linesToRenderBlocks(lines: string[], depth: number, output: RenderBlock[]): void {
  let inCode = false
  let codeLines: string[] = []
  const flushCode = () => {
    if (codeLines.length) output.push({ kind: 'code', text: codeLines.join('\n'), depth })
    codeLines = []
  }

  const pushText = (sourceLine: string, part: string, codeSpans: string[] = []) => {
    const clean = restoreCodeSpans(stripMarkup(part), codeSpans)
    if (!clean) return
    output.push({
      kind: 'text',
      text: withoutHeadingMarker(clean),
      depth,
      heading: headingLevel(sourceLine),
      quote: /^\s*>\s?/.test(sourceLine),
    })
  }

  type PlainSegment = { text: string; literal: boolean }

  const stripPlainSegments = (segments: PlainSegment[]): string => {
    const literals: string[] = []
    const combined = segments
      .map((segment) => {
        if (!segment.literal) return segment.text
        literals.push(segment.text)
        return `\u0002${literals.length - 1}\u0002`
      })
      .join('')
    const stripped = stripLinkMarkup(combined)
      .replace(/(\*\*|__)(.*?)\1/g, '$2')
      .replace(/(\*|_)(.*?)\1/g, '$2')
      .replace(/~~(.*?)~~/g, '$1')
      .replace(/==(.*?)==/g, '$1')
      .replace(/`([^`]*)`/g, '$1')
      .trim()
    return stripped.replace(/\u0002(\d+)\u0002/g, (_match, index) => literals[Number(index)] ?? '')
  }

  const pushRichLine = (sourceLine: string) => {
    let segments: PlainSegment[] = []
    const appendPlain = (text: string, literal = false) => {
      if (!text) return
      const last = segments[segments.length - 1]
      if (last && last.literal === literal) last.text += text
      else segments.push({ text, literal })
    }
    const flushPlain = () => {
      const clean = stripPlainSegments(segments)
      segments = []
      if (!clean) return
      output.push({
        kind: 'text',
        text: withoutHeadingMarker(clean),
        depth,
        heading: headingLevel(sourceLine),
        quote: /^\s*>\s?/.test(sourceLine),
      })
    }
    const pushMediaOrImage = (alt: string, rawUrl: string, fallback: string) => {
      const url = normalizeAssetUrl(rawUrl)
      if (url && MEDIA_EXTENSIONS.test(url)) {
        const mediaKind = VIDEO_EXTENSIONS.test(url) ? 'video' : AUDIO_EXTENSIONS.test(url) ? 'audio' : null
        if (mediaKind) output.push({ kind: 'media', url, mediaKind, depth })
      } else if (url) {
        output.push({ kind: 'image', url, alt: alt || 'slide image', depth })
      } else {
        appendPlain(fallback)
      }
    }

    const scanInline = (text: string) => {
      let position = 0
      while (position < text.length) {
        const rest = text.slice(position)
        const current = text[position]

        if (current === '`') {
          const end = text.indexOf('`', position + 1)
          if (end > position) {
            appendPlain(text.slice(position + 1, end), true)
            position = end + 1
            continue
          }
        }

        const linkedImage = LINKED_IMAGE_AT.exec(rest)
        if (linkedImage) {
          const image = IMAGE_AT.exec(linkedImage[1])
          flushPlain()
          if (image) pushMediaOrImage(image[1], image[2], linkedImage[1])
          else appendPlain(linkedImage[0])
          position += linkedImage[0].length
          continue
        }

        const image = IMAGE_AT.exec(rest)
        if (image) {
          flushPlain()
          pushMediaOrImage(image[1], image[2], image[0])
          position += image[0].length
          continue
        }

        const displayMath = DISPLAY_MATH_AT.exec(rest)
        if (displayMath) {
          flushPlain()
          output.push({ kind: 'math', tex: displayMath[1].trim(), display: true, depth })
          position += displayMath[0].length
          continue
        }

        if (
          current === '$' &&
          text[position + 1] !== '$' &&
          !(position > 0 && (text[position - 1] === '\\' || text[position - 1] === '$'))
        ) {
          const inlineMath = INLINE_MATH_AT.exec(rest)
          if (inlineMath) {
            flushPlain()
            output.push({ kind: 'math', tex: inlineMath[1].trim(), display: false, depth })
            position += inlineMath[0].length
            continue
          }
        }

        const wikiAlias = WIKI_ALIAS_AT.exec(rest)
        if (wikiAlias) {
          appendPlain(wikiAlias[2])
          position += wikiAlias[0].length
          continue
        }

        const wikiLink = WIKI_LINK_AT.exec(rest)
        if (wikiLink) {
          appendPlain(wikiLink[1])
          position += wikiLink[0].length
          continue
        }

        const blockRef = BLOCK_REF_AT.exec(rest)
        if (blockRef) {
          appendPlain(blockRef[1])
          position += blockRef[0].length
          continue
        }

        const markdownLink = MARKDOWN_LINK_AT.exec(rest)
        if (markdownLink) {
          scanInline(markdownLink[1])
          position += markdownLink[0].length
          continue
        }

        appendPlain(current)
        position += 1
      }
    }

    scanInline(sourceLine)
    flushPlain()
  }

  for (const original of lines) {
    const line = original.trimEnd()
    if (/^```/.test(line.trim())) {
      if (inCode) flushCode()
      inCode = !inCode
      continue
    }
    if (inCode) {
      codeLines.push(line)
      continue
    }
    pushRichLine(line)
  }
  if (inCode) flushCode()
}

function collectRenderBlocks(block: BlockNode, depth: number, output: RenderBlock[]): void {
  if (output.length >= MAX_RENDER_BLOCKS || blockHidden(block)) return
  const content = stripStructuralLines(String(block.content ?? block.title ?? ''))
  if (displayTypeOf(block) === 'math') {
    const tex = content.trim()
    if (tex) output.push({ kind: 'math', tex, display: true, depth })
  } else if (content) {
    linesToRenderBlocks(joinDisplayMathLines(content.split('\n')), depth, output)
  }
  if (block.collapsed || depth >= MAX_DEPTH) return
  for (const child of block.children ?? []) {
    if (output.length >= MAX_RENDER_BLOCKS) return
    collectRenderBlocks(child, depth + 1, output)
  }
}

function slideFromBlock(block: BlockNode, index: number): DeckSlide | null {
  if (blockHidden(block)) return null
  const blocks: RenderBlock[] = []
  for (const child of block.children ?? []) collectRenderBlocks(child, 0, blocks)
  return {
    key: block.uuid ?? `slide-${index}`,
    title: titleOf(block, `Slide ${index + 1}`),
    sourceUuid: block.uuid,
    blocks,
  }
}

function flattenCount(blocks: RenderBlock[]): number {
  return blocks.reduce((sum, block) => sum + (block.kind === 'code' ? block.text.split('\n').length : 1), 0)
}

void logseq.ready(async () => {
  await logseq.useSettingsSchema([
    {
      key: 'themeMode',
      type: 'enum',
      title: 'Presentation theme',
      description: 'Follow Logseq, or force a light/dark stage.',
      default: 'auto',
      choices: ['auto', 'light', 'dark'],
    },
    {
      key: 'includeTitleSlide',
      type: 'boolean',
      title: 'Include title slide',
      description: 'Start every deck with the current page title.',
      default: true,
    },
    {
      key: 'largeType',
      type: 'boolean',
      title: 'Large presentation type',
      description: 'Use larger body text for projectors and small screens.',
      default: false,
    },
  ] as never)

  const slides = logseq.state<DeckSlide[]>([])
  const index = logseq.state(0)
  const loading = logseq.state(false)
  const error = logseq.state('')
  const overview = logseq.state(false)
  const blackout = logseq.state(false)
  const help = logseq.state(false)
  const deckTitle = logseq.state('Untitled deck')
  const themeMode = logseq.state<'auto' | 'light' | 'dark'>('auto')
  const includeTitleSlide = logseq.state(true)
  const largeType = logseq.state(false)
  const hostDark = logseq.state(false)

  async function reloadSettings(): Promise<void> {
    const settings = (await logseq.Settings.all()) as Record<string, unknown>
    const mode = String(settings.themeMode ?? 'auto')
    themeMode.value = mode === 'light' || mode === 'dark' ? mode : 'auto'
    includeTitleSlide.value = settings.includeTitleSlide !== false
    largeType.value = settings.largeType === true
  }

  async function reloadHostTheme(): Promise<void> {
    try {
      const info = await logseq.App.getHostInfo()
      const prefs = info.preferences as Record<string, unknown> | undefined
      hostDark.value = prefs?.themeMode === 'dark'
    } catch {
      hostDark.value = false
    }
  }

  function theme(): Theme {
    const mode = themeMode.value === 'auto' ? (hostDark.value ? 'dark' : 'light') : themeMode.value
    return THEMES[mode]
  }

  let deckRoot: string | undefined
  async function loadDeck(rootBlockUuid?: string): Promise<void> {
    deckRoot = rootBlockUuid
    loading.value = true
    error.value = ''
    overview.value = false
    blackout.value = false
    help.value = false
    try {
      let roots: BlockNode[] = []
      let title = 'Untitled deck'
      if (rootBlockUuid) {
        const root = (await logseq.Editor.getBlock(rootBlockUuid, { includeChildren: true })) as BlockNode | null
        roots = root?.children ?? []
        title = root ? `${titleOf(root, 'Block deck')} — block deck` : 'Block deck'
      } else {
        const page = (await logseq.Editor.getCurrentPage()) as Record<string, unknown> | null
        title = String(page?.originalName ?? page?.title ?? page?.name ?? 'Untitled deck')
        roots = (await logseq.Editor.getCurrentPageBlocksTree()) as BlockNode[]
      }

      const mapped: DeckSlide[] = []
      if (!rootBlockUuid && includeTitleSlide.value && roots.length > 0) {
        mapped.push({ key: 'cover', title, blocks: [], cover: true })
      }
      for (const root of roots) {
        const slide = slideFromBlock(root, mapped.length)
        if (slide) mapped.push(slide)
      }
      slides.value = mapped
      deckTitle.value = title
      index.value = 0
      if (!mapped.some(slide => !slide.cover)) error.value = 'Add a visible block for each slide, then try again.'
    } catch (cause) {
      slides.value = []
      error.value = cause instanceof Error ? cause.message : String(cause)
    } finally {
      loading.value = false
    }
  }

  function clampIndex(value: number): void {
    const max = Math.max(0, slides.value.length - 1)
    index.value = Math.max(0, Math.min(max, value))
  }

  function next(): void {
    clampIndex(index.value + 1)
  }

  function previous(): void {
    clampIndex(index.value - 1)
  }

  async function openDeck(rootBlockUuid?: string, forceVisible = false): Promise<void> {
    await reloadSettings()
    await loadDeck(rootBlockUuid)
    if (forceVisible) await logseq.UI.setPopupVisible('main', true)
  }

  function closeDeck(): void {
    void logseq.UI.setPopupVisible('main', false)
  }

  void logseq.UI.onKey((event) => {
    if (event.ctrl || event.meta || event.alt) return
    const key = event.key
    if (key === 'Escape') {
      if (blackout.value) blackout.value = false
      else if (help.value) help.value = false
      else if (overview.value) overview.value = false
      else closeDeck()
    } else if (key === 'q') {
      closeDeck()
    } else if (key === 'b' || key === '.') {
      blackout.value = !blackout.value
    } else if (blackout.value) {
      return
    } else if (key === 'o') {
      help.value = false
      overview.value = !overview.value
    } else if (key === '?' && !overview.value) {
      help.value = !help.value
    } else if (help.value) {
      return
    } else if (overview.value) {
      if (key === 'ArrowRight' || key === 'n' || key === ' ') next()
      else if (key === 'ArrowLeft' || key === 'p') previous()
      else if (key === 'Enter') overview.value = false
    } else if (key === 'ArrowRight' || key === 'ArrowDown' || key === 'PageDown' || key === ' ' || key === 'n') {
      next()
    } else if (key === 'ArrowLeft' || key === 'ArrowUp' || key === 'PageUp' || key === 'p') {
      previous()
    } else if (key === 'Home') {
      clampIndex(0)
    } else if (key === 'End') {
      clampIndex(slides.value.length - 1)
    }
  })

  function renderTextBlock(block: Extract<RenderBlock, { kind: 'text' }>, activeTheme: Theme, bodySize: number) {
    const headingSizes = [44, 38, 32, 28, 24, 22]
    const size = block.heading ? headingSizes[block.heading - 1] : bodySize
    const prefix = block.depth > 0 && !block.heading ? `${'  '.repeat(Math.min(block.depth, 3))}• ` : ''
    return ui.text({
      content: `${prefix}${block.text}`,
      size,
      weight: block.heading ? 650 : block.depth === 0 ? 500 : 400,
      color: block.quote ? activeTheme.muted : activeTheme.foreground,
      lineHeight: Math.round(size * 1.34),
    })
  }

  function renderBlock(block: RenderBlock, activeTheme: Theme, bodySize: number) {
    if (block.kind === 'text') return renderTextBlock(block, activeTheme, bodySize)
    if (block.kind === 'code') {
      return ui.column({
        gap: 2,
        padding: 12,
        maxWidth: 860,
        background: activeTheme.panel,
        borderColor: activeTheme.subtle,
        borderWidth: 1,
        cornerRadius: 10,
      }, block.text.split('\n').slice(0, 14).map((line) =>
        ui.text({ content: line || ' ', mono: true, size: Math.max(14, bodySize - 5), color: activeTheme.foreground, lineHeight: 20 })
      ))
    }
    if (block.kind === 'image') {
      return ui.image({ url: block.url, alt: block.alt, maxWidth: 760, maxHeight: 430 })
    }
    if (block.kind === 'media') {
      return ui.media({ kind: block.mediaKind, url: block.url, width: block.mediaKind === 'video' ? 760 : 520, height: block.mediaKind === 'video' ? 420 : 54 })
    }
    return ui.math({ tex: block.tex, display: block.display, color: activeTheme.foreground, fontSize: bodySize + 4 })
  }

  function slideBody(slide: DeckSlide, activeTheme: Theme) {
    const count = flattenCount(slide.blocks)
    const bodySize = (largeType.value ? 28 : 24) + (count <= 5 ? 4 : count <= 10 ? 0 : count <= 16 ? -3 : -6)
    const content: UiTree[] = []

    if (slide.cover) {
      content.push(ui.text({ content: slide.title, size: 58, weight: 750, color: activeTheme.foreground, align: 'center', lineHeight: 70 }))
      content.push(ui.text({ content: `${slides.value.length - 1} content slides`, size: 18, color: activeTheme.muted, align: 'center' }))
    } else {
      content.push(ui.text({ content: slide.title, size: 42, weight: 720, color: activeTheme.foreground, lineHeight: 52 }))
      if (slide.blocks.length) {
        for (const block of slide.blocks) content.push(renderBlock(block, activeTheme, bodySize))
        if (slide.blocks.length >= MAX_RENDER_BLOCKS) {
          content.push(ui.text({ content: '…', size: bodySize + 4, color: activeTheme.muted }))
        }
      }
    }

    return ui.column({ gap: slide.cover ? 18 : 16, widthViewport: 0.84, maxWidth: 980, cross: slide.cover ? 'center' : 'start', main: 'center' }, content)
  }

  function progressRail(activeTheme: Theme) {
    const total = Math.max(1, slides.value.length)
    const value = total <= 1 ? 1 : (index.value + 1) / total
    return ui.column({ gap: 4, widthViewport: 0.84 }, [
      ui.progress(value),
      ui.row({ main: 'space-between' }, [
        ui.text({ content: deckTitle.value, size: 12, color: activeTheme.muted }),
        ui.text({ content: `${index.value + 1} / ${slides.value.length}`, size: 12, color: activeTheme.muted }),
      ]),
    ])
  }

  function overviewView(activeTheme: Theme) {
    const pageSize = 12
    const first = Math.floor(index.value / pageSize) * pageSize
    const cards = slides.value.slice(first, first + pageSize).map((slide, offset) => {
      const cardIndex = first + offset
      const selected = cardIndex === index.value
      return ui.button({
        label: `Open slide ${cardIndex + 1}: ${slide.title}`,
        variant: selected ? 'primary' : 'outline',
        onPress: () => {
          index.value = cardIndex
          overview.value = false
        },
        children: [ui.column({ gap: 8, padding: 10, width: 204, main: 'space-between' }, [
          ui.text({ content: String(cardIndex + 1).padStart(2, '0'), size: 12, weight: 700, color: selected ? '#ffffff' : activeTheme.accent }),
          ui.text({ content: Array.from(slide.title).slice(0, 72).join(''), size: 17, weight: 650, color: selected ? '#ffffff' : activeTheme.foreground, lineHeight: 23 }),
          ui.text({ content: slide.cover ? 'Cover' : `${flattenCount(slide.blocks)} elements`, size: 11, color: selected ? '#e0edff' : activeTheme.muted }),
        ])],
      })
    })

    return ui.column({ gap: 18, padding: 28, widthViewport: 1, heightViewport: 1, background: activeTheme.background }, [
      ui.row({ main: 'space-between', cross: 'center', gap: 8, flexWrap: true, widthViewport: 0.9 }, [
        ui.column({ gap: 2 }, [
          ui.text({ content: 'Slide overview', size: 26, weight: 720, color: activeTheme.foreground }),
          ui.text({ content: 'Choose a slide. Press O to return to the stage.', size: 13, color: activeTheme.muted }),
        ]),
        ui.button({ label: 'Back to stage', variant: 'outline', onPress: () => { overview.value = false } }),
      ]),
      ui.row({ gap: 8, cross: 'center', flexWrap: true }, [
        ...(first > 0 ? [ui.button({ label: 'Previous group', variant: 'outline', onPress: () => clampIndex(first - pageSize) })] : []),
        ui.text({ content: `${first + 1}–${first + cards.length} of ${slides.value.length}`, size: 13, color: activeTheme.muted }),
        ...(first + cards.length < slides.value.length ? [ui.button({ label: 'Next group', variant: 'outline', onPress: () => clampIndex(first + pageSize) })] : []),
      ]),
      ui.scroll(ui.row({ gap: 12, flexWrap: true, cross: 'start' }, cards)),
    ])
  }

  function helpView(activeTheme: Theme) {
    const rows: Array<[string, string]> = [
      ['Space / → / N', 'Next slide'],
      ['← / P', 'Previous slide'],
      ['Home / End', 'First or last slide'],
      ['O', 'Slide overview'],
      ['B or .', 'Blackout pause'],
      ['Q', 'End presentation'],
      ['?', 'Toggle this help'],
    ]
    return ui.column({ gap: 12, padding: 22, widthViewport: 0.9, maxWidth: 430, background: activeTheme.panel, borderColor: activeTheme.subtle, borderWidth: 1, cornerRadius: 14, shadow: true }, [
      ui.text({ content: 'Presentation controls', size: 21, weight: 720, color: activeTheme.foreground }),
      ...rows.map(([keys, action]) =>
        ui.row({ main: 'space-between', gap: 16 }, [
          ui.text({ content: keys, mono: true, size: 13, weight: 650, color: activeTheme.accent }),
          ui.text({ content: action, size: 13, color: activeTheme.foreground }),
        ])
      ),
      ui.button({ label: 'Close help', variant: 'outline', onPress: () => { help.value = false } }),
    ])
  }

  await logseq.UI.popup({ key: 'main', title: 'Slides', width: 1, height: 1, chrome: 'frameless' }, () => {
    const activeTheme = theme()

    if (loading.value) {
      return ui.column({ widthViewport: 1, heightViewport: 1, background: activeTheme.background, main: 'center', cross: 'center' }, [
        ui.text({ content: 'Preparing deck…', size: 20, color: activeTheme.muted }),
      ])
    }

    if (error.value) {
      return ui.column({ widthViewport: 1, heightViewport: 1, background: activeTheme.background, main: 'center', cross: 'center', gap: 14 }, [
        ui.text({ content: 'Could not create the deck', size: 28, weight: 700, color: activeTheme.foreground }),
        ui.text({ content: error.value, size: 15, color: activeTheme.muted }),
        ui.button({ label: 'Try again', variant: 'primary', onPress: () => openDeck(deckRoot) }),
        ui.button({ label: 'Close', variant: 'outline', onPress: closeDeck }),
      ])
    }

    if (blackout.value) {
      return ui.overlay({ alignment: 'center', children: [
        ui.column({ widthViewport: 1, heightViewport: 1, background: '#000000' }, []),
        ui.align({ alignment: 'bottom-trailing', child: ui.column({ padding: 22 }, [
          ui.button({ label: 'Resume', variant: 'outline', onPress: () => { blackout.value = false } }),
        ]) }),
      ] })
    }

    if (overview.value) return overviewView(activeTheme)

    const slide = slides.value[index.value]
    const stage = slide
      ? slideBody(slide, activeTheme)
      : ui.text({ content: 'This page has no slides.', size: 22, color: activeTheme.muted })

    const controls = ui.row({ gap: 6, padding: 14, flexWrap: true }, [
      ui.button({ label: '←', variant: 'ghost', onPress: previous }),
      ui.button({ label: '→', variant: 'ghost', onPress: next }),
      ui.button({ label: 'Overview', variant: 'ghost', onPress: () => { overview.value = true } }),
      ui.button({ label: 'Blackout', variant: 'ghost', onPress: () => { blackout.value = true } }),
      ui.button({ label: '?', variant: 'ghost', onPress: () => { help.value = !help.value } }),
      ui.button({ label: 'Quit', variant: 'ghost', onPress: closeDeck }),
    ])

    return ui.overlay({ alignment: 'center', children: [
      ui.column({ widthViewport: 1, heightViewport: 1, background: activeTheme.background, main: 'center', cross: 'center' }, [stage]),
      ui.align({ alignment: 'bottom', child: ui.column({ paddingVertical: 12, cross: 'center' }, [progressRail(activeTheme)]) }),
      ui.align({ alignment: 'top-leading', child: controls }),
      ...(help.value ? [ui.align({ alignment: 'center', child: helpView(activeTheme) })] : []),
    ] })
  })

  await logseq.App.registerToolbarItem(
    { key: 'slide-present', label: 'Present page as slides', icon: 'presentation' },
    () => openDeck()
  )

  await logseq.App.registerShortcut(
    { key: 'slide-open', label: 'Present page as slides', binding: 'ctrl+alt+s' },
    () => openDeck(undefined, true)
  )

  await logseq.App.registerCommandPalette(
    { key: 'slide-palette', label: 'Slides: present current page' },
    () => openDeck(undefined, true)
  )

  await logseq.Commands.registerEditorCommand(
    { key: 'slide-present-page', label: 'Slides: present page' },
    async () => {
      await openDeck(undefined, true)
      return []
    }
  )

  await logseq.Editor.registerBlockContextMenuItem(
    { key: 'slide-present-block', label: 'Present block as slides' },
    (event) => {
      const uuid = typeof event?.blockUuid === 'string' ? event.blockUuid : undefined
      return openDeck(uuid, true)
    }
  )

  await reloadSettings()
  await reloadHostTheme()
  void logseq.App.onSettingsChanged(() => reloadSettings())
  void logseq.App.onThemeModeChanged(() => reloadHostTheme())
})
