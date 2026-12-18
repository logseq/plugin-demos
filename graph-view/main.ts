import { logseq, ui } from '@logseq/libs'

/* A local-first graph explorer designed for the portable host canvas. The
   implementation deliberately caps and ranks graph data before layout: the
   declarative canvas has object serialization cost, so stable relationships
   and selective detail are preferable to a full-vault hairball. */

type RawEdge = [string, string, string, string]

type GraphNode = {
  id: string
  title: string
  degree: number
  x: number
  y: number
  radius: number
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

const MAX_NODES = 180
const MAX_EDGES = 540
const MAX_ACTIVE_LABELS = 24
const LOCAL_EXPANSION_LIMIT = 80
const FIT_WIDTH = 1120
const FIT_HEIGHT = 680
const EDGE_QUERY_PREFIX = `[:find ?st ?su ?tt ?tu
  :where
  [?b :block/page ?sp]
  [?b :block/refs ?tp]
  [?sp :block/name ?sn]
  [?tp :block/name ?tn]
  [?sp :block/title ?st]
  [?sp :block/uuid ?su]
  [?tp :block/title ?tt]
  [?tp :block/uuid ?tu]`
const EDGE_QUERY_SUFFIX = ']'
const UUID_PATTERN = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/
const EDGE_COLOR = '#334155'
const EDGE_ACTIVE = '#60a5fa'
const NODE_COLOR = '#38bdf8'
const NODE_NEIGHBOR = '#a78bfa'
const NODE_CENTER = '#fbbf24'
const TEXT_COLOR = '#e2e8f0'
const MUTED_COLOR = '#94a3b8'
const BACKGROUND = '#020617'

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

function layoutGraph(ids: string[], degrees: Record<string, number>, edges: GraphEdge[], centerId: string): GraphNode[] {
  const count = ids.length
  const random = randomFactory(hashSeed(ids.join('|')))
  const initialRadius = 130 + Math.sqrt(count) * 18
  const indexById = new Map<string, number>()
  const x = new Float64Array(count)
  const y = new Float64Array(count)
  const vx = new Float64Array(count)
  const vy = new Float64Array(count)
  ids.forEach((id, index) => {
    indexById.set(id, index)
    const angle = (Math.PI * 2 * index) / Math.max(1, count)
    const jitter = (random() - 0.5) * 40
    x[index] = id === centerId ? 0 : Math.cos(angle) * (initialRadius + jitter)
    y[index] = id === centerId ? 0 : Math.sin(angle) * (initialRadius + jitter)
  })

  const ticks = count <= 80 ? 120 : 80
  const centerIndex = indexById.get(centerId) ?? -1
  const linkDistance = 135

  for (let tick = 0; tick < ticks; tick += 1) {
    const cooling = 1 - tick / ticks
    for (let a = 0; a < count; a += 1) {
      for (let b = a + 1; b < count; b += 1) {
        let dx = x[a] - x[b]
        let dy = y[a] - y[b]
        let distanceSquared = dx * dx + dy * dy
        if (distanceSquared < 1) {
          dx = (random() - 0.5) * 2
          dy = (random() - 0.5) * 2
          distanceSquared = dx * dx + dy * dy + 0.01
        }
        const distance = Math.sqrt(distanceSquared)
        const force = Math.min(8, 1650 / distanceSquared) * cooling
        const fx = (dx / distance) * force
        const fy = (dy / distance) * force
        if (a !== centerIndex) {
          vx[a] += fx
          vy[a] += fy
        }
        if (b !== centerIndex) {
          vx[b] -= fx
          vy[b] -= fy
        }
      }
    }

    for (const edge of edges) {
      const source = indexById.get(edge.source)
      const target = indexById.get(edge.target)
      if (source === undefined || target === undefined) continue
      const dx = x[target] - x[source]
      const dy = y[target] - y[source]
      const distance = Math.max(1, Math.sqrt(dx * dx + dy * dy))
      const force = (distance - linkDistance) * 0.018 * cooling
      const fx = (dx / distance) * force
      const fy = (dy / distance) * force
      if (source !== centerIndex) {
        vx[source] += fx
        vy[source] += fy
      }
      if (target !== centerIndex) {
        vx[target] -= fx
        vy[target] -= fy
      }
    }

    for (let index = 0; index < count; index += 1) {
      vx[index] = (vx[index] - x[index] * 0.006 * cooling) * 0.78
      vy[index] = (vy[index] - y[index] * 0.006 * cooling) * 0.78
      if (index === centerIndex) {
        x[index] = 0
        y[index] = 0
        vx[index] = 0
        vy[index] = 0
      } else {
        x[index] += Math.max(-18, Math.min(18, vx[index]))
        y[index] += Math.max(-18, Math.min(18, vy[index]))
      }
    }
  }

  return ids.map((id, index) => ({
    id,
    title: id,
    degree: degrees[id] ?? 0,
    x: x[index],
    y: y[index],
    radius: 5 + Math.min(10, Math.sqrt(degrees[id] ?? 0) * 2.2),
  }))
}

function buildModel(rows: RawEdge[], centerId: string, centerTitle: string, mode: 'local' | 'global', depth: 1 | 2, query: string): GraphModel {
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

  const allEdges = [...unique.values()]
  const adjacency = new Map<string, string[]>()
  for (const edge of allEdges) {
    if (!adjacency.has(edge.source)) adjacency.set(edge.source, [])
    if (!adjacency.has(edge.target)) adjacency.set(edge.target, [])
    adjacency.get(edge.source)!.push(edge.target)
    adjacency.get(edge.target)!.push(edge.source)
  }

  let candidateIds = new Set<string>()
  if (mode === 'local') {
    candidateIds.add(centerId)
    let frontier = [centerId]
    for (let level = 0; level < depth; level += 1) {
      const next: string[] = []
      for (const id of frontier) {
        for (const neighbor of adjacency.get(id) ?? []) {
          if (!candidateIds.has(neighbor)) {
            candidateIds.add(neighbor)
            next.push(neighbor)
          }
        }
      }
      frontier = next
    }
  } else {
    for (const id of Object.keys(titles)) candidateIds.add(id)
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
  let selected = [...candidateIds]
  if (selected.length > MAX_NODES) {
    selected.sort((a, b) => {
      if (a === centerId) return -1
      if (b === centerId) return 1
      return (degrees[b] ?? 0) - (degrees[a] ?? 0) || (titles[a] ?? '').localeCompare(titles[b] ?? '')
    })
    selected = selected.slice(0, MAX_NODES)
  }
  const selectedSet = new Set(selected)
  let visibleEdges = allEdges.filter((edge) => selectedSet.has(edge.source) && selectedSet.has(edge.target))
  const totalVisibleEdgeCount = visibleEdges.length
  if (visibleEdges.length > MAX_EDGES) {
    const strength = new Map<string, number>()
    visibleEdges.forEach((edge, index) => {
      strength.set(edge.id, (degrees[edge.source] ?? 0) + (degrees[edge.target] ?? 0) - index * 0.0001)
    })
    visibleEdges.sort((a, b) => (strength.get(b.id) ?? 0) - (strength.get(a.id) ?? 0))
    visibleEdges = visibleEdges.slice(0, MAX_EDGES)
  }

  const nodes = layoutGraph(selected, degrees, visibleEdges, centerId)
  for (const node of nodes) node.title = titles[node.id] ?? node.id
  return {
    nodes,
    edges: visibleEdges,
    centerId,
    totalNodes: totalCandidateCount,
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
  const hovered = logseq.state<string | null>(null)
  const zoomBucket = logseq.state(1)
  const viewVersion = logseq.state(0)
  const viewport = { offsetX: 180, offsetY: 80, scale: 1 }
  const hostViewport = { width: FIT_WIDTH, height: FIT_HEIGHT }
  let pointerDown: { x: number; y: number; id: string | null } | null = null

  async function syncHostViewport(): Promise<void> {
    try {
      const info = await logseq.App.getHostInfo()
      const host = (info as any)?.viewport
      if (typeof host?.width === 'number' && host.width > 0) hostViewport.width = host.width
      if (typeof host?.height === 'number' && host.height > 0) hostViewport.height = host.height
    } catch {
      /* Older hosts do not project viewport dimensions yet. */
    }
  }

  function normalizeRows(rows: unknown): RawEdge[] {
    return (Array.isArray(rows) ? rows : []).filter((row): row is RawEdge =>
      Array.isArray(row) && row.length >= 4 && row.every((value) => typeof value === 'string')
    ) as RawEdge[]
  }

  function scopedEdgeQuery(ids: string[], mode: 'either' | 'both'): string | null {
    const valid = [...new Set(ids.filter((id) => UUID_PATTERN.test(id)))]
    if (!valid.length) return null
    const literals = valid.map((id) => `#uuid "${id}"`).join(' ')
    const predicate = mode === 'both'
      ? `[(contains? ?ids ?su)]
        [(contains? ?ids ?tu)]`
      : `(or-join [?su ?tu ?ids]
        [(contains? ?ids ?su)]
        [(contains? ?ids ?tu)])`
    return `${EDGE_QUERY_PREFIX}
      [(ground #{${literals}}) ?ids]
      ${predicate}${EDGE_QUERY_SUFFIX}`
  }

  async function queryEdges(queryText: string): Promise<RawEdge[]> {
    return normalizeRows(await logseq.DB.q(queryText))
  }

  async function queryScopedEdges(ids: string[], mode: 'either' | 'both'): Promise<RawEdge[]> {
    const queryText = scopedEdgeQuery(ids, mode)
    return queryText ? queryEdges(queryText) : []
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

  function rankedCandidateIds(rows: RawEdge[], centerId: string, titles: Map<string, string>): string[] {
    const degrees = new Map<string, number>()
    for (const row of rows) {
      degrees.set(row[1], (degrees.get(row[1]) ?? 0) + 1)
      degrees.set(row[3], (degrees.get(row[3]) ?? 0) + 1)
    }
    return [...degrees.keys()].sort((a, b) => {
      if (a === centerId) return -1
      if (b === centerId) return 1
      return (degrees.get(b) ?? 0) - (degrees.get(a) ?? 0) ||
        (titles.get(a) ?? a).localeCompare(titles.get(b) ?? b) || a.localeCompare(b)
    })
  }

  async function localEdgeRows(centerId: string, localDepth: 1 | 2): Promise<RawEdge[]> {
    const firstRows = await queryScopedEdges([centerId], 'either')
    if (!firstRows.length) return firstRows
    const direct = directNeighbors(firstRows, centerId)
    const depthOneIds = [centerId, ...direct.slice(0, MAX_NODES - 1).map((neighbor) => neighbor.id)]
    const depthOneRows = await queryScopedEdges(depthOneIds, 'both')
    if (localDepth === 1) return mergeRows(firstRows, depthOneRows)

    const expansionIds = [centerId, ...direct.slice(0, LOCAL_EXPANSION_LIMIT).map((neighbor) => neighbor.id)]
    const touchingRows = await queryScopedEdges(expansionIds, 'either')
    const titles = new Map<string, string>()
    for (const row of touchingRows) {
      titles.set(row[1], row[0] || row[1])
      titles.set(row[3], row[2] || row[3])
    }
    const selectedIds = rankedCandidateIds(touchingRows, centerId, titles).slice(0, MAX_NODES)
    const selectedRows = await queryScopedEdges(selectedIds, 'both')
    return mergeRows(firstRows, touchingRows, selectedRows)
  }

  async function refresh(): Promise<void> {
    if (loading.value) return
    loading.value = true
    error.value = ''
    try {
      let current = (await logseq.Editor.getCurrentPage()) as any
      const containerId = current?.page?.id
      if (containerId !== undefined && containerId !== null) {
        current = (await logseq.Editor.getPage(containerId)) as any
      }
      const centerId = text(current?.uuid) || text(current?.name) || text(current?.title)
      const centerTitle = text(current?.title) || text(current?.originalName) || text(current?.name) || 'Current page'
      const edges = mode.value === 'global'
        ? await queryEdges(`${EDGE_QUERY_PREFIX}${EDGE_QUERY_SUFFIX}`)
        : await localEdgeRows(centerId, depth.value)
      const chosenCenter = centerId || edges[0]?.[1] || ''
      model.value = buildModel(edges, chosenCenter, centerTitle, mode.value, depth.value, query.value)
      await syncHostViewport()
      fit(false)
    } catch (cause) {
      error.value = cause instanceof Error ? cause.message : String(cause)
    } finally {
      loading.value = false
    }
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
    const width = Math.max(120, maxX - minX + 180)
    const height = Math.max(120, maxY - minY + 140)
    const scale = Math.max(0.25, Math.min(1.8, Math.min(hostViewport.width / width, hostViewport.height / height)))
    viewport.scale = scale
    viewport.offsetX = 70 + (hostViewport.width - width * scale) / 2 - minX * scale
    viewport.offsetY = 70 + (hostViewport.height - height * scale) / 2 - minY * scale
    zoomBucket.value = viewport.scale >= 1.15 ? 2 : viewport.scale >= 0.7 ? 1 : 0
    if (notify) viewVersion.value += 1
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
      const next = hit?.id ?? null
      if (hovered.value !== next) hovered.value = next
      return
    }
    if (event.type === 'up' && pointerDown) {
      const moved = Math.hypot(event.x - pointerDown.x, event.y - pointerDown.y)
      const target = hit?.id ?? null
      const pressed = pointerDown.id
      pointerDown = null
      if (moved < 7 && target && target === pressed) {
        void logseq.UI.setPopupVisible('main', false).then(() =>
          logseq.App.navigate({ kind: 'page', uuid: target })
        )
      }
    }
  }

  function zoomAt(args: unknown): void {
    const wheel = args as { x?: number; y?: number; deltaY?: number } | null
    if (!wheel || typeof wheel.deltaY !== 'number') return
    const oldScale = viewport.scale
    const nextScale = Math.min(3.2, Math.max(0.25, oldScale * Math.exp(wheel.deltaY * 0.0015)))
    if (Math.abs(nextScale - oldScale) < 0.0001) return
    const wx = typeof wheel.x === 'number' ? wheel.x : 0
    const wy = typeof wheel.y === 'number' ? wheel.y : 0
    const sx = viewport.offsetX + wx * oldScale
    const sy = viewport.offsetY + wy * oldScale
    viewport.scale = nextScale
    viewport.offsetX = sx - wx * nextScale
    viewport.offsetY = sy - wy * nextScale
    const bucket = nextScale >= 1.15 ? 2 : nextScale >= 0.7 ? 1 : 0
    if (zoomBucket.value !== bucket) zoomBucket.value = bucket
    else viewVersion.value += 1
  }

  await logseq.UI.popup({ key: 'main', title: 'Graph View', width: 1, height: 1, chrome: 'frameless' }, () => {
    void viewVersion.value
    const data = model.value
    const children: unknown[] = []
    const adjacency = new Map<string, Set<string>>()
    if (data) {
      for (const edge of data.edges) {
        if (!adjacency.has(edge.source)) adjacency.set(edge.source, new Set())
        if (!adjacency.has(edge.target)) adjacency.set(edge.target, new Set())
        adjacency.get(edge.source)!.add(edge.target)
        adjacency.get(edge.target)!.add(edge.source)
      }
      const nodeById = new Map(data.nodes.map((node) => [node.id, node]))
      const normalCommands: Array<{ type: 'move' | 'line'; x: number; y: number }> = []
      const activeCommands: Array<{ type: 'move' | 'line'; x: number; y: number }> = []
      let batchIndex = 0
      const flushCommands = (commands: Array<{ type: 'move' | 'line'; x: number; y: number }>, stroke: string, strokeWidth: number, prefix: string) => {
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
      const active = hovered.value
      const activeNeighbors = active ? adjacency.get(active) ?? new Set<string>() : new Set<string>()
      const showAllLabels = zoomBucket.value >= 2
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
      const showNeighborLabels = activeNeighbors.size <= MAX_ACTIVE_LABELS
      for (const node of data.nodes) {
        const isCenter = node.id === data.centerId
        const isActive = node.id === active
        const isNeighbor = active !== null && activeNeighbors.has(node.id)
        const dimmed = active !== null && !isActive && !isNeighbor
        const showLabel = showAllLabels || isCenter || isActive || (isNeighbor && showNeighborLabels) || node.degree >= 5
        const fill = isCenter ? NODE_CENTER : isActive ? EDGE_ACTIVE : isNeighbor ? NODE_NEIGHBOR : NODE_COLOR
        const labelColor = dimmed ? '#475569' : TEXT_COLOR
        const diameter = Math.max(2, Math.round(node.radius * 2))
        children.push(ui.positioned({
          key: `node-${node.id}`,
          x: node.x - diameter / 2,
          y: node.y - diameter / 2,
          child: ui.circle({
            diameter,
            fill,
            stroke: isActive ? '#f8fafc' : '#0f172a',
            strokeWidth: isActive ? 2 : 1,
          }),
        }))
        if (showLabel) {
          const label = clipTitle(node.title)
          const estimatedWidth = Math.max(24, Array.from(label).length * 7)
          const centerNode = data.nodes.find((candidate) => candidate.id === data.centerId)
          const placeLeft = centerNode ? node.x < centerNode.x : false
          children.push(ui.positioned({
            key: `label-${node.id}`,
            x: isCenter ? node.x - estimatedWidth / 2 : placeLeft ? node.x - node.radius - 8 - estimatedWidth : node.x + node.radius + 8,
            y: isCenter ? node.y + node.radius + 8 : node.y - 9,
            child: ui.text({ content: label, size: isCenter ? 14 : 12, weight: isCenter || isActive ? 700 : 500, color: labelColor, lineHeight: 16 }),
          }))
        }
      }
    }

    const header = ui.column({ gap: 8, padding: 12, background: '#020617' }, [
      ui.row({ gap: 8, cross: 'center', flexWrap: true }, [
        ui.text({ content: 'Graph View', size: 18, weight: 700, color: TEXT_COLOR, lineHeight: 24 }),
        ui.button({
          label: mode.value === 'local' ? 'Neighborhood' : 'Global ranked',
          variant: 'outline',
          onPress: () => {
            mode.value = mode.value === 'local' ? 'global' : 'local'
            void refresh()
          },
        }),
        ui.button({
          label: `Depth ${depth.value}`,
          variant: 'outline',
          onPress: () => {
            depth.value = depth.value === 1 ? 2 : 1
            if (mode.value === 'local') void refresh()
          },
        }),
        ui.input({
          value: query.value,
          placeholder: 'Filter titles…',
          onChange: (args: any) => {
            query.value = String(args?.value ?? '')
          },
          onSubmit: () => void refresh(),
        }),
        ui.button({ label: loading.value ? 'Loading…' : 'Apply', variant: 'primary', onPress: () => void refresh() }),
        ui.button({ label: 'Fit', variant: 'outline', onPress: () => void syncHostViewport().then(() => fit()) }),
        ui.button({ label: 'Close', variant: 'outline', onPress: () => void logseq.UI.setPopupVisible('main', false) }),
      ]),
      ui.text({
        content: error.value || (data
          ? `${data.nodes.length}/${data.totalNodes} nodes · ${data.edges.length}/${data.totalEdges} links${data.truncated ? ' · ranked cap applied' : ''} · click a node to open it`
          : loading.value ? 'Loading graph relationships…' : 'Open from a page to explore its local graph.'),
        size: 12,
        color: error.value ? '#fca5a5' : MUTED_COLOR,
        lineHeight: 16,
      }),
    ])

    if (!data || data.nodes.length === 0) {
      return ui.overlay([
        ui.column({ background: BACKGROUND, heightViewport: 1 }, []),
        ui.align({ alignment: 'top-leading', child: header }),
      ])
    }

    return ui.overlay([
      ui.canvas({
        children,
        background: BACKGROUND,
        offsetX: viewport.offsetX,
        offsetY: viewport.offsetY,
        scale: viewport.scale,
        panEnabled: true,
        onPointer: canvasPointer,
        onWheel: zoomAt,
        onViewport: (args) => {
          const next = args as { offsetX?: number; offsetY?: number; scale?: number } | null
          if (!next || typeof next.offsetX !== 'number') return
          viewport.offsetX = next.offsetX
          viewport.offsetY = next.offsetY ?? viewport.offsetY
          viewport.scale = next.scale ?? viewport.scale
        },
      }),
      ui.align({ alignment: 'top-leading', child: header }),
    ])
  })

  async function openGraph(): Promise<void> {
    await logseq.UI.setPopupVisible('main', true)
    await refresh()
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
  logseq.App.onGraphChanged(() => {
    if (model.value) void refresh()
  })
})
