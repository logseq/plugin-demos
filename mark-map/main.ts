import { logseq, ui } from '@logseq/libs'
import { flextree } from 'd3-flextree'
import { linkHorizontal } from 'd3-shape'

/* Portable port of vipzhicheng/logseq-plugin-mark-map (db graphs only).
   Feature-parity scope for this milestone: page-mode and block-mode tree
   rendering on the host canvas surface — flextree layout, horizontal
   bezier connectors, per-branch colors, click-to-navigate nodes,
   collapse sync, live re-render on graph changes. Pan/zoom, themes, the
   pen overlay, keyboard navigation and rich inline markdown are tracked
   in the parity inventory and land with the host measurement-feedback
   and viewport-transform capabilities they depend on. */

interface BlockNode {
  uuid?: string
  content?: string
  children?: BlockNode[]
  collapsed?: boolean
}

interface MapNode {
  title: string
  uuid: string | null
  key: string
  children: MapNode[]
}

/* category10 — the palette markmap branches cycle through */
const BRANCH_COLORS = [
  '#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd',
  '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#17becf',
]

/* the original's 16 background themes (tailwind palette values): 8 light
   (100 bg / 900 fg) + 8 dark (900 bg / 100 fg). Selection persists in
   plugin settings under markmapTheme; the random button picks one. */
interface MapTheme { key: string; bg: string; fg: string }
const THEMES: MapTheme[] = [
  { key: 'light-gray', bg: '#f3f4f6', fg: '#111827' },
  { key: 'light-red', bg: '#fee2e2', fg: '#7f1d1d' },
  { key: 'light-blue', bg: '#dbeafe', fg: '#1e3a8a' },
  { key: 'light-green', bg: '#dcfce7', fg: '#14532d' },
  { key: 'light-yellow', bg: '#fef9c3', fg: '#713f12' },
  { key: 'light-purple', bg: '#f3e8ff', fg: '#581c87' },
  { key: 'light-pink', bg: '#fce7f3', fg: '#831843' },
  { key: 'light-indigo', bg: '#e0e7ff', fg: '#312e81' },
  { key: 'dark-indigo', bg: '#312e81', fg: '#e0e7ff' },
  { key: 'dark-pink', bg: '#831843', fg: '#fce7f3' },
  { key: 'dark-purple', bg: '#581c87', fg: '#f3e8ff' },
  { key: 'dark-yellow', bg: '#713f12', fg: '#fef9c3' },
  { key: 'dark-green', bg: '#14532d', fg: '#dcfce7' },
  { key: 'dark-blue', bg: '#1e3a8a', fg: '#dbeafe' },
  { key: 'dark-red', bg: '#7f1d1d', fg: '#fee2e2' },
  { key: 'dark-gray', bg: '#111827', fg: '#f3f4f6' },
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
      const block = (await logseq.Editor.getBlock(match[1])) as { content?: string } | null
      const replacement = block?.content ? stripContent(block.content) : '[MISSING BLOCK]'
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
  const content = block.content ?? ''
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
  return stripped.length > 0 || hasChildren
}

