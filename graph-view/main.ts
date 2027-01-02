import { logseq, ui } from '@logseq/libs'

/* A local-first graph explorer designed for the portable host canvas. The
   implementation deliberately caps and ranks graph data before layout: the
   declarative canvas has object serialization cost, so stable relationships
   and selective detail are preferable to a full-vault hairball. */

type RawEdge = [string, string, string, string]
type TitleRow = [string, string]

type GraphNode = {
  id: string
  title: string
  degree: number
  x: number
  y: number
  radius: number
  distance?: number
}

type GraphEdge = {
  id: string
  source: string
  target: string
}

type GraphModel = {
  nodes: GraphNode[]
  edges: GraphEdge[]
  centerId: string
  totalNodes: number
  totalEdges: number
  truncated: boolean
  mode: 'local' | 'global'
  depth: 1 | 2
  query: string
}

const MAX_NODES = 96
const MAX_EDGES = 180
const MAX_ACTIVE_LABELS = 14
const LOCAL_DEPTH_TWO_INCIDENT_LIMIT = 360
const LOCAL_SECOND_HOP_SHELL_LIMIT = 64
const LOCAL_SECOND_HOP_RESERVE = 24
const LOCAL_FIRST_HOP_EDGE_LIMIT = 240
const LOCAL_DEPTH_TWO_FIRST_HOP_EDGE_LIMIT = 640
const EDGE_SAMPLE_LIMIT = 240
const GLOBAL_EDGE_SAMPLE_LIMIT = 320
const TITLE_CHUNK_SIZE = 240
const FIT_WIDTH = 1120
const FIT_HEIGHT = 680
const UUID_PATTERN = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/
const JOURNAL_TITLE_PATTERN = /^(?:\d{4}[-_/]\d{2}[-_/]\d{2}|\d{4}年\d{1,2}月\d{1,2}日|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}(?:st|nd|rd|th)?,\s+\d{4})$/i
const DEFAULT_LINK_DISTANCE = 0.35

function isJournalTitle(title: string): boolean {
  return JOURNAL_TITLE_PATTERN.test(title.trim())
}

function linkDistanceScale(normalized: number): number {
  const clamped = Math.max(0, Math.min(1, normalized))
  return 0.65 + clamped * 1.0
}
const EDGE_COLOR = 'border'
const EDGE_ACTIVE = 'primary'
const NODE_REGULAR = '#3b82f6'
const NODE_NEIGHBOR = '#10b981'
const NODE_CENTER = '#f59e0b'
const NODE_HUB = '#8b5cf6'
const NODE_ACTIVE = '#0ea5e9'
const NODE_DIMMED = 'border'
const NODE_STROKE = 'background'
const NODE_ACTIVE_STROKE = 'foreground'
const CANVAS_BG = 'background'
const SURFACE_BG = 'card'
const INSET_BG = 'secondary'
const BORDER_COLOR = 'border'
const TEXT_COLOR = 'foreground'
const MUTED_COLOR = 'muted-foreground'
const ACCENT_COLOR = 'primary'
const ERROR_COLOR = 'destructive'
const MAX_DETAIL_NEIGHBORS = 5

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function clipTitle(value: string, length = 28): string {
  const characters = Array.from(value)
  return characters.length > length ? `${characters.slice(0, length - 1).join('')}…` : value
}

