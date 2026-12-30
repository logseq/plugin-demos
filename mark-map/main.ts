import { logseq, ui, type UiTree, type UiPathCommand } from '@logseq/libs'
import { flextree } from 'd3-flextree'
import { linkHorizontal } from 'd3-shape'

/* Portable port of vipzhicheng/logseq-plugin-mark-map (db graphs only).
   Feature-parity scope for this milestone: page-mode and block-mode tree
   rendering on the host canvas surface — flextree layout, horizontal
   bezier connectors, per-branch colors, click-to-navigate nodes,
   collapse controls, live re-render on graph changes, viewport pan/zoom,
   themes, page/namespace/reference view modes, a pen overlay and the
   reference keyboard interaction layer and host-rasterized PNG export of
   the live canvas. Rich inline markdown, SVG vector export and opening
   the host settings dialog are tracked in the parity inventory. */

interface BlockNode {
  uuid?: string
  title?: string
  content?: string
  children?: BlockNode[]
  collapsed?: boolean
  'collapsed?'?: boolean
}

interface MapNode {
  title: string
  imageUrl: string | null
  mathTex: string | null
  mathDisplay: boolean
  uuid: string | null
  key: string
  children: MapNode[]
}

const IMAGE_LINK = /!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/
const LATEX_DISPLAY = /\$\$([^$]+?)\$\$/
const LATEX_INLINE = /(?<![$\\])\$([^$\n]+?)\$(?!\$)/
const LATEX_ENV = /\\begin\{equation\}([\s\S]*?)\\end\{equation\}/m

function imageUrlOf(raw: string): { url: string | null; stripped: string } {
  const match = IMAGE_LINK.exec(raw)
  if (!match) return { url: null, stripped: raw }
  let url = match[2]
  const lower = url.toLowerCase()
  if (!/\.(png|jpe?g|webp)(\?.*)?$/.test(lower)) return { url: null, stripped: raw }
  if (url.indexOf('../assets/') === 0) url = 'asset:' + url.substring('../assets/'.length)
  else if (url.indexOf('assets/') === 0) url = 'asset:' + url.substring('assets/'.length)
  else if (url.indexOf('https://') !== 0 && url.indexOf('http://') !== 0) return { url: null, stripped: raw }
  return { url, stripped: raw.replace(match[0], '') }
}

function mathOf(raw: string): { tex: string | null; stripped: string; display: boolean } {
  const environment = LATEX_ENV.exec(raw)
  if (environment) {
    return { tex: environment[1].trim(), stripped: raw.replace(environment[0], ''), display: true }
  }
  const display = LATEX_DISPLAY.exec(raw)
  if (display) {
    return { tex: display[1].trim(), stripped: raw.replace(display[0], ''), display: true }
  }
  const inline = LATEX_INLINE.exec(raw)
  if (!inline) return { tex: null, stripped: raw, display: false }
  return { tex: inline[1].trim(), stripped: raw.replace(inline[0], ''), display: false }
}

function displayTypeOf(block: BlockNode): string | null {
  const record = block as Record<string, unknown>
  const value = record[':logseq.property.node/display-type'] ?? record.displayType
  return typeof value === 'string' ? value : null
}

/* category10 — the palette markmap branches cycle through */
const BRANCH_COLORS = [
  '#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd',
  '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#17becf',
]

/* the original's 16 background themes (tailwind palette values): 8 light
   (100 bg / 900 fg) + 8 dark (900 bg / 100 fg). Manual selections and
   the auto/manual choice persist in plugin settings under markmapTheme.
   The original keeps theme state transient; persistence is a portable
   addition needed because settings cannot currently be deleted. */
interface MapTheme { key: string; bg: string; fg: string; dot: string }
const HELP_SHORTCUTS: Array<[string, string]> = [
  ['space', 'Fit window in center'],
  ['shift+space', 'Fit window at the left or top edge'],
  ['shift+g', 'Fit window at the right or bottom edge'],
  ['0', 'Hide all except the central one'],
  ['9', 'Show all'],
  ['1-5', 'Expand to level 1-5'],
  ['=', 'Zoom in'],
  ['-', 'Zoom out'],
  ['h', 'Level up'],
  ['l', 'Level down'],
  ['j', 'Expand step by step'],
  ['k', 'Collapse step by step'],
  ['arrows / shift+hjkl', 'Move mindmap'],
  ['.', 'Focus into child level'],
  ['b', 'Focus out to parent level'],
  [',', 'Reset to original tree'],
  ['n', 'Focus to next sibling'],
  ['p', 'Focus to previous sibling'],
  ['`', 'Random change theme'],
  ['mod+b', 'Reset theme according to Logseq theme'],
  ['esc / q', 'Close the mindmap'],
  ['mod+[ / mod+]', 'Go backward / forward'],
  ['?', 'Toggle this modal'],
  ['mod+p', 'Open pen mode toolbar'],
  ['mod+z / mod+shift+z', 'Undo / redo pen stroke'],
  ['mod+1-8', 'Select pen color'],
  ['c', 'Clear pen strokes'],
  ['s / d / f / t / r / a / e', 'Stylus / draw / line / ellipse / rectangle / arrow / eraser'],
  ['alt+= / alt+-', 'Increase / decrease pen width'],
  ['ctrl+alt+1/2/3', 'Solid / dashed / dotted pen line'],
  ['mod+9 / mod+0', 'White / black pen background'],
]

const THEMES: MapTheme[] = [
  { key: 'light-gray', bg: '#f3f4f6', fg: '#111827', dot: '#e5e7eb' },
  { key: 'light-red', bg: '#fee2e2', fg: '#7f1d1d', dot: '#fecaca' },
  { key: 'light-blue', bg: '#dbeafe', fg: '#1e3a8a', dot: '#bfdbfe' },
  { key: 'light-green', bg: '#dcfce7', fg: '#14532d', dot: '#bbf7d0' },
  { key: 'light-yellow', bg: '#fef9c3', fg: '#713f12', dot: '#fef08a' },
  { key: 'light-purple', bg: '#f3e8ff', fg: '#581c87', dot: '#fbcfe8' },
  { key: 'light-pink', bg: '#fce7f3', fg: '#831843', dot: '#e9d5ff' },
  { key: 'light-indigo', bg: '#e0e7ff', fg: '#312e81', dot: '#c7d2fe' },
  { key: 'dark-indigo', bg: '#312e81', fg: '#e0e7ff', dot: '#4338ca' },
  { key: 'dark-pink', bg: '#831843', fg: '#fce7f3', dot: '#7e22ce' },
  { key: 'dark-purple', bg: '#581c87', fg: '#f3e8ff', dot: '#be185d' },
  { key: 'dark-yellow', bg: '#713f12', fg: '#fef9c3', dot: '#a16207' },
  { key: 'dark-green', bg: '#14532d', fg: '#dcfce7', dot: '#15803d' },
  { key: 'dark-blue', bg: '#1e3a8a', fg: '#dbeafe', dot: '#1d4ed8' },
  { key: 'dark-red', bg: '#7f1d1d', fg: '#fee2e2', dot: '#b91c1c' },
  { key: 'dark-gray', bg: '#111827', fg: '#f3f4f6', dot: '#374151' },
]

/* Port of the original plugin's parseBlockContent + blockFilter
   (vipzhicheng/logseq-plugin-mark-map src/funcs.ts), adapted to plain
   text: the original emits HTML with colored task chips and clickable
   anchors; portable nodes are host-rendered text, so interactive spans
   collapse to their visible text and task markers stay as text. Where
   the original navigates via span clicks, the whole-node click already
   navigates. The emoji admonition prefixes and content stripping are
   one-to-one with the original. */
/* the original resolves ((block refs)) to the referenced block's own
   content (parseBlockContent awaits getBlock per ref). One resolution
   level deep — nested refs in the referenced content stay unresolved,
   matching the original's single-pass behaviour */
const BLOCK_REF = /\(\(([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})\)\)/g

async function resolveBlockRefs(raw: string): Promise<string> {
  const matches = [...raw.matchAll(BLOCK_REF)]
  if (matches.length === 0) return raw
  let result = raw
  for (const match of matches) {
    try {
      const block = await logseq.Editor.getBlock(match[1])
      const text = block?.title ?? block?.content
      const replacement = text ? stripContent(text) : '[MISSING BLOCK]'
      result = result.split(match[0]).join(replacement)
    } catch {
      result = result.split(match[0]).join('[MISSING BLOCK]')
    }
  }
  return result
}