async function toMapNode(block: BlockNode, path = 'r'): Promise<MapNode | null> {
  if (!blockVisible(block)) return null
  const resolved = await resolveBlockRefs(block.content ?? '')
  const title = stripContent(resolved).replace(/^[#\s]+/, '').trim()
  const collapsed = block.collapsed === true
  const children: MapNode[] = []
  if (!collapsed && Array.isArray(block.children)) {
    for (let index = 0; index < block.children.length; index++) {
      const mapped = await toMapNode(block.children[index], `${path}.${index}`)
      if (mapped) children.push(mapped)
    }
  }
  if (!title && children.length === 0) return null
  return {
    title: title || ' ',
    uuid: block.uuid ?? null,
    /* uuid keys are stable across relayout; anonymous nodes fall back to
       their tree path, stable as long as the structure is */
    key: block.uuid ?? `anon-${path}`,
    children,
  }
}

interface SizedNode {
  title: string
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
function measure(title: string): { width: number; height: number } {
  const width = Math.min(320, Math.max(40, title.length * 7.5 + 16))
  return { width, height: 28 }
}

/* measurement feedback: real sizes keyed by the positioned child's key
   arrive asynchronously; until then estimates seed the first layout */
type Measurements = Record<string, { width: number; height: number }>
function measureNode(key: string, title: string, sizes: Measurements): { width: number; height: number } {
  const real = sizes[key]
  if (real) return { width: real.width, height: real.height }
  return measure(title)
}

function sizeTree(node: MapNode, depth: number, branch: number, sizes: Measurements): SizedNode {
  const { width, height } = measureNode(node.key, node.title, sizes)
  return {
    title: node.title,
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

const VERTICAL_SPACING = 12
const HORIZONTAL_SPACING = 60

interface PlacedNode {
  node: SizedNode
  cx: number /* horizontal pixel position of the node's left edge */
  cy: number /* vertical pixel position of the node's vertical center */
}

function layout(rootData: SizedNode): { nodes: PlacedNode[]; width: number; height: number } {
  const layout = flextree<SizedNode>({
    /* main-axis size carries the depth spacing so children sit one
       HORIZONTAL_SPACING past the parent's right edge — otherwise the
       connector endpoints coincide and linkHorizontal degenerates */
    nodeSize: (node) => [node.data.height + VERTICAL_SPACING, node.data.width + HORIZONTAL_SPACING],
    spacing: (a, b) => (a.parent === b.parent ? 0 : HORIZONTAL_SPACING / 2),
  })
  const root = layout.hierarchy(rootData)
  layout(root)
  const nodes: PlacedNode[] = []
  let minX = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  root.each((descendant) => {
    /* flextree in horizontal orientation: x is the cross (vertical) axis,
       y the main (horizontal/depth) axis; both are node-center relative */
    const cx = descendant.y
    const cy = descendant.x
    nodes.push({ node: descendant.data, cx, cy })
    minX = Math.min(minX, cy - (descendant.data.height + VERTICAL_SPACING) / 2)
    maxX = Math.max(maxX, cy + (descendant.data.height + VERTICAL_SPACING) / 2)
    maxY = Math.max(maxY, cx + descendant.data.width)
  })
  return { nodes, width: maxY, height: maxX - minX }
}

/* horizontal bezier connector — the same control-point geometry as
   d3-shape's linkHorizontal, generated here through the real package and
   parsed into the typed canvas commands (the format is fixed: M+C) */
const horizontalLink = linkHorizontal<[number, number]>()
  .x((d) => d[0])
  .y((d) => d[1])

function connector(sx: number, sy: number, tx: number, ty: number) {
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
  /* mindmap-side collapse toggles, keyed by block uuid — the original
     keeps this inside the map view (circle click at the node edge),
     independent of Logseq's own collapsed flags */
  const collapsed = logseq.state<Record<string, boolean>>({})
  await logseq.useSettingsSchema([
    {
      key: 'markmapTheme',
      type: 'string',
      default: 'light-gray',
      title: 'Mindmap background theme',
      description: 'One of the 16 markmap background themes',
    },
  ] as never)
  const themeKey = logseq.state<string>('light-gray')
  void logseq.Settings.get('markmapTheme').then((value) => {
    if (typeof value === 'string' && THEMES.some((entry) => entry.key === value))
      themeKey.value = value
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
  /* focus navigation state: uuid of the focused node; null = no focus.
     Non-focus branches dim, matching the original's focus mode */
  const focusUuid = logseq.state<string | null>(null)

  /* ---- pen overlay (drauu port) ----
     strokes live in canvas world space; rendering reuses the same typed
     path surface as connectors. Modes per the original: draw/line/
     rectangle/ellipse/arrow; stylus mode is pressure-input only and has
     no portable equivalent yet. Dashed/dotted line styles are a paint-op
     vocabulary gap (no dash support) — tracked in the inventory. */
  interface PenStroke {
    mode: 'draw' | 'line' | 'rectangle' | 'ellipse' | 'arrow'
    color: string
    width: number
    points: Array<[number, number]>
  }
  const PEN_COLORS = ['#000000', '#ff0000', '#ff8c00', '#ffd700', '#00a000', '#0000cd', '#8b00ff', '#8b4513']
  const penActive = logseq.state(false)
  /* panEnabled lands with the measurement-feedback integration; probe
     the SDK validator once so the plugin keeps working against hosts
     that predate it */
  let panEnabledSupported = true
  try {
    ui.canvas({ panEnabled: true, children: [] })
  } catch {
    panEnabledSupported = false
  }
  const penMode = logseq.state<PenStroke['mode']>('draw')
  const penColorIdx = logseq.state(0)
  const penSize = logseq.state(2)
  const penStrokes = logseq.state<PenStroke[]>([])
  const penRedoStack: PenStroke[] = []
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

  /* original trigger logic: invoked while a block is being edited the
     map roots at that block's subtree (block mode); otherwise the whole
     page renders (page mode) */
  async function refresh(): Promise<void> {
    loading.value = true
    try {
      const editing = (await logseq.Editor.getCurrentBlock()) as BlockNode | null
      if (editing?.uuid) {
        const subtree = (await logseq.Editor.getBlockTree(editing.uuid)) as BlockNode | null
        const mapped = subtree ? await toMapNode(subtree) : null
        tree.value = mapped
        loading.value = false
        return
      }
      const blocks = (await logseq.Editor.getCurrentPageBlocksTree()) as BlockNode[]
      const roots: MapNode[] = []
      for (const block of blocks ?? []) {
        const mapped = await toMapNode(block)
        if (mapped) roots.push(mapped)
      }
      if (roots.length === 0) {
        tree.value = null
      } else if (roots.length === 1) {
        tree.value = roots[0]
      } else {
        /* multiple top-level blocks: the original maps the page as a
           virtual root — same here so sibling spacing stays meaningful */
        const page = await logseq.Editor.getCurrentPage()
        tree.value = {
          title: (page as { name?: string } | null)?.name ?? 'page',
          uuid: null,
          key: 'virtual-root',
          children: roots,
        }
      }
    } catch {
      tree.value = null
    }
    loading.value = false
  }

  const openMap = async (): Promise<void> => {
    /* Return the complete open operation to the chrome invocation. The
       SDK drain also preserves fire-and-forget host continuations (the
       ui_probe regression covers that), but an awaited handler makes the
       open ordering explicit and surfaces failures in that invocation. */
    await refresh()
    /* autofit on open — the original's autofitEnabled default */
    fit()
  }

  await logseq.App.registerToolbarItem(
    { key: 'mark-map', label: 'Open mindmap mode', icon: 'tournament' },
    openMap
  )

  /* the original's primary entry is a keybinding (ctrl+m ctrl+m) —
     keyboard invocation never blurs the block editor, so block mode
     works reliably through it; toolbar clicks can race the blur */
  await logseq.App.registerShortcut(
    { key: 'mark-map-open', label: 'Open Markmap', binding: 'ctrl+alt+m' },
    openMap
  )

  logseq.App.onGraphChanged(() => refresh())

  /* ---- keyboard interaction layer (original hotkeys-js bindings) ---- */

  /* tree model for focus movement, rebuilt per refresh: uuid → node +
     parent + ordered siblings */
  interface FocusEntry { node: MapNode; parent: MapNode | null }
  let focusModel = new Map<string, FocusEntry>()
  const rebuildFocusModel = (root: MapNode): void => {
    focusModel = new Map()
    const walk = (node: MapNode, parent: MapNode | null): void => {
      if (node.uuid) focusModel.set(node.uuid, { node, parent })
      for (const child of node.children) walk(child, node)
    }
    walk(root, null)
  }

  const zoomBy = (factor: number): void => {
    viewport.scale = Math.min(4, Math.max(0.2, viewport.scale * factor))
    viewVersion.value += 1
  }

  /* approximate autofit: the plugin never learns the canvas pixel size,
     so fit targets the popup's typical content area with a margin */
  const FIT_WIDTH = 720
  const FIT_HEIGHT = 480
  let treeBounds = { width: 400, height: 200 }
  const fit = (): void => {
    const scale = Math.min(
      2,
      Math.max(0.2, Math.min(FIT_WIDTH / treeBounds.width, FIT_HEIGHT / treeBounds.height))
    )
    viewport.scale = scale
    viewport.offsetX = 8
    viewport.offsetY = 8
    viewVersion.value += 1
  }

  const collapseToDepth = (depth: number): void => {
    const data = tree.value
    if (!data) return
    const next: Record<string, boolean> = {}
    const walk = (node: MapNode, d: number): void => {
      if (d >= depth && node.uuid && node.children.length > 0) next[node.uuid] = true
      for (const child of node.children) walk(child, d + 1)
    }
    walk(data, 0)
    collapsed.value = next
  }

  /* The reference plugin's vim keys are expansion controls, not focus
     movement: h/l move the whole tree one depth level outward/inward,
     while k/j collapse or expand one node at a time in traversal order.
     Infer the current level from the visible frontier so manual circle
     toggles and numeric depth jumps do not desynchronize later keys. */
  const deepestVisibleDepth = (node: MapNode, depth: number): number => {
    if (node.uuid && collapsed.value[node.uuid] === true) return depth
    let deepest = depth
    for (const child of node.children)
      deepest = Math.max(deepest, deepestVisibleDepth(child, depth + 1))
    return deepest
  }

  const shiftExpansionLevel = (delta: number): void => {
    const data = tree.value
    if (!data) return
    const current = deepestVisibleDepth(data, 0)
    collapseToDepth(Math.max(0, current + delta))
  }

  const expandOneStep = (): void => {
    const data = tree.value
    if (!data) return
    const next = { ...collapsed.value }
    const walk = (node: MapNode): boolean => {
      if (node.uuid && next[node.uuid] === true) {
        delete next[node.uuid]
        return true
      }
      for (const child of node.children) {
        if (walk(child)) return true
      }
      return false
    }
    if (walk(data)) collapsed.value = next
  }

  const collapseOneStep = (): void => {
    const data = tree.value
    if (!data) return
    const next = { ...collapsed.value }
    const walk = (node: MapNode): boolean => {
      for (let index = node.children.length - 1; index >= 0; index--) {
        if (walk(node.children[index])) return true
      }
      if (node.uuid && node.children.length > 0 && next[node.uuid] !== true) {
        next[node.uuid] = true
        return true
      }
      return false
    }
    if (walk(data)) collapsed.value = next
  }

  const moveFocus = (direction: 'parent' | 'child' | 'next' | 'prev'): void => {
    const data = tree.value
    if (!data) return
    const current = focusUuid.value
    if (!current) {
      /* no focus yet: focus the root (or its first child, matching
         original behaviour of entering the map) */
      if (data.uuid) focusUuid.value = data.uuid
      else if (data.children[0]?.uuid) focusUuid.value = data.children[0].uuid ?? null
      return
    }
    const entry = focusModel.get(current)
    if (!entry) return
    if (direction === 'parent' && entry.parent?.uuid) {
      focusUuid.value = entry.parent.uuid
    } else if (direction === 'child' && entry.node.children[0]?.uuid) {
      focusUuid.value = entry.node.children[0].uuid ?? null
    } else if ((direction === 'next' || direction === 'prev') && entry.parent) {
      const siblings = entry.parent.children
      const index = siblings.findIndex((child) => child.uuid === current)
      const delta = direction === 'next' ? 1 : -1
      const target = siblings[index + delta]
      if (target?.uuid) focusUuid.value = target.uuid
    }
  }

  /* pen stroke → typed path commands, in the stroke's local frame */
  const strokeCommands = (stroke: PenStroke): Array<{ type: string; x?: number; y?: number; x1?: number; y1?: number; x2?: number; y2?: number }> => {
    const pts = stroke.points
    if (pts.length < 2) return []
    const [x0, y0] = pts[0]
    const [x1, y1] = pts[pts.length - 1]
    const rel = (x: number, y: number): [number, number] => [x - x0, y - y0]
    if (stroke.mode === 'draw') {
      const commands = [{ type: 'move', x: 0, y: 0 }]
      for (let i = 1; i < pts.length; i++) {
        const [x, y] = rel(pts[i][0], pts[i][1])
        commands.push({ type: 'line', x, y })
      }
      return commands
    }
    if (stroke.mode === 'line' || stroke.mode === 'arrow') {
      const [ex, ey] = rel(x1, y1)
      const commands: Array<{ type: string; x?: number; y?: number }> = [
        { type: 'move', x: 0, y: 0 },
        { type: 'line', x: ex, y: ey },
      ]
      if (stroke.mode === 'arrow') {
        /* arrowhead: two short segments angled back from the tip */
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
    /* rectangle / ellipse approximate with polylines */
    const [ex, ey] = rel(x1, y1)
    if (stroke.mode === 'rectangle') {
      return [
        { type: 'move', x: 0, y: 0 },
        { type: 'line', x: ex, y: 0 },
        { type: 'line', x: ex, y: ey },
        { type: 'line', x: 0, y: ey },
        { type: 'line', x: 0, y: 0 },
      ]
    }
    const commands = []
    const cx = ex / 2, cy = ey / 2
    const rx = Math.abs(ex) / 2, ry = Math.abs(ey) / 2
    const steps = 32
    for (let i = 0; i <= steps; i++) {
      const angle = (i / steps) * Math.PI * 2
      const x = cx + rx * Math.cos(angle)
      const y = cy + ry * Math.sin(angle)
      commands.push({ type: i === 0 ? 'move' : 'line', x, y })
    }
    return commands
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
        points: [[event.x, event.y]],
      }
      penRedoStack.length = 0
    } else if (event.type === 'move' && penCurrent) {
      penCurrent.points.push([event.x, event.y])
      penFlush(false)
    } else if ((event.type === 'up' || event.type === 'cancel') && penCurrent) {
      penCurrent.points.push([event.x, event.y])
      penStrokes.value = [...penStrokes.value, penCurrent]
      penCurrent = null
    }
  }

  void logseq.UI.onKey((event) => {
    const key = event.key
    /* pen overlay combos first — they carry modifiers */
    if ((event.ctrl || event.meta) && key === 'p') {
      penActive.value = !penActive.value
      return
    }
    if (penActive.value && (event.ctrl || event.meta) && key === 'z') {
      if (event.shift) {
        const stroke = penRedoStack.pop()
        if (stroke) penStrokes.value = [...penStrokes.value, stroke]
      } else {
        const strokes = [...penStrokes.value]
        const popped = strokes.pop()
        if (popped) {
          penRedoStack.push(popped)
          penStrokes.value = strokes
        }
      }
      return
    }
    if (penActive.value && !event.ctrl && !event.meta) {
      if (key >= '1' && key <= '8' && key.length === 1) {
        penColorIdx.value = Number(key) - 1
        return
      }
      const modes: Record<string, PenStroke['mode']> = {
        d: 'draw', l: 'line', t: 'rectangle', r: 'ellipse', a: 'arrow',
      }
      if (key === 'c') {
        penStrokes.value = []
        penRedoStack.length = 0
        return
      }
      if (modes[key]) {
        penMode.value = modes[key]
        return
      }
    }
    if (event.ctrl || event.meta || event.alt) return
    if (key === 'q') {
      void logseq.UI.setPopupVisible('main', false)
    } else if (key === 'r' || key === '`') {
      return refresh()
    } else if (key === '-' ) {
      zoomBy(1 / 1.25)
    } else if (key === '=') {
      zoomBy(1.25)
    } else if (key === ' ' || key === '0') {
      fit()
    } else if (key >= '1' && key <= '5' && key.length === 1) {
      collapseToDepth(Number(key))
    } else if (key === '9') {
      collapsed.value = {}
    } else if (key === 'h') {
      shiftExpansionLevel(-1)
    } else if (key === 'l') {
      shiftExpansionLevel(1)
    } else if (key === 'j') {
      expandOneStep()
    } else if (key === 'k') {
      collapseOneStep()
    } else if (key === 'p') {
      moveFocus('prev')
    } else if (key === 'n') {
      moveFocus('next')
    } else if (key === 'b') {
      moveFocus('parent')
    } else if (key === ',') {
      moveFocus('child')
    } else if (key === '.') {
      focusUuid.value = null
    } else if (key === 'ArrowLeft' || (key === 'H' && event.shift)) {
      viewport.offsetX += 80; viewVersion.value += 1
    } else if (key === 'ArrowRight' || (key === 'L' && event.shift)) {
      viewport.offsetX -= 80; viewVersion.value += 1
    } else if (key === 'ArrowUp' || (key === 'K' && event.shift)) {
      viewport.offsetY += 80; viewVersion.value += 1
    } else if (key === 'ArrowDown' || (key === 'J' && event.shift)) {
      viewport.offsetY -= 80; viewVersion.value += 1
    }
  })

  await logseq.UI.popup({ key: 'main', title: 'Markmap', width: 0.92, height: 0.9 }, () => {
    const data = tree.value
    if (!data) {
      return ui.column({ gap: 8, padding: 12 }, [
        ui.text({ content: loading.value ? 'Loading…' : 'No blocks on this page yet.', size: 13 }),
      ])
    }
    rebuildFocusModel(data)
    void viewVersion.value /* reactive dependency: plugin-driven viewport */
    const theme = THEMES.find((entry) => entry.key === themeKey.value) ?? THEMES[0]

    const collapsedNow = collapsed.value
    /* child counts come from the un-pruned tree: pruning empties
       children, which would make the toggle circle vanish exactly when
       the node is collapsed */
    const childCounts = new Map<string, number>()
    const countChildren = (node: MapNode): void => {
      if (node.uuid) childCounts.set(node.uuid, node.children.length)
      for (const child of node.children) countChildren(child)
    }
    countChildren(data)
    const prune = (node: MapNode): MapNode => ({
      ...node,
      children:
        node.uuid && collapsedNow[node.uuid]
          ? []
          : node.children.map(prune),
    })
    void measureVersion.value /* reactive dependency: real sizes arrive async */
    const sized = sizeTree(prune(data), 0, 0, measurements)
    const { nodes, width: layoutWidth, height } = layout(sized)
    treeBounds = { width: Math.max(80, layoutWidth), height: Math.max(60, height) }
    const byData = new Map<SizedNode, PlacedNode>()
    const parentOf = new Map<SizedNode, PlacedNode>()
    for (const placed of nodes) {
      byData.set(placed.node, placed)
      for (const child of placed.node.children) {
        const childPlaced = nodes.find((n) => n.node === child)
        if (childPlaced) parentOf.set(child, placed)
      }
    }

    /* center the tree vertically in the canvas: positions shift by the
       minimum edge so nothing renders at negative coordinates */
    let minCenter = Infinity
    for (const placed of nodes) minCenter = Math.min(minCenter, placed.cy - placed.node.height / 2)
    const yOffset = -minCenter + 8
    const xOffset = 8
    void height

    /* focus dimming: when a node is focused only its subtree stays
       bright; everything else blends strongly toward the theme
       background. Connectors AND node label text dim — connector-only
       dimming was too subtle to verify on device. */
    const focusNow = focusUuid.value
    const bright = new Set<string>()
    if (focusNow) {
      const entry = focusModel.get(focusNow)
      if (entry) {
        const collect = (node: MapNode): void => {
          if (node.uuid) bright.add(node.uuid)
          for (const child of node.children) collect(child)
        }
        collect(entry.node)
      }
    }
    const dim = (hex: string): string => {
      if (!focusNow) return hex
      const blend = (a: string, b: string, t: number): string => {
        const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16))
        const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16))
        return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('')
      }
      return blend(hex, theme.bg, 0.75)
    }

    const children = []
    for (const placed of nodes) {
      const color = BRANCH_COLORS[placed.node.branch % BRANCH_COLORS.length]
      const x = placed.cx + xOffset
      const y = placed.cy + yOffset

      /* connector from each parent's right edge to this node's left edge */
      const parent = parentOf.get(placed.node)
      if (parent) {
        const sx = parent.cx + xOffset + parent.node.width
        const sy = parent.cy + yOffset
        const tx = placed.cx + xOffset
        const ty = placed.cy + yOffset
        const commands = connector(sx, sy, tx, ty)
        if (commands.length > 0) {
          /* bright when the CHILD end belongs to the focused subtree —
             the connector into the subtree root stays bright, matching
             the original's focus-in visual */
          const edgeBright =
            !focusNow || (placed.node.uuid ? bright.has(placed.node.uuid) : true)
          children.push(
            ui.path({
              key: `edge-${placed.cx}-${placed.cy}`,
              x: sx,
              y: sy,
              commands,
              stroke: edgeBright ? color : dim(color),
              strokeWidth: 1.5,
            })
          )
        }
      }

      const nodeBright =
        !focusNow || (placed.node.uuid ? bright.has(placed.node.uuid) : true)
      children.push(
        ui.positioned({
          key: `node-${placed.node.key}`,
          x: placed.cx + xOffset,
          y: placed.cy + yOffset - placed.node.height / 2,
          measure: true,
          child: ui.button({
            label: placed.node.title,
            variant: 'ghost',
            children: [ui.text({
              content: placed.node.title,
              color: nodeBright ? theme.fg : dim(theme.fg),
              size: 13,
            })],
            onPress: () => {
              if (placed.node.uuid)
                void logseq.App.navigate({ kind: 'block', uuid: placed.node.uuid })
            },
          }),
        })
      )

      /* collapse toggle at the node's right edge — the original is a
         circle that fills when collapsed; a filled/open circle label is
         the closest portable rendering */
      const childCount = (placed.node.uuid && childCounts.get(placed.node.uuid)) || 0
      if (childCount > 0 && placed.node.uuid) {
        const uuid = placed.node.uuid
        const isCollapsed = collapsedNow[uuid] === true
        children.push(
          ui.positioned({
            key: `toggle-${uuid}`,
            x: placed.cx + xOffset + placed.node.width + 2,
            y: placed.cy + yOffset - 9,
            child: ui.button({
              label: isCollapsed ? '\u25cf' : '\u25cb',
              variant: 'ghost',
              onPress: () => {
                collapsed.value = { ...collapsed.value, [uuid]: !isCollapsed }
              },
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

    /* theme dots + random + zoom controls. The original reveals the dots
       on hover along the left edge and docks zoom bottom-right; portable
       v1 docks everything in one top row (deviation noted in the
       inventory — hover reveal needs hover events, bottom-right docking
       needs overlay positioning) */
    const dotButtons = THEMES.map((entry) =>
      ui.button({
        label: '',
        variant: 'ghost',
        children: [ui.text({ content: '\u25cf', color: entry.bg, size: 14 })],
        onPress: () => {
          themeKey.value = entry.key
          void logseq.Settings.set('markmapTheme', entry.key)
        },
      })
    )
    /* layout mirrors the original: theme dots run down the LEFT edge,
       map fills the rest; zoom/fit/pen controls form one compact top
       row. Pen colors join the control row only while pen mode is on */
    const dotsColumn = ui.column({ gap: 0, padding: 2, background: theme.bg }, [
      ...dotButtons,
      ui.button({
        label: '',
        variant: 'ghost',
        children: [ui.text({ content: '\ud83c\udfb2', color: theme.fg, size: 12 })],
        onPress: () => {
          const pick = THEMES[Math.floor(Math.random() * THEMES.length)]
          themeKey.value = pick.key
          void logseq.Settings.set('markmapTheme', pick.key)
        },
      }),
    ])
    const controlsRow = ui.row({ gap: 2, padding: 4, background: theme.bg }, [
      ui.button({
        label: '',
        variant: 'ghost',
        children: [ui.text({ content: '\u2212', color: theme.fg, size: 14 })],
        onPress: () => zoomBy(1 / 1.25),
      }),
      ui.button({
        label: '',
        variant: 'ghost',
        children: [ui.text({ content: '+', color: theme.fg, size: 14 })],
        onPress: () => zoomBy(1.25),
      }),
      ui.button({
        label: '',
        variant: 'ghost',
        children: [ui.text({ content: '\u2922', color: theme.fg, size: 14 })],
        onPress: () => fit(),
      }),
      ui.button({
        label: '',
        variant: 'ghost',
        children: [ui.text({ content: '\u270f', color: penActive.value ? '#d62728' : theme.fg, size: 14 })],
        onPress: () => {
          penActive.value = !penActive.value
        },
      }),
      ...(penActive.value
        ? PEN_COLORS.map((color, index) =>
            ui.button({
              label: '',
              variant: 'ghost',
              children: [ui.text({
                content: '\u25cf',
                color,
                size: index === penColorIdx.value ? 16 : 11,
              })],
              onPress: () => {
                penColorIdx.value = index
              },
            })
          )
        : []),
    ])

    const canvasProps: Record<string, unknown> = {
      children,
      background: theme.bg,
      offsetX: viewport.offsetX,
      offsetY: viewport.offsetY,
      scale: viewport.scale,
      onPointer: penPointer,
      onMeasure: (args) => {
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
          if (!existing || Math.abs(existing.width - value.width) > 0.5 || Math.abs(existing.height - value.height) > 0.5) {
            measurements[layoutKey] = { width: value.width, height: value.height }
            changed = true
          }
        }
        if (changed) measureVersion.value += 1
      },
      onViewport: (args) => {
            const next = args as { offsetX?: number; offsetY?: number; scale?: number } | null
            if (next && typeof next.offsetX === 'number') {
              viewport.offsetX = next.offsetX
              viewport.offsetY = next.offsetY ?? viewport.offsetY
              viewport.scale = next.scale ?? viewport.scale
            }
          },
    }
    /* pen mode disables host drag-pan so strokes don't fight the pan
       gesture; only include the prop when the SDK knows it */
    if (panEnabledSupported) canvasProps.panEnabled = !penActive.value
    return ui.row({ background: theme.bg }, [
      dotsColumn,
      ui.column({ background: theme.bg }, [
        controlsRow,
        ui.scroll(ui.canvas(canvasProps as Parameters<typeof ui.canvas>[0])),
      ]),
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