function hashSeed(input: string): number {
  let hash = 2166136261
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function randomFactory(seed: number): () => number {
  let state = seed || 1
  return () => {
    state = Math.imul(state ^ (state >>> 15), state | 1)
    state ^= state + Math.imul(state ^ (state >>> 7), state | 61)
    return ((state ^ (state >>> 14)) >>> 0) / 4294967296
  }
}

function edgeKey(a: string, b: string): string {
  return a < b ? `${a}->${b}` : `${b}->${a}`
}

function layoutGraph(
  ids: string[],
  degrees: Record<string, number>,
  edges: GraphEdge[],
  centerId: string,
  options: { gridLayout?: boolean; distanceScale?: number } = {},
): GraphNode[] {
  const count = ids.length
  const distanceScale = options.distanceScale ?? 1
  const sorted = [...ids].sort((a, b) => (degrees[b] ?? 0) - (degrees[a] ?? 0) || a.localeCompare(b))

  if (options.gridLayout) {
    const ordered = centerId && ids.includes(centerId)
      ? [centerId, ...sorted.filter((id) => id !== centerId)]
      : sorted
    const cols = Math.max(1, Math.ceil(Math.sqrt(count)))
    const rows = Math.max(1, Math.ceil(count / cols))
    const spacing = Math.round(96 * distanceScale)
    const originX = -((cols - 1) * spacing) / 2
    const originY = -((rows - 1) * spacing) / 2
    return ordered.map((id, index) => {
      const col = index % cols
      const row = Math.floor(index / cols)
      return {
        id,
        title: id,
        degree: degrees[id] ?? 0,
        x: originX + col * spacing,
        y: originY + row * spacing,
        radius: 5 + Math.min(11, Math.sqrt(degrees[id] ?? 0) * 2.3) + (id === centerId ? 2 : 0),
      }
    })
  }

  const random = randomFactory(hashSeed(ids.join('|')))
  const indexById = new Map<string, number>()
  ids.forEach((id, index) => indexById.set(id, index))

  /* Portable QuickJS activations have a hard CPU budget, so this is a
     deterministic one-pass radial/community layout rather than a quadratic
     force simulation. High-degree anchors receive stable sectors; their
     neighbors cluster around those sectors, which keeps relationship structure
     legible and makes even a 10k-page scan open immediately after capping. */
  const center = centerId && indexById.has(centerId) ? centerId : ''
  const hubCount = Math.max(2, Math.min(10, Math.round(Math.sqrt(Math.max(1, count)))))
  const hubs = sorted.filter((id) => id !== center).slice(0, hubCount)
  const hubSet = new Set(hubs)
  const anchorAngle = new Map<string, number>()
  hubs.forEach((id, index) => {
    anchorAngle.set(id, (Math.PI * 2 * index) / Math.max(1, hubs.length) - Math.PI / 2)
  })

  const adjacency = new Map<string, string[]>()
  for (const edge of edges) {
    if (!adjacency.has(edge.source)) adjacency.set(edge.source, [])
    if (!adjacency.has(edge.target)) adjacency.set(edge.target, [])
    adjacency.get(edge.source)!.push(edge.target)
    adjacency.get(edge.target)!.push(edge.source)
  }

  const innerRadius = (165 + Math.sqrt(count) * 12) * distanceScale
  const outerRadius = (310 + Math.sqrt(count) * 18) * distanceScale
  return ids.map((id, index) => {
    let x = 0
    let y = 0
    if (id !== center) {
      if (hubSet.has(id)) {
        const angle = anchorAngle.get(id) ?? 0
        x = Math.cos(angle) * innerRadius
        y = Math.sin(angle) * innerRadius
      } else {
        const neighbors = adjacency.get(id) ?? []
        let anchor = ''
        let anchorDegree = -1
        for (const neighbor of neighbors) {
          const degree = degrees[neighbor] ?? 0
          if (anchorAngle.has(neighbor) && degree > anchorDegree) {
            anchor = neighbor
            anchorDegree = degree
          }
        }
        const sector = anchor ? anchorAngle.get(anchor) ?? 0 : Math.PI * 2 * ((index * 0.61803398875) % 1)
        const jitter = (random() - 0.5) * (anchor ? 0.44 : 0.2)
        const radialJitter = (random() - 0.5) * 80 * distanceScale
        const degreeLift = Math.min(50, Math.sqrt(Math.max(0, degrees[id] ?? 0)) * 9) * distanceScale
        const radius = outerRadius + radialJitter - degreeLift
        const angle = sector + jitter
        x = Math.cos(angle) * radius
        y = Math.sin(angle) * radius
      }
    }
    return {
      id,
      title: id,
      degree: degrees[id] ?? 0,
      x,
      y,
      radius: 5 + Math.min(11, Math.sqrt(degrees[id] ?? 0) * 2.3) + (id === center ? 2 : 0),
    }
  })
}

function segmentButton(label: string, active: boolean, onPress: () => void) {
  return ui.button({ label, variant: active ? 'primary' : 'ghost', onPress })
}

function controlDivider() {
  return ui.row({ width: 1, height: 18, background: BORDER_COLOR }, [])
}

function buildModel(
  rows: RawEdge[],
  centerId: string,
  centerTitle: string,
  mode: 'local' | 'global',
  depth: 1 | 2,
  query: string,
  globalDegrees?: Map<string, number>,
  scannedNodes = 0,
  pinnedSelection?: Set<string>,
  options: { showJournals?: boolean; gridLayout?: boolean; distanceScale?: number } = {},
): GraphModel {
  const titles: Record<string, string> = {}
  const degrees: Record<string, number> = {}
  const unique = new Map<string, GraphEdge>()
  for (const [sourceTitle, sourceUuid, targetTitle, targetUuid] of rows) {
    if (!sourceUuid || !targetUuid || sourceUuid === targetUuid) continue
    titles[sourceUuid] = sourceTitle || sourceUuid
    titles[targetUuid] = targetTitle || targetUuid
    const key = edgeKey(sourceUuid, targetUuid)
    if (unique.has(key)) continue
    unique.set(key, { id: key, source: sourceUuid, target: targetUuid })
    degrees[sourceUuid] = (degrees[sourceUuid] ?? 0) + 1
    degrees[targetUuid] = (degrees[targetUuid] ?? 0) + 1
  }
  if (centerId && !titles[centerId]) {
    titles[centerId] = centerTitle || centerId
    degrees[centerId] = degrees[centerId] ?? 0
  }
  if (globalDegrees) {
    for (const [id, degree] of globalDegrees) degrees[id] = degree
  }

  const allEdges = [...unique.values()]
  const adjacency = new Map<string, string[]>()
  for (const edge of allEdges) {
    if (!adjacency.has(edge.source)) adjacency.set(edge.source, [])
    if (!adjacency.has(edge.target)) adjacency.set(edge.target, [])
    adjacency.get(edge.source)!.push(edge.target)
    adjacency.get(edge.target)!.push(edge.source)
  }

  let candidateIds = new Set<string>()
  const distances = new Map<string, number>()
  if (mode === 'local') {
    if (centerId) candidateIds.add(centerId)
    distances.set(centerId, 0)
    let frontier = [centerId]
    for (let level = 0; level < depth; level += 1) {
      const next: string[] = []
      for (const id of frontier) {
        for (const neighbor of adjacency.get(id) ?? []) {
          if (!candidateIds.has(neighbor)) {
            candidateIds.add(neighbor)
            distances.set(neighbor, level + 1)
            next.push(neighbor)
          }
        }
      }
      frontier = next
    }
  } else {
    for (const id of Object.keys(titles)) candidateIds.add(id)
  }

  const showJournals = options.showJournals !== false
  if (!showJournals) {
    for (const id of [...candidateIds]) {
      if (mode === 'local' && id === centerId) continue
      if (isJournalTitle(titles[id] ?? '')) candidateIds.delete(id)
    }
  }

  const needle = query.trim().toLowerCase()
  if (needle) {
    const matched = new Set<string>()
    for (const id of candidateIds) {
      if ((titles[id] ?? '').toLowerCase().includes(needle)) {
        matched.add(id)
        for (const neighbor of adjacency.get(id) ?? []) matched.add(neighbor)
      }
    }
    candidateIds = matched
  }

  const totalCandidateCount = candidateIds.size
  let selected = pinnedSelection
    ? [...candidateIds].filter((id) => pinnedSelection.has(id))
    : [...candidateIds]
  if (!pinnedSelection && selected.length > MAX_NODES) {
    const rank = (a: string, b: string) => {
      if (a === centerId) return -1
      if (b === centerId) return 1
      return (degrees[b] ?? 0) - (degrees[a] ?? 0) || (titles[a] ?? '').localeCompare(titles[b] ?? '')
    }
    if (mode === 'local' && depth === 2) {
      const secondHop = selected.filter((id) => distances.get(id) === 2).sort(rank).slice(0, LOCAL_SECOND_HOP_RESERVE)
      const reserved = new Set(secondHop)
      const connectorIds = new Set<string>()
      for (const id of secondHop) {
        const connector = (adjacency.get(id) ?? [])
          .filter((neighbor) => distances.get(neighbor) === 1 && candidateIds.has(neighbor))
          .sort(rank)[0]
        if (connector) connectorIds.add(connector)
      }
      const connectors = [...connectorIds].sort(rank)
      const remainingSlots = MAX_NODES - secondHop.length - connectors.length
      const firstHop = selected
        .filter((id) => !reserved.has(id) && !connectorIds.has(id))
        .sort(rank)
        .slice(0, Math.max(0, remainingSlots))
      selected = [...connectors, ...firstHop, ...secondHop]
    } else {
      selected = selected.sort(rank).slice(0, MAX_NODES)
    }
  }
  const selectedSet = new Set(selected)
  let visibleEdges = allEdges.filter((edge) => selectedSet.has(edge.source) && selectedSet.has(edge.target))
  const totalVisibleEdgeCount = visibleEdges.length
  if (visibleEdges.length > MAX_EDGES) {
    const requiredEdges = new Set<string>()
    if (mode === 'local' && depth === 2) {
      for (const id of selected) {
        if (distances.get(id) !== 2) continue
        const connector = visibleEdges.find((edge) =>
          (edge.source === id && distances.get(edge.target) === 1) ||
          (edge.target === id && distances.get(edge.source) === 1))
        if (connector) requiredEdges.add(connector.id)
      }
    }
    const strength = new Map<string, number>()
    visibleEdges.forEach((edge, index) => {
      strength.set(edge.id, (degrees[edge.source] ?? 0) + (degrees[edge.target] ?? 0) - index * 0.0001)
    })
    visibleEdges.sort((a, b) => {
      const requiredOrder = Number(requiredEdges.has(b.id)) - Number(requiredEdges.has(a.id))
      return requiredOrder || (strength.get(b.id) ?? 0) - (strength.get(a.id) ?? 0)
    })
    visibleEdges = visibleEdges.slice(0, MAX_EDGES)
  }

  const nodes = layoutGraph(selected, degrees, visibleEdges, centerId, {
    gridLayout: options.gridLayout,
    distanceScale: options.distanceScale,
  })
  for (const node of nodes) {
    node.title = titles[node.id] ?? node.id
    node.distance = distances.get(node.id)
  }
  return {
    nodes,
    edges: visibleEdges,
    centerId,
    totalNodes: Math.max(totalCandidateCount, scannedNodes),
    totalEdges: totalVisibleEdgeCount,
    truncated: totalCandidateCount > nodes.length || totalVisibleEdgeCount > visibleEdges.length,
    mode,
    depth,
    query,
  }
}

void logseq.ready(async () => {
  const model = logseq.state<GraphModel | null>(null)
  const loading = logseq.state(false)
  const error = logseq.state('')
  const mode = logseq.state<'local' | 'global'>('local')
  const depth = logseq.state<1 | 2>(1)
  const query = logseq.state('')
  const showJournals = logseq.state(false)
  const gridLayout = logseq.state(false)
  const linkDistance = logseq.state(DEFAULT_LINK_DISTANCE)
  const controlsOpen = logseq.state(false)
  const fallbackNotice = logseq.state('')
  const pinnedCenter = logseq.state<{ id: string; title: string } | null>(null)
  let refreshPending = false
  let pendingAutoFallback = false
  let cachedGraphModel: GraphModel | null = null
  let cachedAdjacency = new Map<string, Set<string>>()
  let cachedNodeById = new Map<string, GraphNode>()
  let cachedSortedNodeIds: string[] = []

  function graphIndexFor(data: GraphModel) {
    if (cachedGraphModel === data) {
      return { adjacency: cachedAdjacency, nodeById: cachedNodeById, sortedNodeIds: cachedSortedNodeIds }
    }
    const adjacency = new Map<string, Set<string>>()
    const nodeById = new Map<string, GraphNode>()
    for (const node of data.nodes) nodeById.set(node.id, node)
    for (const edge of data.edges) {
      if (!adjacency.has(edge.source)) adjacency.set(edge.source, new Set())
      if (!adjacency.has(edge.target)) adjacency.set(edge.target, new Set())
      adjacency.get(edge.source)!.add(edge.target)
      adjacency.get(edge.target)!.add(edge.source)
    }
    const sortedNodeIds = [...data.nodes]
      .sort((a, b) => b.degree - a.degree || a.title.localeCompare(b.title))
      .map((node) => node.id)
    cachedGraphModel = data
    cachedAdjacency = adjacency
    cachedNodeById = nodeById
    cachedSortedNodeIds = sortedNodeIds
    return { adjacency, nodeById, sortedNodeIds }
  }
  const selectedNode = logseq.state<string | null>(null)
  const zoomBucket = logseq.state(1)
  const viewVersion = logseq.state(0)
  const viewport = { offsetX: 180, offsetY: 80, scale: 1 }
  const hostViewport = { width: FIT_WIDTH, height: FIT_HEIGHT }
  let hostCanvasZoom = false
  let pointerDown: { x: number; y: number; id: string | null } | null = null
  let lastClick: { id: string; at: number } | null = null

  async function syncHostViewport(): Promise<void> {
    try {
      const info = await logseq.App.getHostInfo()
      const host = (info as any)?.viewport
      if (typeof host?.width === 'number' && host.width > 0) hostViewport.width = host.width
      if (typeof host?.height === 'number' && host.height > 0) hostViewport.height = host.height
      hostCanvasZoom = (info as any)?.features?.canvasZoom === true
    } catch {
      /* Older hosts do not project viewport dimensions yet. */
    }
  }

  type EdgePair = [number, number]
  type EdgeScopeMode = 'either' | 'both' | 'outside'
  type PageInfo = { title: string; uuid: string }
  type MaterializedEdges = {
    rows: RawEdge[]
    pages: Map<number, PageInfo>
    entitiesByUuid: Map<string, number>
  }

  /* Edge rows intentionally carry only numeric page entity ids through the
     portable bridge. Titles and UUIDs are materialized separately in bounded
     chunks. Entity ids can also be passed back as query inputs, which keeps
     large-neighborhood queries small instead of embedding hundreds of UUID
     literals in every page. Sampling is semantic rather than cosmetic: small
     graphs return every edge, while huge graphs return a bounded
     representative shell instead of exceeding the bridge budget or rendering
     an unreadable hairball. */
  function edgePairQuery(sampleLimit: number, filters = ''): string {
    return `[:find (sample ${sampleLimit} ?edge)
      :with ?b
      :where
      [?b :block/page ?sp]
      [?b :block/refs ?tp]
      [?tp :block/name ?tn]
      ${filters}
      [(tuple ?sp ?tp) ?edge]]`
  }

  function ednString(value: string): string {
    let escaped = ''
    for (const char of value) {
      if (char === '\\' || char === '"') escaped += `\\${char}`
      else if (char === '\n') escaped += '\\n'
      else if (char === '\r') escaped += '\\r'
      else if (char === '\t') escaped += '\\t'
      else escaped += char
    }
    return `"${escaped}"`
  }

  function nativeLowercaseNeedleVariants(value: string): string[] {
    let variants = ['']
    for (const char of value) {
      const lower = char.toLowerCase()
      const upper = char.toUpperCase()
      const nonAsciiCased = char.codePointAt(0)! > 127 && lower !== upper
      if (nonAsciiCased && variants.length * 2 <= 16) {
        variants = [
          ...variants.map((prefix) => prefix + lower),
          ...variants.map((prefix) => prefix + upper),
        ]
      } else {
        variants = variants.map((prefix) => prefix + lower)
      }
    }
    return [...new Set(variants)]
  }

  function globalFilterClauses(needle: string): string {
    const normalized = needle.trim().toLowerCase()
    if (!normalized) return ''
    /* Native DataScript lowercases only ASCII letters. Generate the small
       bounded set of non-ASCII case variants so café also matches CAFÉ after
       the database folds CAFÉ to cafÉ. */
    const variants = nativeLowercaseNeedleVariants(normalized)
    const clauses = variants.flatMap((variant) => {
      const literal = ednString(variant)
      return [
        `[(clojure.string/includes? ?slow ${literal})]`,
        `[(clojure.string/includes? ?tlow ${literal})]`,
      ]
    }).join('\n        ')
    return `[?sp :block/title ?stitle]
      [?tp :block/title ?ttitle]
      [(clojure.string/lower-case ?stitle) ?slow]
      [(clojure.string/lower-case ?ttitle) ?tlow]
      (or-join [?slow ?tlow]
        ${clauses})`
  }

  const EDGE_PAGE_SIZE = 160
  const EDGE_SCAN_MULTIPLIER = 4
  const INTERNAL_EDGE_SCAN_MULTIPLIER = 2

  function entityEdgeKey(a: number, b: number): string {
    return a < b ? `${a}->${b}` : `${b}->${a}`
  }

  function compareEntityPairs(a: EdgePair, b: EdgePair): number {
    return a[0] - b[0] || a[1] - b[1]
  }

  function uuidText(value: unknown): string {
    if (typeof value === 'string') return value
    if (value && typeof value === 'object' && typeof (value as { uuid?: unknown }).uuid === 'string') {
      return (value as { uuid: string }).uuid
    }
    return ''
  }

  function collectNumbers(value: unknown, output: number[]): void {
    if (typeof value === 'number' && Number.isFinite(value)) {
      output.push(value)
      return
    }
    if (!Array.isArray(value)) return
    for (const child of value) collectNumbers(child, output)
  }

  async function resolvePageEntityId(uuid: string): Promise<number | null> {
    if (!UUID_PATTERN.test(uuid)) return null
    const rows = await logseq.DB.datascriptQuery(`[:find ?page
      :where
      [?page :block/uuid #uuid "${uuid}"]]`)
    const ids: number[] = []
    collectNumbers(rows, ids)
    return ids[0] ?? null
  }

  function scopedDirectionalEdgeQuery(
    direction: 'outgoing' | 'incoming',
    after?: EdgePair,
    pageSize = EDGE_PAGE_SIZE,
    excludedEntity?: number,
  ): string {
    const binding = direction === 'outgoing' ? '?sp' : '?tp'
    const clauses = direction === 'outgoing'
      ? `[?b :block/page ?sp]
        [?b :block/refs ?tp]`
      : `[?b :block/refs ?tp]
        [?b :block/page ?sp]`
    const pagination = after
      ? `[(tuple ${after[0]} ${after[1]}) ?floor]
        [(> ?edge ?floor)]`
      : ''
    const exclusion = excludedEntity !== undefined && Number.isFinite(excludedEntity)
      ? `[(not= ?sp ${Math.trunc(excludedEntity)})]
        [(not= ?tp ${Math.trunc(excludedEntity)})]`
      : ''
    return `[:find (min ${pageSize} ?edge)
      :with ?b
      :in $ [${binding} ...]
      :where
      ${clauses}
      [?tp :block/name ?tn]
      [(tuple ?sp ?tp) ?edge]
      ${exclusion}
      ${pagination}]`
  }

  function collectEdgePairs(value: unknown, output: EdgePair[]): void {
    if (!Array.isArray(value)) return
    if (value.length === 2 && typeof value[0] === 'number' && typeof value[1] === 'number') {
      output.push([value[0], value[1]])
      return
    }
    for (const child of value) collectEdgePairs(child, output)
  }

  function normalizePairs(rows: unknown): EdgePair[] {
    const pairs: EdgePair[] = []
    collectEdgePairs(rows, pairs)
    const seen = new Set<string>()
    const unique: EdgePair[] = []
    for (const [source, target] of pairs) {
      if (source === target) continue
      const key = entityEdgeKey(source, target)
      if (seen.has(key)) continue
      seen.add(key)
      unique.push([source, target])
    }
    return unique
  }

  async function queryEdgePairs(queryText: string): Promise<EdgePair[]> {
    return normalizePairs(await logseq.DB.datascriptQuery(queryText))
  }

  function mergeAlternatingPairs(outgoing: EdgePair[], incoming: EdgePair[]): EdgePair[] {
    const seen = new Set<string>()
    const merged: EdgePair[] = []
    const length = Math.max(outgoing.length, incoming.length)
    for (let index = 0; index < length; index += 1) {
      for (const pair of [outgoing[index], incoming[index]]) {
        if (!pair) continue
        const key = entityEdgeKey(pair[0], pair[1])
        if (seen.has(key)) continue
        seen.add(key)
        merged.push(pair)
      }
    }
    return merged
  }

  async function queryDirectionalEdgePage(
    ids: number[],
    direction: 'outgoing' | 'incoming',
    after?: EdgePair,
    pageSize = EDGE_PAGE_SIZE,
    excludedEntity?: number,
  ): Promise<{ pairs: EdgePair[]; rawCount: number; after?: EdgePair }> {
    const validIds = [...new Set(ids.filter((id) => Number.isFinite(id)))]
    if (!validIds.length) return { pairs: [], rawCount: 0 }
    const queryText = scopedDirectionalEdgeQuery(direction, after, pageSize, excludedEntity)
    const raw: EdgePair[] = []
    collectEdgePairs(await logseq.DB.datascriptQuery(queryText, validIds), raw)
    if (!raw.length) return { pairs: [], rawCount: 0 }
    /* Keep the cursor from the unfiltered raw page. Self-links are rendered
       away later, but they still occupy positions in the database ordering;
       using only normalized pairs here can drop every row and restart the
       same full page forever. */
    const sortedRaw = [...raw].sort(compareEntityPairs)
    return {
      pairs: normalizePairs(raw),
      rawCount: raw.length,
      after: sortedRaw[sortedRaw.length - 1],
    }
  }

  async function queryScopedEdgePairs(ids: number[], mode: EdgeScopeMode, boundaryIds: number[] = [], limit = MAX_EDGES, pageSize = EDGE_PAGE_SIZE, excludedEntity?: number): Promise<EdgePair[]> {
    /* Numeric entity ids are query inputs, so even a several-hundred-page
       neighborhood stays far below the portable bridge string limit. The
       scan first collects incident edges, then applies the scope in JS; this
       avoids embedding a second large membership set in the query while
       preserving the same progressive cap. */
    const validIds = [...new Set(ids.filter((id) => Number.isFinite(id)))]
    if (!validIds.length) return []
    const scope = new Set(validIds)
    const boundary = new Set((boundaryIds.length ? boundaryIds : validIds).filter((id) => Number.isFinite(id)))
    const scanMultiplier = mode === 'both' ? INTERNAL_EDGE_SCAN_MULTIPLIER : EDGE_SCAN_MULTIPLIER
    const scanLimit = Math.max(limit, Math.min(960, limit * scanMultiplier))
    let outgoing: EdgePair[] = []
    let incoming: EdgePair[] = []
    let outgoingAfter: EdgePair | undefined
    let incomingAfter: EdgePair | undefined
    let outgoingDone = false
    let incomingDone = mode === 'both' /* internal edges are already covered by the outgoing direction */
    let scanned: EdgePair[] = []
    const inScope = ([source, target]: EdgePair): boolean => {
      const sourceInBoundary = boundary.has(source)
      const targetInBoundary = boundary.has(target)
      if (mode === 'both') return scope.has(source) && scope.has(target)
      if (mode === 'outside') return sourceInBoundary !== targetInBoundary
      return true
    }
    let scopedCount = 0
    while ((!outgoingDone || !incomingDone) && scanned.length < scanLimit && scopedCount < limit) {
      if (!outgoingDone) {
        const page = await queryDirectionalEdgePage(validIds, 'outgoing', outgoingAfter, pageSize, excludedEntity)
        outgoing = mergePairs(outgoing, page.pairs)
        outgoingAfter = page.after
        outgoingDone = page.rawCount < pageSize
      }
      if (!incomingDone) {
        const page = await queryDirectionalEdgePage(validIds, 'incoming', incomingAfter, pageSize, excludedEntity)
        incoming = mergePairs(incoming, page.pairs)
        incomingAfter = page.after
        incomingDone = page.rawCount < pageSize
      }
      scanned = mergeAlternatingPairs(outgoing, incoming)
      scopedCount = scanned.reduce((count, pair) => count + (inScope(pair) ? 1 : 0), 0)
    }
    return scanned.filter(inScope).slice(0, limit)
  }

  function mergePairs(...pairLists: EdgePair[][]): EdgePair[] {
    const seen = new Set<string>()
    const merged: EdgePair[] = []
    for (const pairs of pairLists) {
      for (const pair of pairs) {
        const key = entityEdgeKey(pair[0], pair[1])
        if (seen.has(key)) continue
        seen.add(key)
        merged.push(pair)
      }
    }
    return merged
  }

  const PAGES_QUERY = `[:find ?title ?uuid ?page
    :in $ [?page ...]
    :where
    [?page :block/title ?title]
    [?page :block/uuid ?uuid]]`

  type PageRow = [string, unknown, number]

  function collectPageRows(value: unknown, output: PageRow[]): void {
    if (!Array.isArray(value)) return
    if (value.length >= 3 && typeof value[0] === 'string' && typeof value[2] === 'number' && uuidText(value[1])) {
      output.push([value[0], value[1], value[2]])
      return
    }
    for (const child of value) collectPageRows(child, output)
  }

  async function queryPages(ids: number[], cache?: Map<number, PageInfo>): Promise<Map<number, PageInfo>> {
    const pages = new Map<number, PageInfo>()
    const unique = [...new Set(ids.filter((id) => Number.isFinite(id)))]
    const missing: number[] = []
    for (const id of unique) {
      const cached = cache?.get(id)
      if (cached) pages.set(id, cached)
      else missing.push(id)
    }
    for (let start = 0; start < missing.length; start += TITLE_CHUNK_SIZE) {
      const chunk = missing.slice(start, start + TITLE_CHUNK_SIZE)
      const rows: PageRow[] = []
      collectPageRows(await logseq.DB.datascriptQuery(PAGES_QUERY, chunk), rows)
      for (const [title, uuidValue, id] of rows) {
        const uuid = uuidText(uuidValue)
        const resolved = { title: title || uuid || String(id), uuid }
        pages.set(id, resolved)
        cache?.set(id, resolved)
      }
    }
    return pages
  }

  async function materializeEdges(pairs: EdgePair[], extraIds: number[] = [], titleCache?: Map<number, PageInfo>): Promise<MaterializedEdges> {
    const ids = new Set(extraIds)
    for (const [source, target] of pairs) {
      ids.add(source)
      ids.add(target)
    }
    const pages = await queryPages([...ids], titleCache)
    const entitiesByUuid = new Map<string, number>()
    for (const [id, page] of pages) {
      if (page.uuid) entitiesByUuid.set(page.uuid, id)
    }
    return {
      rows: pairs.map(([sourceId, targetId]) => {
        const source = pages.get(sourceId)
        const target = pages.get(targetId)
        return [
          source?.title || String(sourceId),
          source?.uuid || '',
          target?.title || String(targetId),
          target?.uuid || '',
        ]
      }),
      pages,
      entitiesByUuid,
    }
  }

  async function materializeRows(pairs: EdgePair[], extraIds: number[] = [], titleCache?: Map<number, PageInfo>): Promise<RawEdge[]> {
    return (await materializeEdges(pairs, extraIds, titleCache)).rows
  }

  function mergeRows(...rowLists: RawEdge[][]): RawEdge[] {
    const seen = new Set<string>()
    const merged: RawEdge[] = []
    for (const rows of rowLists) {
      for (const row of rows) {
        const key = edgeKey(row[1], row[3])
        if (seen.has(key)) continue
        seen.add(key)
        merged.push(row)
      }
    }
    return merged
  }

  function directNeighbors(rows: RawEdge[], centerId: string): Array<{ id: string; title: string }> {
    const neighbors = new Map<string, string>()
    for (const row of rows) {
      if (row[1] === centerId && row[3] !== centerId) neighbors.set(row[3], row[2] || row[3])
      else if (row[3] === centerId && row[1] !== centerId) neighbors.set(row[1], row[0] || row[1])
    }
    return [...neighbors.entries()]
      .map(([id, title]) => ({ id, title }))
      .sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id))
  }


  function endpointEntityIds(pairs: EdgePair[], extraIds: number[] = []): number[] {
    const ids = new Set(extraIds)
    for (const [source, target] of pairs) {
      ids.add(source)
      ids.add(target)
    }
    return [...ids]
  }

  type FirstHopSnapshot = {
    centerId: string
    centerEntity: number
    scanLimit: number
    rows: RawEdge[]
    pages: Map<number, PageInfo>
    direct: Array<{ id: string; title: string }>
    entityIds: number[]
  }

  let firstHopSnapshot: FirstHopSnapshot | null = null

  async function loadFirstHop(centerId: string, centerEntity: number, scanLimit: number, titleCache: Map<number, PageInfo>): Promise<FirstHopSnapshot> {
    if (
      firstHopSnapshot?.centerId === centerId &&
      firstHopSnapshot.centerEntity === centerEntity &&
      firstHopSnapshot.scanLimit >= scanLimit
    ) {
      for (const [id, page] of firstHopSnapshot.pages) titleCache.set(id, page)
      return firstHopSnapshot
    }
    const pairs = await queryScopedEdgePairs([centerEntity], 'either', [], scanLimit)
    const material = await materializeEdges(pairs, [centerEntity], titleCache)
    const snapshot = {
      centerId,
      centerEntity,
      scanLimit,
      rows: material.rows,
      pages: material.pages,
      direct: directNeighbors(material.rows, centerId),
      entityIds: endpointEntityIds(pairs, [centerEntity]),
    }
    /* Cache empty neighborhoods too. Otherwise deleting the last direct link
       leaves the previous nonempty snapshot in place and a depth toggle can
       resurrect that removed link. Database mutations clear this snapshot. */
    firstHopSnapshot = snapshot
    return snapshot
  }

  type LocalEdgeRowsResult = {
    rows: RawEdge[]
    pages: Map<number, PageInfo>
    entitiesByUuid: Map<string, number>
  }

  async function localEdgeRows(centerId: string, localDepth: 1 | 2, centerEntity: number): Promise<LocalEdgeRowsResult> {
    const titleCache = new Map<number, PageInfo>()
    const firstHop = await loadFirstHop(centerId, centerEntity, localDepth === 1 ? LOCAL_FIRST_HOP_EDGE_LIMIT : LOCAL_DEPTH_TWO_FIRST_HOP_EDGE_LIMIT, titleCache)
    const firstRows = firstHop.rows
    const pages = new Map(firstHop.pages)
    const entitiesByUuid = new Map<string, number>()
    const includePages = (source: Map<number, PageInfo>) => {
      for (const [entity, page] of source) {
        pages.set(entity, page)
        if (page.uuid) entitiesByUuid.set(page.uuid, entity)
      }
    }
    includePages(firstHop.pages)
    const finish = (rows: RawEdge[]): LocalEdgeRowsResult => ({ rows, pages, entitiesByUuid })
    if (!firstRows.length) return finish(firstRows)
    const firstHopEntityIds = firstHop.entityIds
    const firstHopEntitySet = new Set(firstHopEntityIds)

    const neighborEntityIds = firstHopEntityIds.filter((id) => id !== centerEntity)
    if (localDepth === 1) {
      const depthOnePairs = await queryScopedEdgePairs(neighborEntityIds.slice(0, MAX_NODES), 'both')
      const depthOneMaterial = await materializeEdges(depthOnePairs, [], titleCache)
      includePages(depthOneMaterial.pages)
      return finish(mergeRows(firstRows, depthOneMaterial.rows))
    }

    /* Depth 2 is one bounded incident-edge scan across the direct neighbors.
       Splitting that scan into internal and outside queries duplicated most
       database and bridge work; deriving the two relation classes from the
       same scan keeps the activation within the QuickJS CPU budget on large
       hubs. The center is excluded because its edges are already in firstRows;
       otherwise low-id center edges can consume the entire progressive scan. */
    const incidentPairs = await queryScopedEdgePairs(neighborEntityIds, 'either', [], LOCAL_DEPTH_TWO_INCIDENT_LIMIT, EDGE_PAGE_SIZE, centerEntity)
    const depthOnePairs = incidentPairs.filter(([source, target]) => firstHopEntitySet.has(source) && firstHopEntitySet.has(target)).slice(0, MAX_EDGES)
    const secondHopPairs = incidentPairs.filter(([source, target]) => firstHopEntitySet.has(source) !== firstHopEntitySet.has(target)).slice(0, MAX_EDGES)
    const depthOneMaterial = await materializeEdges(depthOnePairs, [], titleCache)
    const secondHopMaterial = await materializeEdges(secondHopPairs, [], titleCache)
    includePages(depthOneMaterial.pages)
    includePages(secondHopMaterial.pages)
    return finish(mergeRows(firstRows, depthOneMaterial.rows, secondHopMaterial.rows))
  }

  type GlobalRows = {
    rows: RawEdge[]
    degrees: Map<string, number>
    scannedNodes: number
  }

  function rankedShellPairs(sampled: EdgePair[], selected: number[]): EdgePair[] {
    const selectedSet = new Set(selected)
    const inner: EdgePair[] = []
    const fringe: EdgePair[] = []
    for (const pair of sampled) {
      const sourceSelected = selectedSet.has(pair[0])
      const targetSelected = selectedSet.has(pair[1])
      if (sourceSelected && targetSelected) inner.push(pair)
      else if (sourceSelected || targetSelected) fringe.push(pair)
    }
    return mergePairs(inner, fringe).slice(0, MAX_EDGES)
  }

  /* Sample the edge relation directly. Hubs appear proportionally more often
     because every incident reference is a sample opportunity, so the bounded
     shell preserves the entities that carry the graph structure without
     serializing one row per page in a 10k vault. */
  async function globalEdgeRows(centerEntity: number | null, filter: string): Promise<GlobalRows> {
    const sampled = await queryEdgePairs(edgePairQuery(GLOBAL_EDGE_SAMPLE_LIMIT, globalFilterClauses(filter)))
    const endpointFrequency = new Map<number, number>()
    for (const [source, target] of sampled) {
      endpointFrequency.set(source, (endpointFrequency.get(source) ?? 0) + 1)
      endpointFrequency.set(target, (endpointFrequency.get(target) ?? 0) + 1)
    }
    const selected = [...endpointFrequency.entries()]
      .sort((a, b) => b[1] - a[1] || a[0] - b[0])
      .slice(0, MAX_NODES)
      .map(([id]) => id)
    if (centerEntity !== null && !selected.includes(centerEntity)) {
      if (selected.length >= MAX_NODES) selected[selected.length - 1] = centerEntity
      else selected.push(centerEntity)
    }
    const sampledShell = rankedShellPairs(sampled, selected)
    const neighborhoodShell = filter.trim()
      ? await queryScopedEdgePairs(selected, 'both')
      : []
    const shellPairs = mergePairs(neighborhoodShell, sampledShell).slice(0, MAX_EDGES)
    const material = await materializeEdges(shellPairs, selected)
    const degrees = new Map<string, number>()
    for (const [entity, degree] of endpointFrequency) {
      const uuid = material.pages.get(entity)?.uuid
      if (uuid) degrees.set(uuid, degree)
    }
    return { rows: material.rows, degrees, scannedNodes: endpointFrequency.size }
  }

  async function refresh(options: { allowAutoFallback?: boolean } = {}): Promise<void> {
    if (loading.value) {
      refreshPending = true
      pendingAutoFallback = pendingAutoFallback || Boolean(options.allowAutoFallback)
      return
    }
    let scope = mode.value
    const hops = depth.value
    const filter = query.value.trim()
    const allowAutoFallback = Boolean(options.allowAutoFallback)
    loading.value = true
    error.value = ''
    try {
      let centerId = pinnedCenter.value?.id ?? ''
      let centerTitle = pinnedCenter.value?.title ?? ''
      if (!centerId) {
        let current = (await logseq.Editor.getCurrentPage()) as any
        const containerId = current?.page?.id
        if (containerId !== undefined && containerId !== null) {
          current = (await logseq.Editor.getPage(containerId)) as any
        }
        centerId = text(current?.uuid) || text(current?.name) || text(current?.title)
        centerTitle = text(current?.title) || text(current?.originalName) || text(current?.name) || 'Current page'
      }
      const centerEntity = await resolvePageEntityId(centerId)
      let global = scope === 'global' ? await globalEdgeRows(centerEntity, filter) : null
      let local = !global && centerEntity !== null ? await localEdgeRows(centerId, hops, centerEntity) : null

      /* Smart initial view: when opening in local mode on a page with 0
         connected neighbors (e.g. a fresh journal page or empty workspace),
         automatically fall back to global mode with a subtle status hint so
         the user never stares at a lonely dot in an empty void. */
      if (scope === 'local' && allowAutoFallback && !filter && (!local || local.rows.length === 0)) {
        const fallbackGlobal = await globalEdgeRows(centerEntity, '')
        if (fallbackGlobal.rows.length > 0) {
          scope = 'global'
          mode.value = 'global'
          global = fallbackGlobal
          local = null
          fallbackNotice.value = centerId
            ? 'No links on current page · showing global graph'
            : 'No active page · showing global graph'
        } else {
          fallbackNotice.value = ''
        }
      } else if (!allowAutoFallback || scope === 'local') {
        fallbackNotice.value = ''
      }

      let edges = global ? global.rows : local?.rows ?? []
      const chosenCenter = centerId || edges[0]?.[1] || ''
      const layoutOptions = (includeJournals = showJournals.value) => ({
        showJournals: includeJournals,
        gridLayout: gridLayout.value,
        distanceScale: linkDistanceScale(linkDistance.value),
      })
      const build = (rows: RawEdge[], pinnedSelection?: Set<string>, includeJournals = showJournals.value) =>
        buildModel(rows, chosenCenter, centerTitle, scope, hops, filter, global?.degrees, global?.scannedNodes ?? 0, pinnedSelection, layoutOptions(includeJournals))
      let nextModel = build(edges)
      if (!showJournals.value && !filter && nextModel.nodes.length === 0 && edges.length > 0) {
        showJournals.value = true
        nextModel = build(edges, undefined, true)
        if (!fallbackNotice.value) fallbackNotice.value = 'Only journal links found · showing journals'
      }

      /* Shell links among second-hop pages depend on the filtered visual
         selection, so query them only after the first model pass has chosen
         the exact visible nodes. These edges cannot introduce nodes outside
         the already selected shell because both endpoints are constrained to
         that shell. */
      if (local && hops === 2) {
        const secondHopEntities = nextModel.nodes
          .filter((node) => node.distance === 2)
          .map((node) => local.entitiesByUuid.get(node.id))
          .filter((id): id is number => typeof id === 'number')
        if (secondHopEntities.length) {
          const shellPairs = await queryScopedEdgePairs(secondHopEntities, 'both', [], LOCAL_SECOND_HOP_SHELL_LIMIT)
          const shellRows = await materializeRows(shellPairs, [], new Map(local.pages))
          const merged = mergeRows(edges, shellRows)
          if (merged.length !== edges.length) {
            edges = merged
            nextModel = build(edges, new Set(nextModel.nodes.map((node) => node.id)))
          }
        }
      }
      if (refreshPending) return
      model.value = nextModel
      selectedNode.value = null
      await syncHostViewport()
      fit(false)
    } catch (cause) {
      error.value = cause instanceof Error ? cause.message : String(cause)
    } finally {
      loading.value = false
      if (refreshPending) {
        const nextFallback = pendingAutoFallback
        refreshPending = false
        pendingAutoFallback = false
        await refresh({ allowAutoFallback: nextFallback })
      }
    }
  }

  function clearFilter(): Promise<void> {
    query.value = ''
    return refresh()
  }

  function relayoutCurrent(): void {
    const data = model.value
    if (!data || data.nodes.length === 0) return
    const degrees: Record<string, number> = {}
    const titles = new Map<string, string>()
    const distances = new Map<string, number | undefined>()
    for (const node of data.nodes) {
      degrees[node.id] = node.degree
      titles.set(node.id, node.title)
      distances.set(node.id, node.distance)
    }
    const relaid = layoutGraph(
      data.nodes.map((node) => node.id),
      degrees,
      data.edges,
      data.centerId,
      { gridLayout: gridLayout.value, distanceScale: linkDistanceScale(linkDistance.value) },
    )
    for (const node of relaid) {
      node.title = titles.get(node.id) ?? node.id
      node.distance = distances.get(node.id)
    }
    model.value = { ...data, nodes: relaid }
    fit(true)
  }

  function fit(notify = true): void {
    const data = model.value
    if (!data || data.nodes.length === 0) return
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (const node of data.nodes) {
      minX = Math.min(minX, node.x)
      maxX = Math.max(maxX, node.x)
      minY = Math.min(minY, node.y)
      maxY = Math.max(maxY, node.y)
    }
    const width = Math.max(120, maxX - minX + 260)
    const height = Math.max(120, maxY - minY + 220)
    const scale = Math.max(0.25, Math.min(1.8, Math.min(hostViewport.width / width, hostViewport.height / height)))
    viewport.scale = scale
    viewport.offsetX = (hostViewport.width - (minX + maxX) * scale) / 2
    viewport.offsetY = (hostViewport.height - (minY + maxY) * scale) / 2
    zoomBucket.value = viewport.scale >= 1.15 ? 2 : viewport.scale >= 0.7 ? 1 : 0
    if (notify) viewVersion.value += 1
  }

  function zoomBy(factor: number): void {
    const oldScale = viewport.scale
    const nextScale = Math.min(3.2, Math.max(0.25, oldScale * factor))
    if (Math.abs(nextScale - oldScale) < 0.0001) return
    const cx = hostViewport.width / 2
    const cy = hostViewport.height / 2
    const wx = (cx - viewport.offsetX) / oldScale
    const wy = (cy - viewport.offsetY) / oldScale
    viewport.scale = nextScale
    viewport.offsetX = cx - wx * nextScale
    viewport.offsetY = cy - wy * nextScale
    const bucket = nextScale >= 1.15 ? 2 : nextScale >= 0.7 ? 1 : 0
    if (zoomBucket.value !== bucket) zoomBucket.value = bucket
    viewVersion.value += 1
  }

  function focusNode(node: GraphNode): void {
    selectedNode.value = node.id
    viewport.offsetX = hostViewport.width / 2 - node.x * viewport.scale
    viewport.offsetY = hostViewport.height / 2 - node.y * viewport.scale
    viewVersion.value += 1
  }

  function nodeAt(x: number, y: number): GraphNode | null {
    const data = model.value
    if (!data) return null
    let best: GraphNode | null = null
    let bestDistance = Infinity
    for (const node of data.nodes) {
      const distance = Math.hypot(node.x - x, node.y - y)
      const radius = Math.max(12, node.radius + 5)
      if (distance <= radius && distance < bestDistance) {
        best = node
        bestDistance = distance
      }
    }
    return best
  }

  function canvasPointer(args: unknown): void {
    const event = args as { type?: string; x?: number; y?: number } | null
    if (!event || typeof event.x !== 'number' || typeof event.y !== 'number') return
    const hit = nodeAt(event.x, event.y)
    if (event.type === 'down') {
      pointerDown = { x: event.x, y: event.y, id: hit?.id ?? null }
      return
    }
    if (event.type === 'move') {
      /* Avoid re-rendering the entire declarative canvas tree on pointer hover:
         structural updates remount native canvas children and cause severe jank
         while panning or sweeping the cursor across dense graphs. Click selects
         a node and highlights its neighborhood cleanly. */
      return
    }
    if (event.type === 'up' && pointerDown) {
      const moved = Math.hypot(event.x - pointerDown.x, event.y - pointerDown.y)
      const target = hit?.id ?? null
      const pressed = pointerDown.id
      pointerDown = null
      if (moved < 7 && target && target === pressed) {
        selectedNode.value = target
        const now = Date.now()
        if (lastClick?.id === target && now - lastClick.at < 450) {
          lastClick = null
          void logseq.App.navigate({ kind: 'page', uuid: target })
        } else {
          lastClick = { id: target, at: now }
        }
      }
    }
  }

  function zoomAt(args: unknown): void {
    const wheel = args as { x?: number; y?: number; deltaY?: number } | null
    if (!wheel || typeof wheel.deltaY !== 'number') return
    const oldScale = viewport.scale
    const magnitude = Math.abs(wheel.deltaY)
    const units = magnitude >= 20 ? magnitude / 100 : magnitude
    const scaledUnits = Math.min(2, units) * Math.sign(wheel.deltaY)
    const nextScale = Math.min(3.2, Math.max(0.25, oldScale * Math.exp(scaledUnits * 0.18)))
    if (Math.abs(nextScale - oldScale) < 0.0001) return
    const wx = typeof wheel.x === 'number' ? wheel.x : 0
    const wy = typeof wheel.y === 'number' ? wheel.y : 0
    /* Canvas wheel positions are already projected into world coordinates. */
    const sx = viewport.offsetX + wx * oldScale
    const sy = viewport.offsetY + wy * oldScale
    viewport.scale = nextScale
    viewport.offsetX = sx - wx * nextScale
    viewport.offsetY = sy - wy * nextScale
    const bucket = nextScale >= 1.15 ? 2 : nextScale >= 0.7 ? 1 : 0
    if (zoomBucket.value !== bucket) zoomBucket.value = bucket
    else viewVersion.value += 1
  }

  await logseq.UI.pane({ key: 'main', title: 'Graph View', agentOpen: true }, () => {
    void viewVersion.value
    const data = model.value
    const narrow = hostViewport.width < 560
    const maxOverlayWidth = Math.max(120, Math.floor(hostViewport.width) - 24)
    const panelWidth = Math.min(340, maxOverlayWidth)

    if (!data && !loading.value && !error.value) {
      return ui.overlay([
        ui.column({ background: CANVAS_BG, heightViewport: 1 }, []),
        ui.align({
          alignment: 'center',
          child: ui.column({
            gap: 10,
            padding: 20,
            width: Math.min(320, maxOverlayWidth),
            cross: 'center',
            background: SURFACE_BG,
            borderColor: BORDER_COLOR,
            borderWidth: 1,
            cornerRadius: 14,
            shadow: true,
          }, [
            ui.text({ content: 'Graph View', size: 16, weight: 700, color: TEXT_COLOR, align: 'center' }),
            ui.text({ content: 'Explore page connections in your Logseq graph.', size: 12, color: MUTED_COLOR, align: 'center', lineHeight: 17 }),
            ui.button({ label: 'Load graph', variant: 'primary', onPress: () => void refresh({ allowAutoFallback: true }) }),
          ]),
        }),
      ])
    }

    if (!data && loading.value) {
      return ui.overlay([
        ui.column({ background: CANVAS_BG, heightViewport: 1 }, []),
        ui.align({
          alignment: 'center',
          child: ui.column({
            gap: 8,
            padding: 18,
            width: Math.min(300, maxOverlayWidth),
            cross: 'center',
            background: SURFACE_BG,
            borderColor: BORDER_COLOR,
            borderWidth: 1,
            cornerRadius: 14,
            shadow: true,
          }, [
            ui.text({ content: 'Scanning relationships…', size: 15, weight: 700, color: TEXT_COLOR, align: 'center' }),
            ui.text({ content: 'Large graphs open progressively.', size: 12, color: MUTED_COLOR, align: 'center', lineHeight: 16 }),
          ]),
        }),
      ])
    }

    const children: unknown[] = []
    const index = data ? graphIndexFor(data) : null
    const adjacency = index?.adjacency ?? new Map<string, Set<string>>()
    const nodeById = index?.nodeById ?? new Map<string, GraphNode>()

    if (data && index) {
      const normalCommands: Array<{ type: 'move' | 'line'; x: number; y: number }> = []
      const activeCommands: Array<{ type: 'move' | 'line'; x: number; y: number }> = []
      let batchIndex = 0
      const flushCommands = (
        commands: Array<{ type: 'move' | 'line'; x: number; y: number }>,
        stroke: string,
        strokeWidth: number,
        prefix: string,
      ) => {
        if (!commands.length) return
        children.push(ui.path({
          key: `${prefix}-batch-${batchIndex}`,
          x: 0,
          y: 0,
          commands: [...commands],
          stroke,
          strokeWidth,
        }))
        commands.length = 0
        batchIndex += 1
      }
      const flushNormalEdges = () => flushCommands(normalCommands, EDGE_COLOR, 1, 'edge')
      const flushActiveEdges = () => flushCommands(activeCommands, EDGE_ACTIVE, 2, 'active-edge')

      const active = selectedNode.value
      const activeNeighbors = active ? adjacency.get(active) ?? new Set<string>() : new Set<string>()
      const labelLimit = zoomBucket.value >= 2 ? MAX_ACTIVE_LABELS : 10
      const hubLabelIds = new Set(index.sortedNodeIds.slice(0, labelLimit))

      for (const edge of data.edges) {
        const source = nodeById.get(edge.source)
        const target = nodeById.get(edge.target)
        if (!source || !target) continue
        const emphasized = active !== null && (edge.source === active || edge.target === active)
        if (emphasized) {
          activeCommands.push(
            { type: 'move', x: source.x, y: source.y },
            { type: 'line', x: target.x, y: target.y },
          )
          if (activeCommands.length >= 240) flushActiveEdges()
        } else {
          normalCommands.push(
            { type: 'move', x: source.x, y: source.y },
            { type: 'line', x: target.x, y: target.y },
          )
          if (normalCommands.length >= 240) flushNormalEdges()
        }
      }
      flushNormalEdges()
      flushActiveEdges()

      /* Choose labels with priority (center, hovered, selected first; then
         active neighbors and hubs) and skip colliding secondary labels so
         dense regions remain crisp and legible. */
      const centerNode = nodeById.get(data.centerId)
      let centroidX = centerNode?.x ?? 0
      if (!centerNode && data.nodes.length > 0) {
        centroidX = data.nodes.reduce((sum, node) => sum + node.x, 0) / data.nodes.length
      }

      const priorityLabelIds = [data.centerId, active, selectedNode.value].filter(
        (id): id is string => Boolean(id && nodeById.has(id)),
      )
      const secondaryLabelIds = [
        ...[...activeNeighbors].sort((a, b) => (nodeById.get(b)?.degree ?? 0) - (nodeById.get(a)?.degree ?? 0)),
        ...hubLabelIds,
      ].filter((id) => !priorityLabelIds.includes(id))

      type LabelPlacement = { x: number; y: number; width: number; height: number; text: string }
      const labelPlacements = new Map<string, LabelPlacement>()
      const placedBoxes: Array<{ x1: number; y1: number; x2: number; y2: number }> = []
      const labelHeight = 22

      const computePlacement = (node: GraphNode): LabelPlacement => {
        const isCenter = node.id === data.centerId
        const label = clipTitle(node.title, 24)
        const estimatedWidth = Math.max(40, Array.from(label).length * 7 + 16)
        const placeLeft = !isCenter && node.x < centroidX
        const x = isCenter
          ? node.x - estimatedWidth / 2
          : placeLeft
            ? node.x - node.radius - 10 - estimatedWidth
            : node.x + node.radius + 10
        const y = isCenter ? node.y + node.radius + 10 : node.y - labelHeight / 2
        return { x, y, width: estimatedWidth, height: labelHeight, text: label }
      }

      const overlaps = (placement: LabelPlacement): boolean => {
        const pad = 4
        const x1 = placement.x - pad
        const y1 = placement.y - pad
        const x2 = placement.x + placement.width + pad
        const y2 = placement.y + placement.height + pad
        return placedBoxes.some((box) => x1 < box.x2 && x2 > box.x1 && y1 < box.y2 && y2 > box.y1)
      }

      for (const id of priorityLabelIds) {
        if (labelPlacements.has(id)) continue
        const node = nodeById.get(id)
        if (!node) continue
        const placement = computePlacement(node)
        labelPlacements.set(id, placement)
        placedBoxes.push({ x1: placement.x, y1: placement.y, x2: placement.x + placement.width, y2: placement.y + placement.height })
      }
      for (const id of secondaryLabelIds) {
        if (labelPlacements.size >= labelLimit) break
        if (labelPlacements.has(id)) continue
        const node = nodeById.get(id)
        if (!node) continue
        const placement = computePlacement(node)
        if (overlaps(placement)) continue
        labelPlacements.set(id, placement)
        placedBoxes.push({ x1: placement.x, y1: placement.y, x2: placement.x + placement.width, y2: placement.y + placement.height })
      }

      for (const node of data.nodes) {
        const isCenter = node.id === data.centerId
        const isActive = node.id === active || node.id === selectedNode.value
        const isNeighbor = active !== null && activeNeighbors.has(node.id)
        const dimmed = active !== null && !isActive && !isNeighbor
        const isHub = hubLabelIds.has(node.id)
        const fill = isCenter
          ? NODE_CENTER
          : isActive
            ? NODE_ACTIVE
            : isNeighbor
              ? NODE_NEIGHBOR
              : isHub
                ? NODE_HUB
                : NODE_REGULAR
        const diameter = Math.max(6, Math.round(node.radius * 2))

        if (!dimmed && (isCenter || isActive)) {
          const halo = diameter + (isActive ? 14 : 9)
          children.push(ui.positioned({
            key: `halo-${node.id}`,
            x: node.x - halo / 2,
            y: node.y - halo / 2,
            child: ui.circle({ diameter: halo, fill: `${fill}24`, stroke: `${fill}55`, strokeWidth: 1 }),
          }))
        }
        children.push(ui.positioned({
          key: `node-${node.id}`,
          x: node.x - diameter / 2,
          y: node.y - diameter / 2,
          child: ui.circle({
            diameter,
            fill: dimmed ? NODE_DIMMED : fill,
            stroke: isActive ? NODE_ACTIVE_STROKE : NODE_STROKE,
            strokeWidth: isActive ? 2 : 1.5,
          }),
        }))

        const placement = labelPlacements.get(node.id)
        if (placement) {
          children.push(ui.positioned({
            key: `label-${node.id}`,
            x: placement.x,
            y: placement.y,
            child: ui.row({
              paddingHorizontal: 7,
              paddingVertical: 2,
              background: SURFACE_BG,
              borderColor: isActive ? ACCENT_COLOR : BORDER_COLOR,
              borderWidth: 1,
              cornerRadius: 6,
            }, [
              ui.text({
                content: placement.text,
                size: isCenter ? 12 : 11,
                weight: isCenter || isActive ? 700 : 500,
                color: dimmed ? MUTED_COLOR : TEXT_COLOR,
                lineHeight: 15,
              }),
            ]),
          }))
        }
      }
    }

    const selected = data?.nodes.find((node) => node.id === selectedNode.value) ?? null
    const selectedNeighborIds = selected ? [...(adjacency.get(selected.id) ?? [])] : []
    const selectedNeighborNodes = selectedNeighborIds
      .map((id) => nodeById.get(id))
      .filter((node): node is GraphNode => Boolean(node))
      .sort((a, b) => b.degree - a.degree || a.title.localeCompare(b.title))

    const switchMode = (nextMode: 'local' | 'global') => {
      if (mode.value === nextMode) return
      mode.value = nextMode
      if (nextMode === 'global') pinnedCenter.value = null
      fallbackNotice.value = ''
      void refresh({ allowAutoFallback: false })
    }

    const switchDepth = (nextDepth: 1 | 2) => {
      if (depth.value === nextDepth) return
      depth.value = nextDepth
      void refresh({ allowAutoFallback: false })
    }

    const modeButtons = [
      segmentButton('Local', mode.value === 'local', () => switchMode('local')),
      segmentButton('Global', mode.value === 'global', () => switchMode('global')),
    ]

    const depthButtons = [
      segmentButton('1 hop', depth.value === 1, () => switchDepth(1)),
      segmentButton('2 hops', depth.value === 2, () => switchDepth(2)),
    ]

    const searchInput = ui.searchField({
      value: query.value,
      placeholder: 'Filter pages…',
      onChange: (args: any) => {
        query.value = String(args?.value ?? '')
      },
      onSubmit: () => void refresh({ allowAutoFallback: false }),
    })

    const zoomButtons = [
      ui.button({ label: '−', variant: 'ghost', onPress: () => zoomBy(0.8) }),
      ui.button({ label: '+', variant: 'ghost', onPress: () => zoomBy(1.25) }),
      ui.button({ label: 'Fit', variant: 'ghost', onPress: () => void syncHostViewport().then(() => fit()) }),
    ]

    const refreshButton = ui.button({
      label: loading.value ? '…' : '↻',
      variant: 'ghost',
      onPress: () => {
        firstHopSnapshot = null
        void refresh({ allowAutoFallback: false })
      },
    })

    const statusSummary = error.value || (data
      ? `${data.nodes.length} nodes · ${data.edges.length} links${data.truncated ? ' · ranked' : ''} · ${Math.round(viewport.scale * 100)}%`
      : loading.value ? 'Scanning graph…' : '')

    const noticeBanner = fallbackNotice.value ? ui.row({
      gap: 8,
      paddingHorizontal: 10,
      paddingVertical: 5,
      cross: 'center',
      background: SURFACE_BG,
      borderColor: BORDER_COLOR,
      borderWidth: 1,
      cornerRadius: 10,
      shadow: true,
      maxWidth: maxOverlayWidth,
    }, [
      ui.text({ content: fallbackNotice.value, size: 11, color: MUTED_COLOR, lineHeight: 15 }),
      ui.button({ label: '✕', variant: 'ghost', onPress: () => { fallbackNotice.value = '' } }),
    ]) : null

    const displaySettingsContent = [
      ui.checkbox({
        checked: showJournals.value,
        label: 'Show journals',
        onToggle: (args: any) => {
          showJournals.value = Boolean(args?.checked ?? !showJournals.value)
          void refresh({ allowAutoFallback: false })
        },
      }),
      ui.row({ gap: 6, cross: 'center', main: 'space-between' }, [
        ui.text({ content: 'Layout', size: 11, weight: 600, color: MUTED_COLOR, lineHeight: 14 }),
        ui.row({ gap: 4, cross: 'center' }, [
          segmentButton('Radial', !gridLayout.value, () => {
            if (!gridLayout.value) return
            gridLayout.value = false
            relayoutCurrent()
          }),
          segmentButton('Grid', gridLayout.value, () => {
            if (gridLayout.value) return
            gridLayout.value = true
            relayoutCurrent()
          }),
        ]),
      ]),
      ui.column({ gap: 4 }, [
        ui.row({ main: 'space-between', cross: 'center' }, [
          ui.text({ content: 'Link distance', size: 11, weight: 600, color: MUTED_COLOR, lineHeight: 14 }),
          ui.text({ content: `${Math.round(linkDistanceScale(linkDistance.value) * 100)}%`, size: 11, color: MUTED_COLOR, lineHeight: 14 }),
        ]),
        ui.slider({
          value: linkDistance.value,
          label: 'Link distance',
          onChange: (args: any) => {
            const next = typeof args?.value === 'number' ? args.value : Number(args?.value)
            if (Number.isFinite(next)) {
              linkDistance.value = Math.max(0, Math.min(1, next))
              relayoutCurrent()
            }
          },
        }),
      ]),
    ]

    const toolbarOverlay = narrow
      ? ui.align({
          alignment: 'top-trailing',
          child: ui.column({ padding: 12, gap: 8, cross: 'end', maxWidth: maxOverlayWidth }, [
            ui.row({
              gap: 4,
              paddingHorizontal: 6,
              paddingVertical: 4,
              cross: 'center',
              background: SURFACE_BG,
              borderColor: BORDER_COLOR,
              borderWidth: 1,
              cornerRadius: 10,
              shadow: true,
            }, [
              ...modeButtons,
              controlDivider(),
              ui.button({
                label: controlsOpen.value ? 'Hide controls' : 'Show controls',
                variant: controlsOpen.value ? 'primary' : 'ghost',
                onPress: () => { controlsOpen.value = !controlsOpen.value },
              }),
            ]),
            ...(controlsOpen.value ? [
              ui.column({
                gap: 8,
                padding: 10,
                width: panelWidth,
                background: SURFACE_BG,
                borderColor: BORDER_COLOR,
                borderWidth: 1,
                cornerRadius: 12,
                shadow: true,
              }, [
                ...(mode.value === 'local' ? [ui.row({ gap: 4, cross: 'center' }, depthButtons)] : []),
                ui.row({ gap: 6, cross: 'center' }, [
                  searchInput,
                  ui.button({ label: loading.value ? 'Loading…' : 'Apply', variant: 'primary', onPress: () => void refresh({ allowAutoFallback: false }) }),
                ]),
                ui.divider(),
                ...displaySettingsContent,
                ui.divider(),
                ui.row({ gap: 4, cross: 'center', flexWrap: true }, [
                  ...(data?.query ? [ui.button({ label: 'Clear filter', variant: 'outline', onPress: clearFilter })] : []),
                  ...zoomButtons,
                  refreshButton,
                ]),
                ...(statusSummary ? [ui.text({ content: statusSummary, size: 11, color: error.value ? ERROR_COLOR : MUTED_COLOR, lineHeight: 15 })] : []),
              ]),
            ] : []),
            ...(noticeBanner ? [noticeBanner] : []),
          ]),
        })
      : ui.align({
          alignment: 'top-leading',
          child: ui.column({ padding: 12, gap: 8, cross: 'start', maxWidth: maxOverlayWidth }, [
            ui.row({ gap: 8, cross: 'center', flexWrap: true, maxWidth: maxOverlayWidth }, [
              ui.row({
                gap: 4,
                paddingHorizontal: 6,
                paddingVertical: 4,
                cross: 'center',
                background: SURFACE_BG,
                borderColor: BORDER_COLOR,
                borderWidth: 1,
                cornerRadius: 10,
                shadow: true,
              }, [
                ...modeButtons,
                ...(mode.value === 'local' ? [controlDivider(), ...depthButtons] : []),
                controlDivider(),
                ...zoomButtons,
                refreshButton,
                controlDivider(),
                ui.button({
                  label: 'Display',
                  variant: controlsOpen.value ? 'primary' : 'ghost',
                  onPress: () => { controlsOpen.value = !controlsOpen.value },
                }),
              ]),
              ui.row({
                gap: 6,
                paddingHorizontal: 6,
                paddingVertical: 4,
                cross: 'center',
                background: SURFACE_BG,
                borderColor: BORDER_COLOR,
                borderWidth: 1,
                cornerRadius: 10,
                shadow: true,
              }, [
                searchInput,
                ui.button({ label: loading.value ? 'Loading…' : 'Apply', variant: 'primary', onPress: () => void refresh({ allowAutoFallback: false }) }),
                ...(data?.query ? [ui.button({ label: 'Clear filter', variant: 'ghost', onPress: clearFilter })] : []),
              ]),
            ]),
            ...(controlsOpen.value ? [
              ui.column({
                gap: 8,
                padding: 12,
                width: Math.min(260, maxOverlayWidth),
                background: SURFACE_BG,
                borderColor: BORDER_COLOR,
                borderWidth: 1,
                cornerRadius: 12,
                shadow: true,
              }, displaySettingsContent),
            ] : []),
            ...(noticeBanner ? [noticeBanner] : []),
          ]),
        })

    const legendDot = (dot: string, label: string) => ui.row({ gap: 5, cross: 'center' }, [
      ui.circle({ diameter: 8, fill: dot }),
      ui.text({ content: label, size: 11, color: MUTED_COLOR, lineHeight: 14 }),
    ])

    const detailCard = selected ? ui.column({
      gap: 8,
      padding: 12,
      width: Math.min(300, panelWidth),
      background: SURFACE_BG,
      borderColor: ACCENT_COLOR,
      borderWidth: 1,
      cornerRadius: 12,
      shadow: true,
    }, [
      ui.row({ main: 'space-between', cross: 'center', gap: 6 }, [
        ui.text({ content: clipTitle(selected.title, 34), size: 14, weight: 700, color: TEXT_COLOR, lineHeight: 18 }),
        ui.button({ label: '✕', variant: 'ghost', onPress: () => { selectedNode.value = null } }),
      ]),
      ui.text({
        content: `${selected.degree} references · ${selectedNeighborNodes.length} visible neighbors` +
          (typeof selected.distance === 'number' && data?.mode === 'local'
            ? selected.distance === 0 ? ' · center' : ` · ${selected.distance} hop${selected.distance > 1 ? 's' : ''}`
            : ''),
        size: 11,
        color: MUTED_COLOR,
        lineHeight: 14,
      }),
      ui.row({ gap: 6, flexWrap: true }, [
        ui.button({
          label: 'Open page',
          variant: 'primary',
          onPress: () => void logseq.App.navigate({ kind: 'page', uuid: selected.id }),
        }),
        ...(data && (data.mode === 'global' || selected.id !== data.centerId) ? [
          ui.button({
            label: 'Local graph',
            variant: 'outline',
            onPress: () => {
              pinnedCenter.value = { id: selected.id, title: selected.title }
              mode.value = 'local'
              fallbackNotice.value = ''
              void refresh({ allowAutoFallback: false })
            },
          }),
        ] : []),
      ]),
      ...(selectedNeighborNodes.length > 0 ? [
        ui.divider(),
        ui.text({ content: 'Connected pages', size: 11, weight: 600, color: MUTED_COLOR, lineHeight: 14 }),
        ui.column({ gap: 2 }, [
          ...selectedNeighborNodes.slice(0, MAX_DETAIL_NEIGHBORS).map((neighbor) =>
            ui.button({
              label: clipTitle(neighbor.title, 28),
              variant: 'ghost',
              onPress: () => focusNode(neighbor),
            }),
          ),
          ...(selectedNeighborNodes.length > MAX_DETAIL_NEIGHBORS ? [
            ui.text({
              content: `+${selectedNeighborNodes.length - MAX_DETAIL_NEIGHBORS} more connected`,
              size: 10,
              color: MUTED_COLOR,
              lineHeight: 14,
            }),
          ] : []),
        ]),
      ] : []),
    ]) : ui.column({
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 8,
      background: SURFACE_BG,
      borderColor: BORDER_COLOR,
      borderWidth: 1,
      cornerRadius: 10,
      shadow: true,
    }, [
      ui.row({ gap: 10, cross: 'center', flexWrap: true }, [
        legendDot(NODE_CENTER, 'Current'),
        legendDot(NODE_HUB, 'Hub'),
        legendDot(NODE_NEIGHBOR, 'Neighbor'),
      ]),
      ui.text({ content: 'Drag to pan · scroll to zoom · click a node', size: 10, color: MUTED_COLOR, lineHeight: 13 }),
    ])

    if (!data || data.nodes.length === 0) {
      return ui.overlay([
        ui.column({ background: CANVAS_BG, heightViewport: 1 }, []),
        ui.align({
          alignment: 'center',
          child: ui.column({
            gap: 8,
            padding: 18,
            width: panelWidth,
            cross: 'center',
            background: SURFACE_BG,
            borderColor: BORDER_COLOR,
            borderWidth: 1,
            cornerRadius: 14,
            shadow: true,
          }, [
            ui.text({
              content: error.value ? 'Could not load the graph' : data?.query ? 'No matching pages' : 'No connected pages',
              size: 15,
              weight: 700,
              color: TEXT_COLOR,
              align: 'center',
            }),
            ui.text({
              content: error.value || (data?.query ? 'Try another title or clear the filter.' : 'Link two pages in Logseq to see how they connect.'),
              size: 12,
              color: error.value ? ERROR_COLOR : MUTED_COLOR,
              align: 'center',
              lineHeight: 17,
            }),
            ...(error.value
              ? [ui.button({ label: 'Retry', variant: 'primary', onPress: () => void refresh({ allowAutoFallback: false }) })]
              : data?.query
                ? [ui.button({ label: 'Clear filter', variant: 'primary', onPress: clearFilter })]
                : mode.value === 'local'
                  ? [ui.button({
                      label: 'Explore global graph',
                      variant: 'primary',
                      onPress: () => {
                        mode.value = 'global'
                        fallbackNotice.value = ''
                        return refresh({ allowAutoFallback: false })
                      },
                    })]
                  : []),
          ]),
        }),
        toolbarOverlay,
      ])
    }

    const statusPill = !narrow && statusSummary ? ui.align({
      alignment: 'bottom-trailing',
      child: ui.column({ padding: 12 }, [
        ui.row({
          paddingHorizontal: 10,
          paddingVertical: 6,
          background: SURFACE_BG,
          borderColor: BORDER_COLOR,
          borderWidth: 1,
          cornerRadius: 10,
          shadow: true,
        }, [
          ui.text({ content: statusSummary, size: 11, color: error.value ? ERROR_COLOR : MUTED_COLOR, lineHeight: 14 }),
        ]),
      ]),
    }) : null

    return ui.overlay([
      ui.canvas({
        children,
        background: CANVAS_BG,
        offsetX: viewport.offsetX,
        offsetY: viewport.offsetY,
        scale: viewport.scale,
        panEnabled: true,
        ...(hostCanvasZoom ? { zoomEnabled: true } : { onWheel: zoomAt }),
        onPointer: canvasPointer,
        onViewport: (args) => {
          const next = args as { offsetX?: number; offsetY?: number; scale?: number } | null
          if (!next || typeof next.offsetX !== 'number') return
          viewport.offsetX = next.offsetX
          viewport.offsetY = next.offsetY ?? viewport.offsetY
          viewport.scale = next.scale ?? viewport.scale
          const bucket = viewport.scale >= 1.15 ? 2 : viewport.scale >= 0.7 ? 1 : 0
          if (zoomBucket.value !== bucket) zoomBucket.value = bucket
        },
      }),
      toolbarOverlay,
      ui.align({ alignment: 'bottom-leading', child: ui.column({ padding: 12 }, [detailCard]) }),
      ...(statusPill ? [statusPill] : []),
    ])
  })

  async function openGraph(): Promise<void> {
    pinnedCenter.value = null
    mode.value = 'local'
    try {
      const snap = await logseq.Workspace.snapshot()
      let existingPaneId: string | null = null
      for (const tab of snap.tabs ?? []) {
        for (const pane of tab.panes ?? []) {
          if (pane.title === 'Graph View' || pane.id.includes('graph-view')) {
            existingPaneId = pane.id
            break
          }
        }
        if (existingPaneId) break
      }
      if (existingPaneId) {
        await logseq.Workspace.focusPane(existingPaneId)
      } else {
        await logseq.Workspace.openPane('main')
      }
    } catch {
      /* Older hosts or minimal test harnesses without Workspace commands. */
    }
    await refresh({ allowAutoFallback: true })
  }

  await logseq.App.registerToolbarItem(
    { key: 'graph-view', label: 'Open graph view', icon: 'hierarchy' },
    openGraph
  )
  await logseq.App.registerShortcut(
    { key: 'graph-view-open', label: 'Open graph view', binding: 'ctrl+alt+g' },
    openGraph
  )
  await logseq.App.registerCommandPalette(
    { key: 'graph-view-palette', label: 'Graph View: open graph explorer' },
    openGraph
  )
  logseq.DB.onChanged(() => {
    firstHopSnapshot = null
  })
  logseq.App.onGraphChanged(() => {
    firstHopSnapshot = null
    pinnedCenter.value = null
    if (model.value) void refresh({ allowAutoFallback: true })
  })
})