function stripContent(raw: string): string {
  /* property lines (`key:: value`) drop out entirely, as in the original */
  let text = raw
    .split('\n')
    .filter((line) => line.indexOf(':: ') === -1)
    .join('\n')

  /* logbook drawers */
  text = text.replace(/:LOGBOOK:[\s\S]*?:END:/m, '')

  /* admonition blocks collapse to their emoji-prefixed body */
  const admonitions: Array<[RegExp, string]> = [
    [/#\+BEGIN_WARNING([\s\S]*?)#\+END_WARNING/im, '\u26a0\ufe0f '],
    [/#\+BEGIN_NOTE([\s\S]*?)#\+END_NOTE/im, '\u2139\ufe0f '],
    [/#\+BEGIN_TIP([\s\S]*?)#\+END_TIP/im, '\ud83d\udca1 '],
    [/#\+BEGIN_CAUTION([\s\S]*?)#\+END_CAUTION/im, '\u2622\ufe0f '],
    [/#\+BEGIN_PINNED([\s\S]*?)#\+END_PINNED/im, '\ud83d\udccc '],
    [/#\+BEGIN_IMPORTANT([\s\S]*?)#\+END_IMPORTANT/im, '\ud83d\udd25 '],
    [/#\+BEGIN_QUOTE([\s\S]*?)#\+END_QUOTE/im, '\ud83d\udcac '],
    [/#\+BEGIN_CENTER([\s\S]*?)#\+END_CENTER/im, ''],
    [/#\+BEGIN_QUERY([\s\S]*?)#\+END_QUERY/im, '\ud83d\udd0d LOGSEQ QUERY'],
  ]
  for (const [regex, prefix] of admonitions) {
    text = text.replace(regex, (_match, body) => prefix + String(body).trim())
  }

  /* markdown quote lines — upstream markmap cannot render them */
  if (text.startsWith('> ')) text = text.replace(/^> /, '\ud83d\udcac ')

  /* renderer macros and clozes */
  text = text.replace(/(?<!`)\{\{renderer.*?\}\}(?!`)/g, '\u2728 Renderer')
  text = text.replace(/(?<!`)\{\{cloze\s+(.*?)\s*\}\}(?!`)/g, '$1')

  /* latex delimiters (the original gates this on a setting) */
  text = text.replace(/\\begin\{equation\}/gm, '$$$$')
  text = text.replace(/\\end\{equation\}/gm, '$$$$')

  /* priorities and leading list bullets */
  text = text.replace(/\[#[ABC]\]\s*/g, '')
  text = text.replace(/^\s*[-*+]\s+/gm, '')

  /* references collapse to their visible text — block refs are
     substituted upstream by resolveBlockRefs before this runs */
  text = text.replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, '$2')
  text = text.replace(/\[\[([^\]]*)\]\]/g, '$1')
  text = text.replace(/\(\(([^)]*)\)\)/g, '$1')
  text = text.replace(/\[([^\]]*)\]\(\(\([^)]*\)\)\)/g, '$1')
  text = text.replace(/\[([^\]]*)\]\(\[\[[^]]*\]\]\)/g, '$1')
  text = text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')

  /* inline markdown emphasis — the original renders real formatting;
     portable nodes carry plain text so the markers drop out */
  text = text.replace(/(\*\*|__)(.*?)\1/g, '$2')
  text = text.replace(/(\*|_)(.*?)\1/g, '$2')
  text = text.replace(/~~(.*?)~~/g, '$1')
  text = text.replace(/==(.*?)==/g, '$1')
  text = text.replace(/`([^`]*)`/g, '$1')
  return text.trim()
}

/* original blockFilter: hidden blocks, front-matter, hr dividers and
   empty leaf blocks are excluded from the map */
function blockVisible(block: BlockNode): boolean {
  const content = block.title ?? block.content ?? ''
  const props = (block as { properties?: Record<string, unknown> }).properties
  /* DB graphs expose structured properties under namespaced keys whose
     exact shape varies — match any key carrying the markMapDisplay name */
  if (props) {
    for (const key of Object.keys(props)) {
      if (key.toLowerCase().indexOf('markmapdisplay') !== -1 && props[key] === 'hidden')
        return false
    }
  }
  if (content.startsWith('---\n')) return false
  if (/---+/.test(content.trim())) return false
  const stripped = stripContent(content).replace(/^[#\s]+/, '').trim()
  const hasChildren = Array.isArray(block.children) && block.children.length > 0
  return stripped.length > 0 || hasChildren || IMAGE_LINK.test(content) || LATEX_DISPLAY.test(content) || LATEX_INLINE.test(content) || LATEX_ENV.test(content)
}

async function toMapNode(block: BlockNode, path = 'r'): Promise<MapNode | null> {
  if (!blockVisible(block)) return null
  const resolved = await resolveBlockRefs(block.title ?? block.content ?? '')
  const image = imageUrlOf(resolved)
  const inlineMath = mathOf(image.stripped)
  /* display-type=math blocks carry bare TeX in content rather than $$...
     delimiters; the DB property arrives through the SDK under its exact
     namespaced keyword key. */
  const math = displayTypeOf(block) === 'math' && image.stripped.trim()
    ? { tex: image.stripped.trim(), stripped: '', display: true }
    : inlineMath
  const title = stripContent(math.stripped).replace(/^[#\s]+/, '').trim()
  const collapsed = (block['collapsed?'] ?? block.collapsed) === true
  const children: MapNode[] = []
  if (!collapsed && Array.isArray(block.children)) {
    for (let index = 0; index < block.children.length; index++) {
      const mapped = await toMapNode(block.children[index], `${path}.${index}`)
      if (mapped) children.push(mapped)
    }
  }
  if (!title && !image.url && !math.tex && children.length === 0) return null
  return {
    title: title || ' ',
    imageUrl: image.url,
    mathTex: math.tex,
    mathDisplay: math.display,
    uuid: block.uuid ?? null,
    /* uuid keys are stable across relayout; anonymous nodes fall back to
       their tree path, stable as long as the structure is */
    key: block.uuid ?? `anon-${path}`,
    children,
  }
}

interface SizedNode {
  title: string
  imageUrl: string | null
  mathTex: string | null
  mathDisplay: boolean
  uuid: string | null
  key: string
  width: number
  height: number
  depth: number
  branch: number
  children: SizedNode[]
}

/* v1 node sizing: host measurement feedback (frame events) replaces these
   estimates with real laid-out sizes when that capability lands — the
   layout pipeline already treats sizes as data so nothing else changes */
function measure(title: string, imageUrl: string | null, mathTex: string | null): { width: number; height: number } {
  /* estimate the content box, not the host button chrome: markmap measures
     the inner HTML node and then adds its own horizontal padding */
  const textWidth = Array.from(title).reduce((sum, char) => sum + (char === ' ' ? 4 : 8), 0)
  const width = Math.min(320, Math.max(1, textWidth, imageUrl ? 100 : 0, mathTex ? 90 : 0))
  return { width, height: 20 + (imageUrl ? 108 : 0) + (mathTex ? 34 : 0) }
}

/* measurement feedback: real sizes keyed by the positioned child's key
   arrive asynchronously; until then estimates seed the first layout */
type Measurements = Record<string, { width: number; height: number }>
function measureNode(node: MapNode, sizes: Measurements): { width: number; height: number } {
  const real = sizes[node.key]
  if (real) return { width: real.width, height: real.height }
  return measure(node.title, node.imageUrl, node.mathTex)
}

function sizeTree(node: MapNode, depth: number, branch: number, sizes: Measurements): SizedNode {
  const { width, height } = measureNode(node, sizes)
  return {
    title: node.title,
    imageUrl: node.imageUrl,
    mathTex: node.mathTex,
    mathDisplay: node.mathDisplay,
    uuid: node.uuid,
    key: node.key,
    width,
    height,
    depth,
    branch,
    children: node.children.map((child, index) =>
      sizeTree(child, depth + 1, depth === 0 ? index : branch, sizes)
    ),
  }
}

/* exact markmap-view defaults: paddingX 8, spacingHorizontal 80,
   spacingVertical 5, and lineWidth 1 + 3 / 2^depth where markmap's
   state.depth starts at 1 for the root (SizedNode.depth starts at 0). */
const PADDING_X = 8
const VERTICAL_SPACING = 5
const HORIZONTAL_SPACING = 80
const NATIVE_BUTTON_PADDING_X = 16
const NATIVE_BUTTON_PADDING_Y = 8

const lineWidth = (depth: number): number => 1 + 3 / Math.pow(2, depth + 1)

interface PlacedNode {
  node: SizedNode
  cx: number /* horizontal pixel position of the padded markmap rect's left edge */
  cy: number /* vertical pixel position of the content rect's vertical center */
  rectWidth: number /* content width plus markmap horizontal padding, without depth spacing */
}

function layout(rootData: SizedNode): { nodes: PlacedNode[]; width: number; height: number } {
  const layout = flextree<SizedNode>({
    /* markmap-view: [height, width + paddingX * 2 + spacingHorizontal]. */
    nodeSize: (node) => [
      node.data.height,
      node.data.width + (node.data.width ? PADDING_X * 2 : 0) + HORIZONTAL_SPACING,
    ],
    spacing: (a, b) =>
      (a.parent === b.parent ? VERTICAL_SPACING : VERTICAL_SPACING * 2) + lineWidth(a.data.depth),
  })
  const root = layout.hierarchy(rootData)
  layout(root)
  const nodes: PlacedNode[] = []
  let minX = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  root.each((descendant) => {
    /* markmap-view rect projection: y is the horizontal left edge; x is
       the center of the cross axis, so subtract xSize / 2 for the top. */
    const rectWidth = descendant.ySize - HORIZONTAL_SPACING
    const rectHeight = descendant.xSize
    const cx = descendant.y
    const rectY = descendant.x - rectHeight / 2
    const cy = rectY + rectHeight / 2
    nodes.push({ node: descendant.data, cx, cy, rectWidth })
    minX = Math.min(minX, rectY)
    maxX = Math.max(maxX, rectY + rectHeight)
    maxY = Math.max(maxY, cx + rectWidth)
  })
  return { nodes, width: maxY, height: maxX - minX }
}

/* horizontal bezier connector — the same control-point geometry as
   d3-shape's linkHorizontal, generated here through the real package and
   parsed into the typed canvas commands (the format is fixed: M+C) */
const horizontalLink = linkHorizontal()
  .x((d) => d[0])
  .y((d) => d[1])

function connector(sx: number, sy: number, tx: number, ty: number): UiPathCommand[] {
  const path = String(horizontalLink({ source: [sx, sy], target: [tx, ty] }))
  const match = /^M([-\d.e]+),([-\d.e]+)C([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+),([-\d.e]+)$/.exec(
    path
  )
  if (!match) return []
  const nums = match.slice(1).map(Number)
  return [
    { type: 'move', x: nums[0] - sx, y: nums[1] - sy },
    { type: 'cubic', x1: nums[2] - sx, y1: nums[3] - sy, x2: nums[4] - sx, y2: nums[5] - sy, x: nums[6] - sx, y: nums[7] - sy },
  ]
}

void logseq.ready(async () => {
  const tree = logseq.state<MapNode | null>(null)
  const loading = logseq.state(false)
  const loadFailed = logseq.state(false)
  const exportError = logseq.state('')
  /* mindmap-side collapse toggles, keyed by block uuid — the original
     keeps this inside the map view (circle click at the node edge),
     independent of Logseq's own collapsed flags */
  const collapsed = logseq.state<Record<string, boolean>>({})
  await logseq.useSettingsSchema([
    {
      key: 'markmapTheme',
      type: 'string',
      default: 'auto',
      title: 'Mindmap background theme',
      description: 'One of the 16 markmap background themes, or auto to follow Logseq',
    },
  ] as never)
  const themeKey = logseq.state<string>('light-gray')
  /* manual mirrors the original's transient theme state: picks and random
     selections opt out of host-theme following; mod+b resets to auto. The
     portable port persists that choice as the special `auto` setting value
     because plugin settings cannot be deleted once written. */
  const themeManual = logseq.state(false)
  const autoThemeKey = async (): Promise<string> => {
    try {
      const info = (await logseq.App.getHostInfo()) as {
        preferences?: { themeMode?: string }
      }
      return info.preferences?.themeMode === 'dark' ? 'dark-gray' : 'light-gray'
    } catch {
      return 'light-gray'
    }
  }
  const resetTheme = async (): Promise<void> => {
    themeManual.value = false
    themeKey.value = await autoThemeKey()
    void logseq.Settings.set('markmapTheme', 'auto')
  }
  const pickTheme = (key: string): void => {
    themeManual.value = true
    themeKey.value = key
    void logseq.Settings.set('markmapTheme', key)
  }
  const randomTheme = (): void => {
    pickTheme(THEMES[Math.floor(Math.random() * THEMES.length)].key)
  }
  void logseq.Settings.get('markmapTheme').then(async (value) => {
    if (typeof value === 'string' && THEMES.some((entry) => entry.key === value)) {
      themeManual.value = true
      themeKey.value = value
    } else {
      themeKey.value = await autoThemeKey()
    }
  })
  void logseq.App.onThemeModeChanged(() => {
    if (!themeManual.value) void autoThemeKey().then((key) => {
      if (!themeManual.value) themeKey.value = key
    })
  })
  /* viewport props mirror the host transform: onViewport keeps this
     object current (plain — NOT reactive state, or 60fps pan events
     would re-render the tree every frame); bumping viewVersion forces a
     re-render when the plugin itself drives the viewport (zoom keys) */
  /* real rendered node sizes, delivered by the host measurement
     feedback loop (measure:true children → onMeasure batch). The
     layout reads them through measure(); each arrival bumps
     measureVersion so the tree re-lays out once with real sizes and
     converges — the host only fires when values change */
  const measurements: Record<string, { width: number; height: number }> = {}
  const measureVersion = logseq.state(0)
  const viewport = { offsetX: 0, offsetY: 0, scale: 1 }
  const viewVersion = logseq.state(0)
  /* focus navigation state, exactly the original's re-rooting model:
     the displayed tree root is replaced by the focused child. The stack
     holds ancestor node keys and the pointer remembers which sibling of
     each parent is displayed; null means the original tree root. */
  const focusRootKey = logseq.state<string | null>(null)
  const branchPage = logseq.state(0)
  let focusParentKeys: string[] = []
  let focusPointers: number[] = []
  let focusPointer = 0
  /* expansion-level counters are explicit state in the reference, not
     inferred from the visible frontier. Manual circle toggles therefore
     do not move h/l's level, a subtle but observable behavior. */
  let currentLevel = 0
  let totalLevel = 0
  let originalTotalLevel = 0
  const helpVisible = logseq.state(false)
  const themeHovered = logseq.state(false)
  const controlMenuOpen = logseq.state(false)
  const viewMode = logseq.state<'auto' | 'page' | 'namespace' | 'reference'>('auto')

  /* ---- pen overlay (drauu port) ----
     strokes live in canvas world space; rendering reuses the same typed
     path surface as connectors. Modes per the original: draw/line/
     rectangle/ellipse/arrow; stylus mode is pressure-input only and has
     no portable equivalent yet. Dashed/dotted line styles are a paint-op
     vocabulary gap (no dash support) — tracked in the inventory. */
  interface PenStroke {
    mode: 'stylus' | 'draw' | 'line' | 'rectangle' | 'ellipse' | 'arrow' | 'eraser'
    color: string
    width: number
    lineStyle: 'solid' | 'dashed' | 'dotted'
    points: Array<[number, number]>
  }
  type PenAction =
    | { kind: 'add'; stroke: PenStroke }
    | { kind: 'erase'; entries: Array<{ index: number; stroke: PenStroke }> }
  /* exact drauu palette from the reference toolbar */
  const PEN_COLORS = ['#000000', '#ed153d', '#ed9a26', '#ede215', '#30bd20', '#2656bf', '#c24aed', '#bf6b26']
  const penActive = logseq.state(false)
  const penMode = logseq.state<PenStroke['mode']>('stylus')
  const penColorIdx = logseq.state(3)
  const penSize = logseq.state(5)
  const penLineStyle = logseq.state<PenStroke['lineStyle']>('solid')
  const penBackground = logseq.state<'white' | 'black' | null>(null)
  const penStrokes = logseq.state<PenStroke[]>([])
  const penHoverVersion = logseq.state(0)
  const penHover: Record<string, boolean> = {}
  const penUndoStack: PenAction[] = []
  const penRedoStack: PenAction[] = []
  let penEraseEntries: Array<{ index: number; stroke: PenStroke }> = []
  /* in-progress stroke lives outside reactive state; re-renders are
     count-throttled because pointer-move events fire at gesture rate and
     each flush re-serializes the canvas tree */
  let penCurrent: PenStroke | null = null
  let penMovesSinceFlush = 0
  const penFlush = (force: boolean): void => {
    if (!penCurrent) return
    penMovesSinceFlush += 1
    if (!force && penMovesSinceFlush < 6) return
    penMovesSinceFlush = 0
    penStrokes.value = [...penStrokes.value]
  }

  const maxTreeDepth = (node: MapNode, depth = 0): number => {
    let deepest = depth
    for (const child of node.children)
      deepest = Math.max(deepest, maxTreeDepth(child, depth + 1))
    return deepest
  }

  const resetTreeViewState = (): void => {
    branchPage.value = 0
    focusRootKey.value = null
    focusParentKeys = []
    focusPointers = []
    focusPointer = 0
    const data = tree.value
    originalTotalLevel = data ? maxTreeDepth(data) : 0
    totalLevel = originalTotalLevel
    currentLevel = totalLevel
  }

  const setTree = (next: MapNode | null): void => {
    tree.value = next
    resetTreeViewState()
  }

  const plainNode = (title: string, key: string, children: MapNode[] = []): MapNode => ({
    title,
    imageUrl: null,
    mathTex: null,
    mathDisplay: false,
    uuid: null,
    key,
    children,
  })

  const currentPageEntity = async (): Promise<Record<string, unknown> | null> => {
    let page = (await logseq.Editor.getCurrentPage()) as Record<string, unknown> | null
    const container = page?.page as { id?: number } | undefined
    if (page && container?.id != null)
      page = (await logseq.Editor.getPage(container.id)) as Record<string, unknown> | null
    return page
  }

  const pageDisplayName = (page: Record<string, unknown> | null): string =>
    String(page?.title ?? page?.originalName ?? page?.name ?? 'page')

  /* original trigger logic: invoked while a block is being edited the
     map roots at that block's subtree (block mode); otherwise the whole
     page renders. The control menu can force page, namespace or reference
     mode, matching the original's three view buttons. */
  async function refresh(): Promise<void> {
    loading.value = true
    loadFailed.value = false
    exportError.value = ''
    try {
      if (viewMode.value === 'auto') {
        const editing = (await logseq.Editor.getCurrentBlock()) as BlockNode | null
        if (editing?.uuid) {
          const subtree = (await logseq.Editor.getBlock(editing.uuid, { includeChildren: true })) as BlockNode | null
          setTree(subtree ? await toMapNode(subtree) : null)
          return
        }
      }

      const page = await currentPageEntity()
      const pageName = pageDisplayName(page)

      if (viewMode.value === 'namespace') {
        const rootName = pageName.split('/')[0]
        const allPages = await logseq.Editor.getAllPages()
        const children: MapNode[] = []
        const insert = (parts: string[], uuid: string): void => {
          let level = children
          let prefix = rootName
          for (const [index, part] of parts.entries()) {
            prefix = `${prefix}/${part}`
            let node = level.find((candidate) => candidate.title === part)
            if (!node) {
              node = plainNode(part, `ns-${prefix}`)
              level.push(node)
            }
            if (index === parts.length - 1) node.uuid = uuid
            level = node.children
          }
        }
        for (const item of allPages) {
          const title = item.title || item.name
          if (!title.startsWith(rootName + '/')) continue
          insert(title.substring(rootName.length + 1).split('/'), item.uuid)
        }
        setTree(plainNode(rootName, `ns-${rootName}`, children))
      } else if (viewMode.value === 'reference') {
        const identity = String(page?.uuid ?? page?.name ?? pageName)
        const references = (await logseq.Editor.getPageLinkedReferences(identity)) as Array<[Record<string, unknown>, unknown[]]> | null
        const children = (references ?? []).map(([refPage], index) =>
          ({ ...plainNode(String(refPage.title ?? refPage.originalName ?? refPage.name ?? 'reference'), `ref-${String(refPage.uuid ?? index)}`), uuid: refPage.uuid ? String(refPage.uuid) : null }))
        setTree(plainNode(pageName, `ref-root-${pageName}`, children))
      } else {
        const blocks = viewMode.value === 'page' && page?.name
          ? ((await logseq.Editor.getPageBlocksTree(String(page.name))) as BlockNode[])
          : ((await logseq.Editor.getCurrentPageBlocksTree()) as BlockNode[])
        const roots: MapNode[] = []
        for (const [index, block] of (blocks ?? []).entries()) {
          const mapped = await toMapNode(block, String(index))
          if (mapped) roots.push(mapped)
        }
        if (roots.length === 0) setTree(null)
        else if (roots.length === 1) setTree(roots[0])
        else setTree({ ...plainNode(pageName, 'virtual-root'), children: roots })
      }
    } catch {
      loadFailed.value = true
      setTree(null)
    } finally {
      loading.value = false
    }
  }

  const setViewMode = (mode: 'page' | 'namespace' | 'reference'): void => {
    viewMode.value = mode
    void refresh().then(() => fit())
  }

  const openMap = async (): Promise<void> => {
    /* Return the complete open operation to the chrome invocation. The
       SDK drain also preserves fire-and-forget host continuations (the
       ui_probe regression covers that), but an awaited handler makes the
       open ordering explicit and surfaces failures in that invocation. */
    const { viewport: size } = await logseq.App.getHostInfo()
    if (size && typeof size === 'object' && 'width' in size && 'height' in size &&
        typeof size.width === 'number' && typeof size.height === 'number' && size.width > 0 && size.height > 0) {
      fitWidth = size.width
      fitHeight = size.height
    }
    await refresh()
    fit()
  }

  const showMap = async (): Promise<void> => {
    await logseq.UI.setPopupVisible('main', true)
    await openMap()
  }

  /* the original mirrors the tournament icon horizontally
     (style="transform: scale(-1, 1)"); `flip` carries that intent
     through the portable chrome contract */
  await logseq.App.registerToolbarItem(
    { key: 'mark-map', label: 'Open mindmap mode', icon: 'tournament', flip: true },
    openMap
  )

  /* the original's primary entry is a keybinding (ctrl+m ctrl+m) —
     keyboard invocation never blurs the block editor, so block mode
     works reliably through it; toolbar clicks can race the blur */
  await logseq.App.registerShortcut(
    { key: 'mark-map-open', label: 'Open Markmap', binding: 'ctrl+alt+m' },
    showMap
  )

  await logseq.App.registerCommandPalette(
    { key: 'mark-map-palette', label: 'Markmap: open mindmap mode' },
    showMap
  )

  /* slash autocomplete entry — returns no editor mutation because the
     command opens a surface rather than editing the current block */
  await logseq.Commands.registerEditorCommand(
    { key: 'markmap', label: 'Markmap: open mindmap mode' },
    () => {
      void showMap()
      return []
    }
  )

  logseq.App.onGraphChanged(() => refresh())

  /* ---- keyboard interaction layer (original hotkeys-js bindings) ---- */

  const findNodeByKey = (root: MapNode, key: string): MapNode | null => {
    if (root.key === key) return root
    for (const child of root.children) {
      const found = findNodeByKey(child, key)
      if (found) return found
    }
    return null
  }

  const visibleRoot = (): MapNode | null => {
    const data = tree.value
    if (!data) return null
    const key = focusRootKey.value
    return key ? findNodeByKey(data, key) : data
  }

  const walkMap = (node: MapNode, visit: (node: MapNode) => void): void => {
    visit(node)
    for (const child of node.children) walkMap(child, visit)
  }

  const clearCollapsedWithin = (root: MapNode, target: Record<string, boolean>): void => {
    walkMap(root, (node) => {
      delete target[node.key]
    })
  }

  const showAllWithin = (root: MapNode): void => {
    const next = { ...collapsed.value }
    clearCollapsedWithin(root, next)
    collapsed.value = next
  }

  const zoomBy = (factor: number): void => {
    viewport.scale = Math.min(4, Math.max(0.2, viewport.scale * factor))
    viewVersion.value += 1
  }

  let fitWidth = 720
  let fitHeight = 480
  let treeBounds = { width: 400, height: 200 }
  const fitScale = (): number =>
    Math.min(
      2,
      Math.max(0.2, Math.min((fitWidth - 32) / treeBounds.width, (fitHeight - 32) / treeBounds.height))
    )

  const fit = (): void => {
    const scale = fitScale()
    viewport.scale = scale
    viewport.offsetX = Math.max(8, (fitWidth - treeBounds.width * scale) / 2)
    viewport.offsetY = Math.max(8, (fitHeight - treeBounds.height * scale) / 2)
    viewVersion.value += 1
  }

  /* shift+space aligns the fitted map to the left/top edge; shift+g to
     the right/bottom edge. The reference chooses horizontal or vertical
     alignment by the map aspect ratio. */
  const fitAligned = (edge: 'start' | 'end'): void => {
    const scale = fitScale()
    const wide = treeBounds.width >= treeBounds.height
    viewport.scale = scale
    if (wide) {
      viewport.offsetX = edge === 'start'
        ? 8
        : Math.max(8, fitWidth - treeBounds.width * scale - 8)
      viewport.offsetY = Math.max(8, (fitHeight - treeBounds.height * scale) / 2)
    } else {
      viewport.offsetX = Math.max(8, (fitWidth - treeBounds.width * scale) / 2)
      viewport.offsetY = edge === 'start'
        ? 8
        : Math.max(8, fitHeight - treeBounds.height * scale - 8)
    }
    viewVersion.value += 1
  }

  /* Numeric expansion exactly follows the reference's hideAll +
     expandLevel pair: every node at or beyond the level is folded, every
     node above it open. Level 0 folds the displayed root itself. Keys are
     node keys rather than uuids so anonymous nodes and the virtual page
     root behave like real markmap nodes. */
  const collapseToDepth = (depth: number): void => {
    const root = visibleRoot()
    if (!root) return
    const next = { ...collapsed.value }
    clearCollapsedWithin(root, next)
    const walk = (node: MapNode, d: number): void => {
      if (d >= depth && node.children.length > 0) next[node.key] = true
      for (const child of node.children) walk(child, d + 1)
    }
    walk(root, 0)
    collapsed.value = next
  }

  const expandToLevel = (level: number): void => {
    currentLevel = Math.max(0, level)
    collapseToDepth(currentLevel)
  }

  const expandOneStep = (): void => {
    const root = visibleRoot()
    if (!root) return
    const next = { ...collapsed.value }
    const walk = (node: MapNode): boolean => {
      if (next[node.key] === true && node.children.length > 0) {
        delete next[node.key]
        return true
      }
      for (const child of node.children) {
        if (walk(child)) return true
      }
      return false
    }
    if (walk(root)) collapsed.value = next
  }

  const collapseOneStep = (): void => {
    const root = visibleRoot()
    if (!root) return
    const next = { ...collapsed.value }
    const walk = (node: MapNode): boolean => {
      for (let index = node.children.length - 1; index >= 0; index--) {
        if (walk(node.children[index])) return true
      }
      if (node.children.length > 0 && next[node.key] !== true) {
        next[node.key] = true
        return true
      }
      return false
    }
    if (walk(root)) collapsed.value = next
  }

  /* The reference's focus mode re-roots the displayed markmap. `.` enters
     the first child of the currently displayed root; `b` pops back to the
     parent; n/p swap the displayed root among that parent's children.
     Entering, leaving and resetting invoke showAll on the newly displayed
     subtree; sibling movement deliberately does not. */
  const focusIn = (): void => {
    const root = visibleRoot()
    if (!root || root.children.length === 0) return
    focusParentKeys.push(root.key)
    focusPointers.push(focusPointer)
    focusPointer = 0
    const target = root.children[focusPointer]
    branchPage.value = 0
    focusRootKey.value = target.key
    showAllWithin(target)
    totalLevel = Math.max(0, totalLevel - 1)
    currentLevel = totalLevel
  }

  const focusOut = (): void => {
    if (focusParentKeys.length === 0 || !tree.value) return
    const parentKey = focusParentKeys.pop() as string
    focusPointer = focusPointers.pop() ?? 0
    const parent = findNodeByKey(tree.value, parentKey)
    if (!parent) return
    branchPage.value = 0
    focusRootKey.value = parent.key
    showAllWithin(parent)
    totalLevel += 1
    currentLevel = totalLevel
  }

  const focusSibling = (delta: number): void => {
    const data = tree.value
    const parentKey = focusParentKeys[focusParentKeys.length - 1]
    if (!data || !parentKey) return
    const parent = findNodeByKey(data, parentKey)
    const target = parent?.children[focusPointer + delta]
    if (!parent || !target) return
    focusPointer += delta
    branchPage.value = 0
    focusRootKey.value = target.key
  }

  const focusReset = (): void => {
    const data = tree.value
    if (!data) return
    branchPage.value = 0
    focusRootKey.value = null
    focusParentKeys = []
    focusPointers = []
    focusPointer = 0
    showAllWithin(data)
    totalLevel = originalTotalLevel
    currentLevel = totalLevel
  }

  /* pen stroke geometry in the stroke's local frame. Shape modes use the
     first and last pointer positions, while stylus/draw keep every point. */
  const strokePolyline = (stroke: PenStroke): Array<[number, number]> => {
    const pts = stroke.points
    if (pts.length < 2) return []
    const [x0, y0] = pts[0]
    const [x1, y1] = pts[pts.length - 1]
    const rel = (x: number, y: number): [number, number] => [x - x0, y - y0]
    if (stroke.mode === 'draw' || stroke.mode === 'stylus') return pts.map(([x, y]) => rel(x, y))
    const [ex, ey] = rel(x1, y1)
    if (stroke.mode === 'line' || stroke.mode === 'arrow') return [[0, 0], [ex, ey]]
    if (stroke.mode === 'rectangle') return [[0, 0], [ex, 0], [ex, ey], [0, ey], [0, 0]]
    const commands: Array<[number, number]> = []
    const cx = ex / 2, cy = ey / 2
    const rx = Math.abs(ex) / 2, ry = Math.abs(ey) / 2
    const steps = 32
    for (let i = 0; i <= steps; i++) {
      const angle = (i / steps) * Math.PI * 2
      commands.push([cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)])
    }
    return commands
  }

  type StrokeCommand = UiPathCommand
  /* geometric dashing: the paint vocabulary intentionally has no dash
     property, so dash patterns are decomposed into typed path segments */
  const polylineCommands = (points: Array<[number, number]>, style: PenStroke['lineStyle']): StrokeCommand[] => {
    if (points.length < 2) return []
    if (style === 'solid') {
      const commands: StrokeCommand[] = [{ type: 'move', x: points[0][0], y: points[0][1] }]
      for (let i = 1; i < points.length; i++) commands.push({ type: 'line', x: points[i][0], y: points[i][1] })
      return commands
    }
    const drawLength = style === 'dashed' ? 4 : 1
    const gapLength = style === 'dashed' ? 4 : 7
    const commands: StrokeCommand[] = []
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1]
      const [bx, by] = points[i]
      const length = Math.hypot(bx - ax, by - ay)
      if (length < 0.001) continue
      let distance = 0
      let drawing = true
      while (distance < length) {
        const step = Math.min(length - distance, drawing ? drawLength : gapLength)
        const startT = distance / length
        const endT = (distance + step) / length
        if (drawing) {
          commands.push({
            type: 'move',
            x: ax + (bx - ax) * startT,
            y: ay + (by - ay) * startT,
          })
          commands.push({
            type: 'line',
            x: ax + (bx - ax) * endT,
            y: ay + (by - ay) * endT,
          })
        }
        distance += step
        drawing = !drawing
      }
    }
    return commands
  }

  /* pen stroke → typed path commands, in the stroke's local frame */
  const strokeCommands = (stroke: PenStroke): StrokeCommand[] => {
    const pts = stroke.points
    if (pts.length < 2 || stroke.mode === 'eraser') return []
    const points = strokePolyline(stroke)
    const commands = polylineCommands(points, stroke.lineStyle)
    if (stroke.mode === 'arrow' && points.length >= 2) {
      const [ex, ey] = points[points.length - 1]
      const len = Math.hypot(ex, ey) || 1
      const ux = ex / len, uy = ey / len
      const head = Math.min(14, len / 2) + stroke.width
      for (const sign of [1, -1]) {
        const angle = (30 * Math.PI) / 180 * sign
        const hx = ux * Math.cos(angle) - uy * Math.sin(angle)
        const hy = ux * Math.sin(angle) + uy * Math.cos(angle)
        commands.push({ type: 'move', x: ex, y: ey })
        commands.push({ type: 'line', x: ex - hx * head, y: ey - hy * head })
      }
    }
    return commands
  }

  const segmentsIntersect = (
    ax: number, ay: number, bx: number, by: number,
    cx: number, cy: number, dx: number, dy: number,
  ): boolean => {
    const orient = (px: number, py: number, qx: number, qy: number, rx: number, ry: number) =>
      (qx - px) * (ry - py) - (qy - py) * (rx - px)
    const o1 = orient(ax, ay, bx, by, cx, cy)
    const o2 = orient(ax, ay, bx, by, dx, dy)
    const o3 = orient(cx, cy, dx, dy, ax, ay)
    const o4 = orient(cx, cy, dx, dy, bx, by)
    return o1 * o2 < 0 && o3 * o4 < 0
  }

  /* drauu eraseLine removes whole elements hit by the eraser segment.
     Shape strokes are tested through the same polyline approximation used
     to draw them. */
  const strokeHitBySegment = (stroke: PenStroke, ax: number, ay: number, bx: number, by: number): boolean => {
    if (stroke.points.length < 2) return false
    const [ox, oy] = stroke.points[0]
    const points = strokePolyline(stroke)
    for (let i = 1; i < points.length; i++) {
      const sx = ox + points[i - 1][0]
      const sy = oy + points[i - 1][1]
      const ex = ox + points[i][0]
      const ey = oy + points[i][1]
      if (segmentsIntersect(ax, ay, bx, by, sx, sy, ex, ey)) return true
    }
    return false
  }

  const undoPen = (): void => {
    const action = penUndoStack.pop()
    if (!action) return
    if (action.kind === 'add') {
      const strokes = [...penStrokes.value]
      const index = strokes.lastIndexOf(action.stroke)
      if (index >= 0) {
        strokes.splice(index, 1)
        penStrokes.value = strokes
      }
    } else {
      const strokes = [...penStrokes.value]
      for (const entry of [...action.entries].sort((a, b) => a.index - b.index)) {
        strokes.splice(Math.min(entry.index, strokes.length), 0, entry.stroke)
      }
      penStrokes.value = strokes
    }
    penRedoStack.push(action)
  }

  const redoPen = (): void => {
    const action = penRedoStack.pop()
    if (!action) return
    if (action.kind === 'add') {
      penStrokes.value = [...penStrokes.value, action.stroke]
    } else {
      const strokes = [...penStrokes.value]
      for (const entry of action.entries) {
        const index = strokes.indexOf(entry.stroke)
        if (index >= 0) strokes.splice(index, 1)
      }
      penStrokes.value = strokes
    }
    penUndoStack.push(action)
  }

  const clearPen = (): void => {
    penStrokes.value = []
    penUndoStack.length = 0
    penRedoStack.length = 0
    penEraseEntries = []
  }

  const penPointer = (args: unknown): void => {
    if (!penActive.value) return
    const event = args as { type?: string; x?: number; y?: number } | null
    if (!event || typeof event.x !== 'number' || typeof event.y !== 'number') return
    if (event.type === 'down') {
      penCurrent = {
        mode: penMode.value,
        color: PEN_COLORS[penColorIdx.value % PEN_COLORS.length],
        width: penSize.value,
        lineStyle: penLineStyle.value,
        points: [[event.x, event.y]],
      }
      penEraseEntries = []
      penRedoStack.length = 0
    } else if (event.type === 'move' && penCurrent) {
      if (penCurrent.mode === 'eraser') {
        const [px, py] = penCurrent.points[penCurrent.points.length - 1]
        const strokes = [...penStrokes.value]
        let erased = false
        for (let index = strokes.length - 1; index >= 0; index--) {
          const stroke = strokes[index]
          if (strokeHitBySegment(stroke, px, py, event.x, event.y)) {
            penEraseEntries.push({ index, stroke })
            strokes.splice(index, 1)
            erased = true
          }
        }
        if (erased) penStrokes.value = strokes
        penCurrent.points.push([event.x, event.y])
      } else {
        penCurrent.points.push([event.x, event.y])
        penFlush(false)
      }
    } else if ((event.type === 'up' || event.type === 'cancel') && penCurrent) {
      if (penCurrent.mode === 'eraser') {
        if (penEraseEntries.length > 0) {
          penUndoStack.push({ kind: 'erase', entries: penEraseEntries })
          penEraseEntries = []
        }
      } else {
        penCurrent.points.push([event.x, event.y])
        penStrokes.value = [...penStrokes.value, penCurrent]
        penUndoStack.push({ kind: 'add', stroke: penCurrent })
      }
      penCurrent = null
    }
  }

  void logseq.UI.onKey((event) => {
    const key = event.key
    const mod = event.ctrl || event.meta
    /* pen overlay combos first — they carry modifiers */
    if (mod && key === 'p') {
      penActive.value = !penActive.value
      return
    }
    if (penActive.value && mod && !event.alt && key >= '1' && key <= '8' && key.length === 1) {
      penColorIdx.value = Number(key) - 1
      return
    }
    if (penActive.value && mod && key === 'z') {
      if (event.shift) redoPen()
      else undoPen()
      return
    }
    if (penActive.value && mod && event.alt && key >= '1' && key <= '3') {
      penLineStyle.value = key === '1' ? 'solid' : key === '2' ? 'dashed' : 'dotted'
      return
    }
    if (penActive.value && mod && !event.alt && key === '9') {
      penBackground.value = penBackground.value === 'white' ? null : 'white'
      return
    }
    if (penActive.value && mod && !event.alt && key === '0') {
      penBackground.value = penBackground.value === 'black' ? null : 'black'
      return
    }

    const helpKey = key === '?' || (event.shift && key === '/')
    if (mod && key === 'b') {
      void resetTheme()
      return
    }
    if (mod && (key === '[' || event.code === 'BracketLeft')) {
      void logseq.App.navigateBack()
      return
    }
    if (mod && (key === ']' || event.code === 'BracketRight')) {
      void logseq.App.navigateForward()
      return
    }
    if (penActive.value && event.alt && !mod && (key === '=' || key === '+')) {
      penSize.value = Math.min(10, penSize.value + 0.5)
      return
    }
    if (penActive.value && event.alt && !mod && key === '-') {
      penSize.value = Math.max(1, penSize.value - 0.5)
      return
    }
    if (mod || event.alt) return

    /* The reference gates only its broad hotkeys handler while help is
       visible. The separately registered focus-in/reset handlers still
       fire there, as do the separately registered history keys above. */
    if (
      helpVisible.value && !helpKey &&
      key !== 'q' && key !== 'Escape' && key !== '.' && key !== ','
    ) return

    if (penActive.value) {
      /* Reference pen keys: f is line; bare l remains the markmap
         level-down key even in pen mode. */
      const modes: Record<string, PenStroke['mode']> = {
        s: 'stylus', d: 'draw', f: 'line', t: 'ellipse', r: 'rectangle', a: 'arrow', e: 'eraser',
      }
      if (key === 'c') {
        clearPen()
        return
      }
      if (modes[key]) {
        penMode.value = modes[key]
        return
      }
    }

    if (helpKey) {
      helpVisible.value = !helpVisible.value
    } else if (key === 'q') {
      void logseq.UI.setPopupVisible('main', false)
    } else if (key === 'Escape') {
      /* Escape is also the host popover dismissal stroke; delivery is
         asynchronous, so the host performs the close itself. */
    } else if (key === '`') {
      randomTheme()
    } else if (key === '-') {
      zoomBy(0.8)
    } else if (key === '=') {
      zoomBy(1.25)
    } else if (key === ' ') {
      if (event.shift) fitAligned('start')
      else fit()
    } else if (key === 'G' && event.shift) {
      fitAligned('end')
    } else if (key === '0') {
      currentLevel = 0
      collapseToDepth(0)
    } else if (key >= '1' && key <= '5' && key.length === 1) {
      expandToLevel(Number(key))
    } else if (key === '9') {
      const root = visibleRoot()
      if (root) showAllWithin(root)
      currentLevel = totalLevel
    } else if (key === 'h' && !event.shift) {
      if (currentLevel > 0) currentLevel -= 1
      collapseToDepth(currentLevel)
    } else if (key === 'l' && !event.shift) {
      if (currentLevel < totalLevel) currentLevel += 1
      collapseToDepth(currentLevel)
    } else if (key === 'j' && !event.shift) {
      expandOneStep()
    } else if (key === 'k' && !event.shift) {
      collapseOneStep()
    } else if (key === 'p') {
      focusSibling(-1)
    } else if (key === 'n') {
      focusSibling(1)
    } else if (key === 'b') {
      focusOut()
    } else if (key === '.') {
      focusIn()
    } else if (key === ',') {
      focusReset()
    } else if (key === 'ArrowLeft' || (key === 'H' && event.shift)) {
      viewport.offsetX += 100; viewVersion.value += 1
    } else if (key === 'ArrowRight' || (key === 'L' && event.shift)) {
      viewport.offsetX -= 100; viewVersion.value += 1
    } else if (key === 'ArrowUp' || (key === 'K' && event.shift)) {
      viewport.offsetY += 100; viewVersion.value += 1
    } else if (key === 'ArrowDown' || (key === 'J' && event.shift)) {
      viewport.offsetY -= 100; viewVersion.value += 1
    }
  })

  async function exportMap(format: 'png' | 'svg'): Promise<void> {
    // The host accepts 120 UTF-8 bytes, including the four-byte extension.
    let remaining = 116
    let name = ''
    for (const char of (tree.value?.title ?? '').trim().replace(/[\\/]/g, '-')) {
      const code = char.codePointAt(0)!
      remaining -= code <= 0x7f ? 1 : code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4
      if (remaining < 0) break
      name += char
    }
    exportError.value = ''
    try {
      const filename = (name || 'markmap') + '.' + format
      if (format === 'png') await logseq.UI.exportSurfacePng('main', filename)
      else await logseq.UI.exportSurfaceSvg('main', filename)
    } catch {
      exportError.value = `Could not export ${format.toUpperCase()}. Try again from Map controls.`
    }
  }

  await logseq.UI.popup({ key: 'main', title: 'Markmap', width: 1, height: 1, chrome: 'frameless' }, () => {
    const data = tree.value
    if (!data) {
      return ui.column({ gap: 12, padding: 20, heightViewport: 1, main: 'center', cross: 'center' }, [
        ui.text({ content: loading.value ? 'Loading map…' : loadFailed.value ? 'Could not read this page.' : 'No blocks on this page yet.', size: 16, weight: 600 }),
        ui.row({ gap: 8, flexWrap: true }, [
          ...(!loading.value ? [ui.button({ label: loadFailed.value ? 'Retry' : 'Refresh', variant: 'primary', onPress: openMap })] : []),
          ui.button({ label: 'Close', variant: 'outline', onPress: () => logseq.UI.setPopupVisible('main', false) }),
        ]),
      ])
    }
    void viewVersion.value /* reactive dependency: plugin-driven viewport */
    const theme = THEMES.find((entry) => entry.key === themeKey.value) ?? THEMES[0]

    const collapsedNow = collapsed.value
    /* focus re-roots the rendered tree; collapse state still belongs to
       node keys in the original full tree, so sibling movement preserves
       whatever fold state the focused node already had. */
    const root = focusRootKey.value ? findNodeByKey(data, focusRootKey.value) ?? data : data
    // Page the expanded outline in document order. Retain the path to each
    // visible branch so its parent is clear even when it spans several pages.
    const childCounts = new Map<string, number>()
    const order = new Map<MapNode, number>()
    const indexNode = (node: MapNode): void => {
      order.set(node, order.size)
      childCounts.set(node.key, node.children.length)
      if (!collapsedNow[node.key]) node.children.forEach(indexNode)
    }
    indexNode(root)
    const perPage = 16
    const lastPage = Math.max(0, Math.ceil((order.size - 1) / perPage) - 1)
    const page = Math.min(lastPage, branchPage.value)
    const start = page * perPage + 1
    const prune = (node: MapNode): MapNode => ({
      ...node,
      children: collapsedNow[node.key] ? [] : node.children.flatMap(child => {
        const index = order.get(child)!
        if (index >= start + perPage) return []
        const branch = prune(child)
        return index >= start || branch.children.length ? [branch] : []
      }),
    })
    void measureVersion.value /* reactive dependency: real sizes arrive async */
    const sized = sizeTree(prune(root), 0, 0, measurements)
    const { nodes, width: layoutWidth, height } = layout(sized)
    treeBounds = { width: Math.max(80, layoutWidth), height: Math.max(60, height) }
    const parentOf = new Map<SizedNode, PlacedNode>()
    for (const placed of nodes) {
      for (const child of placed.node.children) parentOf.set(child, placed)
    }

    /* center the tree vertically in the canvas: positions shift by the
       minimum edge so nothing renders at negative coordinates */
    let minCenter = Infinity
    for (const placed of nodes) minCenter = Math.min(minCenter, placed.cy - placed.node.height / 2)
    const yOffset = -minCenter + 8
    const xOffset = 8
    void height

    const children = []
    for (const placed of nodes) {
      const color = BRANCH_COLORS[placed.node.branch % BRANCH_COLORS.length]
      const rectX = placed.cx + xOffset
      const rectY = placed.cy + yOffset - placed.node.height / 2
      const rectWidth = placed.rectWidth
      const nodeLineWidth = lineWidth(placed.node.depth)
      const underlineY = rectY + placed.node.height + nodeLineWidth / 2

      /* markmap-view edge endpoints: from the parent's padded right edge
         at its underline center to the child's padded left edge at the
         child's underline center. The stroke width is the target node's
         depth-dependent markmap line width, not a constant. */
      const parent = parentOf.get(placed.node)
      if (parent) {
        const parentRectX = parent.cx + xOffset
        const parentRectY = parent.cy + yOffset - parent.node.height / 2
        const parentLineWidth = lineWidth(parent.node.depth)
        const sx = parentRectX + parent.rectWidth
        const sy = parentRectY + parent.node.height + parentLineWidth / 2
        const tx = rectX
        const ty = underlineY
        const commands = connector(sx, sy, tx, ty)
        if (commands.length > 0) {
          children.push(
            ui.path({
              key: `edge-${placed.node.key}`,
              x: sx,
              y: sy,
              commands,
              stroke: color,
              strokeWidth: nodeLineWidth,
            })
          )
        }
      }

      /* markmap-view underline: x1=-1, x2=rect.width+2, y=rect.height +
         lineWidth/2 in node-local coordinates. */
      children.push(
        ui.path({
          key: `underline-${placed.node.key}`,
          x: rectX - 1,
          y: underlineY,
          commands: [
            { type: 'move', x: 0, y: 0 },
            { type: 'line', x: rectWidth + 3, y: 0 },
          ],
          stroke: color,
          strokeWidth: nodeLineWidth,
        })
      )

      /* The original foreignObject content starts paddingX inside the
         padded rect. The portable node is a host ghost button whose own
         content padding is 16px horizontal and 8px vertical, so position
         its outer frame compensation-wise to land the content at the same
         markmap content point. */
      children.push(
        ui.positioned({
          key: `node-${placed.node.key}`,
          x: rectX + PADDING_X - NATIVE_BUTTON_PADDING_X / viewport.scale,
          y: rectY - NATIVE_BUTTON_PADDING_Y / viewport.scale,
          measure: true,
          child: ui.button({
            label: placed.node.title,
            variant: 'ghost',
            children: [ui.column({
              gap: 4,
              padding: 0,
              children: [
                ui.text({
                  content: placed.node.title,
                  color: theme.fg,
                  size: 16,
                  weight: 300,
                  lineHeight: 20,
                }),
                ...(placed.node.imageUrl
                  ? [ui.image({
                      url: placed.node.imageUrl,
                      alt: placed.node.title,
                      maxWidth: 100,
                      maxHeight: 100,
                      minWidth: 50,
                      minHeight: 50,
                    })]
                  : []),
                ...(placed.node.mathTex
                  ? [ui.math({ tex: placed.node.mathTex, display: placed.node.mathDisplay, color: theme.fg, fontSize: 16 })]
                  : []),
              ],
            })],
            onPress: () => {
              if (placed.node.uuid)
                void logseq.App.navigate({ kind: 'block', uuid: placed.node.uuid })
            },
          }),
        })
      )

      /* markmap-view collapse dot: r=6, stroke-width 1.5, center exactly
         at (rect.width, rect.height + lineWidth/2). Paint the vector circle
         directly so button chrome cannot inflate or offset the visible dot;
         keep a transparent host button underneath for the toggle gesture. */
      const childCount = childCounts.get(placed.node.key) || 0
      if (childCount > 0) {
        const nodeKey = placed.node.key
        const isCollapsed = collapsedNow[nodeKey] === true
        const centerX = rectX + rectWidth
        const centerY = underlineY
        children.push(
          ui.positioned({
            key: `toggle-hit-${nodeKey}`,
            x: centerX - 18,
            y: centerY - 18,
            child: ui.button({
              label: 'Toggle collapse',
              variant: 'ghost',
              children: [ui.spacer(12)],
              onPress: () => {
                collapsed.value = { ...collapsed.value, [nodeKey]: !isCollapsed }
              },
            }),
          })
        )
        children.push(
          ui.positioned({
            key: `toggle-${nodeKey}`,
            x: centerX - 6,
            y: centerY - 6,
            child: ui.circle({
              diameter: 12,
              fill: isCollapsed ? color : '#ffffff',
              stroke: color,
              strokeWidth: 1.5,
            }),
          })
        )
      }
      void color
    }

    /* pen strokes paint above the map, in world space — plus the
       in-progress stroke so drawing feels live */
    const strokesNow = penStrokes.value
    const allStrokes = penCurrent ? [...strokesNow, penCurrent] : strokesNow
    for (let index = 0; index < allStrokes.length; index++) {
      const stroke = allStrokes[index]
      const commands = strokeCommands(stroke)
      if (commands.length === 0 || stroke.points.length === 0) continue
      children.push(
        ui.path({
          key: `pen-${index}-${stroke.points.length}`,
          x: stroke.points[0][0],
          y: stroke.points[0][1],
          commands,
          stroke: stroke.color,
          strokeWidth: stroke.width,
        })
      )
    }

    const controlButton = (
      label: string,
      content: string,
      onPress: () => void,
      color = theme.fg,
      size = 14,
    ) => ui.button({
      label,
      variant: 'ghost',
      children: [ui.text({ content, color, size })],
      onPress,
    })

    /* vertical bottom-right zoom controls in the reference order:
       plus, minus, fit. */
    const zoomControls = ui.column({ gap: 2, padding: 8 }, [
      controlButton('Zoom in', '+', () => zoomBy(1.25), theme.fg, 18),
      controlButton('Zoom out', '\u2212', () => zoomBy(1 / 1.25), theme.fg, 18),
      controlButton('Fit map', '\u2922', () => fit(), theme.fg, 16),
    ])

    /* circular 16px theme swatches, refresh on top and reset beneath,
       hidden until the strip is hovered. */
    const themeStrip = ui.hoverable({
      opacity: themeHovered.value ? 1 : 0,
      child: ui.column({ gap: 8, padding: 8 }, [
        controlButton('Random theme', '\u27f3', () => randomTheme(), theme.fg, 14),
        ...THEMES.map((entry) =>
          ui.button({
            label: entry.key.replace('-', ' '),
            variant: 'ghost',
            children: [ui.circle({ diameter: 16, fill: entry.dot, stroke: entry.fg, strokeWidth: 0.5 })],
            onPress: () => pickTheme(entry.key),
          })
        ),
        controlButton('Use Logseq theme', '\u2297', () => void resetTheme(), theme.fg, 14),
      ]),
      onHover: (args) => {
        const event = args as { hovered?: boolean }
        themeHovered.value = event.hovered === true
      },
    })

    const menuAction = (run: () => void) => () => {
      controlMenuOpen.value = false
      run()
    }
    const shortcutChip = (shortcut: string) =>
      ui.row({
        gap: 0,
        padding: 2,
        background: theme.dot,
        borderColor: theme.dot,
        borderWidth: 1,
        cornerRadius: 4,
      }, [ui.text({ content: shortcut, color: theme.fg, size: 10, weight: 700, lineHeight: 12 })])
    const menuButton = (label: string, run: () => void, shortcut?: string) =>
      ui.button({
        label,
        variant: 'ghost',
        children: [ui.row({ gap: 8, padding: 0, cross: 'center' }, [
          ui.text({ content: label, color: theme.fg, size: 13, lineHeight: 18 }),
          ...(shortcut ? [shortcutChip(shortcut)] : []),
        ])],
        onPress: menuAction(run),
      })
    /* Reference panel: opaque surface, compact rows, full navigation/view
       inventory. PNG and SVG export go through the portable host
       surface-export capabilities. Opening the host settings dialog still
       has no portable operation; that omission is intentional rather than a
       dead menu button. The original's "Free" badge is upstream marketing
       chrome and is deliberately not ported. */
    const controlMenu = ui.column({
      gap: 1,
      padding: 8,
      background: theme.bg,
      borderColor: theme.dot,
      borderWidth: 1,
      cornerRadius: 10,
      shadow: true,
    }, [
      ui.text({ content: 'Map controls', color: theme.fg, size: 16, weight: 600, lineHeight: 22 }),
      ui.divider(),
      menuButton('Prev Page', () => void logseq.App.navigateBack(), 'mod+['),
      menuButton('Next Page', () => void logseq.App.navigateForward(), 'mod+]'),
      ui.divider(),
      menuButton('Page View', () => setViewMode('page'), '!'),
      menuButton('Namespace View', () => setViewMode('namespace'), '@'),
      menuButton('Reference View', () => setViewMode('reference'), '#'),
      ui.divider(),
      menuButton('Pen', () => { penActive.value = !penActive.value }, 'mod+p'),
      ui.divider(),
      menuButton('Save as PNG', () => void exportMap('png')),
      menuButton('Save as SVG', () => void exportMap('svg')),
      ui.divider(),
      menuButton('Help', () => { helpVisible.value = !helpVisible.value }, '?'),
      ui.divider(),
      menuButton('Quit', () => void logseq.UI.setPopupVisible('main', false), 'q'),
    ])
    const controlDock = ui.column({ gap: 4, padding: 8 }, [
      ...(controlMenuOpen.value ? [controlMenu] : []),
      controlButton('Map controls', '\u2630', () => {
        controlMenuOpen.value = !controlMenuOpen.value
      }, theme.fg, 16),
    ])

    void penHoverVersion.value /* reactive dependency: per-control hover chrome */
    const penGlyph = (content: string, size = 18) =>
      ui.text({ content, color: theme.fg, size, lineHeight: size + 2 })
    const penControl = (
      id: string,
      child: UiTree,
      onPress: () => void,
      active = false,
      enabled = true,
    ) => {
      const hovered = penHover[id] === true
      const background = active ? '#6b728080' : hovered ? '#9ca3af80' : null
      return ui.hoverable({
        opacity: enabled ? 1 : 0.35,
        child: ui.button({
          label: id.replace(/-/g, ' '),
          variant: 'ghost',
          children: [ui.row({
            width: 32,
            height: 32,
            padding: 0,
            cross: 'center',
            cornerRadius: 4,
            ...(background ? { background } : {}),
          }, [child])],
          onPress,
        }),
        onHover: (args) => {
          const event = args as { hovered?: boolean }
          const next = event.hovered === true
          if (penHover[id] !== next) {
            penHover[id] = next
            penHoverVersion.value += 1
          }
        },
      })
    }
    const penToolButton = (label: string, mode: PenStroke['mode'], size = 18) =>
      penControl(`tool-${mode}`, penGlyph(label, size), () => {
        penMode.value = mode
      }, penMode.value === mode)
    const penSeparator = () => ui.text({ content: '/', color: theme.fg, size: 13 })
    const togglePenBackground = (target: 'white' | 'black'): void => {
      penBackground.value = penBackground.value === target ? null : target
    }

    /* Reference toolbar: a full-width translucent bottom bar whose inner
       controls are centered, wrap, use 24px horizontal padding / 8px
       vertical padding, and sit 2px apart. Active and hovered pen buttons
       use the reference's translucent gray rounded affordance. */
    const penToolbar = ui.row({
      padding: 0,
      cross: 'center',
      background: '#11182733',
    }, [
      ui.row({
        gap: 2,
        padding: 8,
        flexWrap: true,
        main: 'center',
        cross: 'center',
      }, [
        penControl('undo', penGlyph('\u21a9'), undoPen, false, penUndoStack.length > 0),
        penControl('redo', penGlyph('\u21aa'), redoPen, false, penRedoStack.length > 0),
        penControl('clear', penGlyph('\u{1f5d1}'), clearPen),
        penSeparator(),
        penToolButton('\u2197', 'arrow'),
        penToolButton('\u270d', 'stylus'),
        penToolButton('\u270f', 'draw'),
        penToolButton('\u2044', 'line', 22),
        penToolButton('\u20de', 'rectangle', 20),
        penToolButton('\u20dd', 'ellipse', 20),
        penToolButton('\u{1f9f9}', 'eraser'),
        penSeparator(),
        ...PEN_COLORS.map((color, index) =>
          penControl(`color-${index}`, ui.circle({
            diameter: 14,
            fill: color,
            stroke: color,
            strokeWidth: 1,
          }), () => {
            penColorIdx.value = index
          }, index === penColorIdx.value)
        ),
        penSeparator(),
        penControl('bg-white', ui.row({
          width: 14,
          height: 14,
          padding: 0,
          background: '#ffffff',
          borderColor: '#9ca3af',
          borderWidth: 1,
        }, []), () => togglePenBackground('white'), penBackground.value === 'white'),
        penControl('bg-black', ui.row({
          width: 14,
          height: 14,
          padding: 0,
          background: '#111111',
          borderColor: '#9ca3af',
          borderWidth: 1,
        }, []), () => togglePenBackground('black'), penBackground.value === 'black'),
        penSeparator(),
        ui.slider({
          value: (penSize.value - 1) / 9,
          label: 'Size',
          onChange: (args) => {
            const event = args as { value?: number }
            if (typeof event.value === 'number') penSize.value = Math.max(1, Math.min(10, Math.round((1 + event.value * 9) * 2) / 2))
          },
        }),
        penSeparator(),
        penControl('line-solid', penGlyph('\u2014', 16), () => {
          penLineStyle.value = 'solid'
        }, penLineStyle.value === 'solid'),
        penControl('line-dashed', penGlyph('\u2505', 16), () => {
          penLineStyle.value = 'dashed'
        }, penLineStyle.value === 'dashed'),
        penControl('line-dotted', penGlyph('\u22ef', 16), () => {
          penLineStyle.value = 'dotted'
        }, penLineStyle.value === 'dotted'),
        penSeparator(),
        penControl('close', penGlyph('\u274c', 14), () => {
          penActive.value = false
        }),
      ]),
    ])

    const canvasProps: Record<string, unknown> = {
      children,
      background: penBackground.value === 'white' ? '#e5e7eb' : penBackground.value === 'black' ? '#374151' : theme.bg,
      offsetX: viewport.offsetX,
      offsetY: viewport.offsetY,
      scale: viewport.scale,
      onPointer: penPointer,
      onWheel: (args: unknown) => {
        const wheel = args as { x?: number; y?: number; deltaY?: number } | null
        if (!wheel || typeof wheel.deltaY !== 'number') return
        const oldScale = viewport.scale
        const nextScale = Math.min(4, Math.max(0.2, oldScale * Math.exp(wheel.deltaY * 0.0015)))
        if (Math.abs(nextScale - oldScale) < 0.0001) return
        const wx = typeof wheel.x === 'number' ? wheel.x : 0
        const wy = typeof wheel.y === 'number' ? wheel.y : 0
        /* keep the pointer's canvas-world point fixed on screen */
        const sx = viewport.offsetX + wx * oldScale
        const sy = viewport.offsetY + wy * oldScale
        viewport.scale = nextScale
        viewport.offsetX = sx - wx * nextScale
        viewport.offsetY = sy - wy * nextScale
        viewVersion.value += 1
      },
      onMeasure: (args: unknown) => {
        const batch = args as { measurements?: Record<string, { width: number; height: number }> } | null
        if (!batch || typeof batch !== 'object' || !batch.measurements) return
        let changed = false
        for (const key of Object.keys(batch.measurements)) {
          /* measurement keys are the positioned child keys — node-*
             entries feed the layout; toggle/pen elements are ignored
             by the key prefix filter in measureNode lookups */
          const value = batch.measurements[key]
          if (!value || typeof value.width !== 'number') continue
          const layoutKey = key.startsWith('node-') ? key.slice(5) : key
          const existing = measurements[layoutKey]
          /* measured frames are in screen pixels at the current canvas
             zoom, while the layout is authored in unzoomed markmap world
             units. Native button padding itself is private chrome and does
             not zoom, so subtract it before dividing by the scale. */
          const width = Math.max(1, (value.width - NATIVE_BUTTON_PADDING_X * 2) / viewport.scale)
          const height = Math.max(1, (value.height - NATIVE_BUTTON_PADDING_Y * 2) / viewport.scale)
          if (!existing || Math.abs(existing.width - width) > 0.5 || Math.abs(existing.height - height) > 0.5) {
            measurements[layoutKey] = { width, height }
            changed = true
          }
        }
        if (changed) measureVersion.value += 1
      },
      onViewport: (args: unknown) => {
            const next = args as { offsetX?: number; offsetY?: number; scale?: number } | null
            if (next && typeof next.offsetX === 'number') {
              viewport.offsetX = next.offsetX
              viewport.offsetY = next.offsetY ?? viewport.offsetY
              viewport.scale = next.scale ?? viewport.scale
            }
          },
    }
    /* pen mode disables host drag-pan so strokes don't fight the pan
       gesture, and switches the canvas to the host-owned pencil cursor. */
    canvasProps.panEnabled = !penActive.value
    if (penActive.value) canvasProps.cursor = 'pencil'

    /* The portable surface vocabulary has no modal scrim layer. While
       help is toggled the popup content becomes the keybinding panel —
       same visibility and keyboard ownership semantics as the reference
       modal, without floating above the canvas. */
    const helpSurface = ui.scroll(
      ui.column({ gap: 6, padding: 12, background: theme.bg }, [
        ui.row({ gap: 8 }, [
          ui.text({ content: 'Key bindings', color: theme.fg, size: 18 }),
          ui.button({
            label: 'Close help',
            variant: 'ghost',
            children: [ui.text({ content: '×', color: theme.fg, size: 16 })],
            onPress: () => {
              helpVisible.value = false
            },
          }),
        ]),
        ui.text({
          content: 'Press ? to return to your map.',
          color: theme.fg,
          size: 12,
        }),
        ...HELP_SHORTCUTS.map(([shortcut, description]) =>
          ui.row({ gap: 12 }, [
            ui.text({ content: shortcut, color: theme.fg, size: 12 }),
            ui.text({ content: description, color: theme.fg, size: 12 }),
          ])
        ),
      ])
    )

    if (helpVisible.value) return helpSurface

    return ui.overlay([
      ui.scroll(ui.canvas(canvasProps as Parameters<typeof ui.canvas>[0])),
      ui.align({ alignment: 'bottom-trailing', child: zoomControls }),
      ui.align({ alignment: 'leading', child: themeStrip }),
      ui.align({ alignment: 'bottom-leading', child: controlDock }),
      ...(lastPage > 0 && !exportError.value ? [ui.align({ alignment: 'top', child: ui.row({
        gap: 8, padding: 8, cross: 'center', background: theme.bg, cornerRadius: 8, flexWrap: true,
      }, [
        ...(page > 0 ? [ui.button({ label: 'Previous branches', variant: 'outline',
          onPress: () => { branchPage.value = page - 1 },
        })] : []),
        ui.text({ content: `${page + 1} / ${lastPage + 1}`, color: theme.fg, size: 13 }),
        ...(page < lastPage ? [ui.button({ label: 'Next branches', variant: 'outline',
          onPress: () => { branchPage.value = page + 1 },
        })] : []),
      ]) })] : []),
      ...(exportError.value ? [ui.align({ alignment: 'top', child: ui.row({
        gap: 8, padding: 12, background: theme.bg, cornerRadius: 8, shadow: true, flexWrap: true,
      }, [
        ui.text({ content: exportError.value, color: theme.fg, size: 13 }),
        ui.button({ label: 'Dismiss', variant: 'outline', onPress: () => { exportError.value = '' } }),
      ]) })] : []),
      ...(penActive.value ? [ui.align({ alignment: 'bottom', child: penToolbar })] : []),
    ])
  })

  /* Do not preload graph data during activation. Activation runs while
     the graph and worker are still settling; a read that never settles
     there keeps the activation invocation open, blocks the first chrome
     invocation behind it, and leaves the already-registered surface at
     its Loading render — exactly the first-open device failure. The
     reference plugin fetches when the map is opened, and openMap above
     does the same here. */
})
