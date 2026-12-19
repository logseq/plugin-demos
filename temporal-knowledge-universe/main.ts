import { logseq, ui } from '@logseq/libs'

type RawEdge = [sourceTitle: string, sourceUuid: string, targetTitle: string, targetUuid: string]
type PageMeta = {
  uuid: string
  name?: string
  title?: string
  createdAt?: number
  updatedAt?: number
  journalDay?: number
  type?: string
}

type UniverseNode = {
  id: string
  title: string
  cluster: string
  color: string
  createdAt: number
  updatedAt: number
  degree: number
  journal: boolean
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
}

type UniverseEdge = {
  source: string
  target: string
}

type Universe = {
  nodes: UniverseNode[]
  edges: UniverseEdge[]
  totalPages: number
  totalEdges: number
  minTime: number
  maxTime: number
  clusters: Array<{ key: string; color: string; count: number }>
}

type ProjectedNode = UniverseNode & {
  sx: number
  sy: number
  scale: number
  radius: number
}

const EDGE_QUERY = `[:find ?st ?su ?tt ?tu
  :where
  [?b :block/page ?sp]
  [?b :block/refs ?tp]
  [?sp :block/title ?st]
  [?sp :block/uuid ?su]
  [?tp :block/title ?tt]
  [?tp :block/uuid ?tu]]`

const MAX_NODES = 60
const MAX_EDGES = 120
const CLUSTER_COLORS = ['#38bdf8', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#22d3ee', '#c084fc', '#f97316']
const BACKGROUND = '#020617'
const PANEL = '#0f172ae8'
const LINE = '#334155'
const INK = '#e2e8f0'
const MUTED = '#94a3b8'
const EDGE = '#1e3a5f'
const ACTIVE = '#f8fafc'
const JOURNAL = '#f59e0b'

function normalizeRows(rows: unknown): RawEdge[] {
  return (Array.isArray(rows) ? rows : []).filter((row): row is RawEdge =>
    Array.isArray(row) && row.length >= 4 && row.every((value) => typeof value === 'string')
  ) as RawEdge[]
}

function clip(value: string, length = 28): string {
  const characters = Array.from(value)
  return characters.length > length ? `${characters.slice(0, Math.max(1, length - 1)).join('')}…` : value
}

function hashText(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function timeValue(page: PageMeta): number {
  const created = typeof page.createdAt === 'number' && Number.isFinite(page.createdAt) ? page.createdAt : 0
  const updated = typeof page.updatedAt === 'number' && Number.isFinite(page.updatedAt) ? page.updatedAt : 0
  return created > 1000000000 ? created : updated > 1000000000 ? updated : 0
}

function isJournal(page: PageMeta): boolean {
  const text = `${page.title ?? ''} ${page.name ?? ''}`
  return page.type === 'journal' || /\d{1,2}(st|nd|rd|th), \d{4}/i.test(text) || /^\d{4}[-_]\d{2}[-_]\d{2}/.test(text)
}

function tokenKey(title: string): string {
  const lower = title.toLowerCase()
  if (lower.includes('/')) {
    const root = lower.split('/')[0].replace(/[^\p{L}\p{N}]+/gu, '')
    if (root.length >= 2) return root
  }
  const stop = new Set(['the', 'and', 'for', 'with', 'notes', 'note', 'page'])
  for (const token of lower.split(/[^\p{L}\p{N}]+/gu)) {
    if (token.length >= 3 && !stop.has(token)) return token
  }
  return 'notes'
}

function errorText(error: unknown): string {
  return error instanceof Error && error.message ? error.message : String(error ?? 'unknown error')
}

function dateLabel(value: number): string {
  if (!value) return 'unknown time'
  try {
    return new Date(value).toISOString().slice(0, 10)
  } catch {
    return 'unknown time'
  }
}

void logseq.ready(async () => {
  const model = logseq.state<Universe | null>(null)
  const loading = logseq.state(false)
  const status = logseq.state('Scan the graph to build its temporal constellation.')
  const timeRatio = logseq.state(1)
  const rotX = logseq.state(-0.38)
  const rotY = logseq.state(0.58)
  const selectedId = logseq.state<string | null>(null)
  const viewVersion = logseq.state(0)
  const hostViewport = { width: 1280, height: 820 }
  let pickTargets: ProjectedNode[] = []
  let pointerStart: {
    x: number
    y: number
    rotX: number
    rotY: number
    nodeId: string | null
    mode: 'rotate' | 'timeline' | 'node'
    moved: boolean
  } | null = null
  let pointerMoves = 0

  async function syncHostViewport(): Promise<void> {
    try {
      const info = await logseq.App.getHostInfo()
      const viewport = (info as any)?.viewport
      if (typeof viewport?.width === 'number' && viewport.width > 0) hostViewport.width = viewport.width
      if (typeof viewport?.height === 'number' && viewport.height > 0) hostViewport.height = viewport.height
    } catch {
      /* Older hosts do not project viewport dimensions. */
    }
  }

  function metrics(): { width: number; height: number; universeWidth: number; centerX: number; centerY: number; timelineY: number; railStart: number; railEnd: number } {
    const width = Math.max(760, Math.round(hostViewport.width))
    const height = Math.max(280, Math.round(hostViewport.height))
    const panelWidth = width < 980 ? 224 : 286
    const universeWidth = Math.max(420, width - panelWidth - 24)
    return {
      width,
      height,
      universeWidth,
      centerX: Math.round(universeWidth / 2),
      centerY: Math.round((height - 96) / 2 + 16),
      timelineY: height - 110,
      railStart: 42,
      railEnd: Math.max(160, universeWidth - 56),
    }
  }

  function assignClusters(nodes: UniverseNode[], edges: UniverseEdge[]): Array<{ key: string; color: string; count: number }> {
    const byId = new Map(nodes.map((node) => [node.id, node]))
    const neighbors = new Map<string, string[]>()
    for (const edge of edges) {
      if (!neighbors.has(edge.source)) neighbors.set(edge.source, [])
      if (!neighbors.has(edge.target)) neighbors.set(edge.target, [])
      neighbors.get(edge.source)!.push(edge.target)
      neighbors.get(edge.target)!.push(edge.source)
    }
    for (let iteration = 0; iteration < 3; iteration += 1) {
      let changed = false
      for (const node of nodes) {
        const counts = new Map<string, number>()
        for (const id of neighbors.get(node.id) ?? []) {
          const other = byId.get(id)
          if (!other) continue
          counts.set(other.cluster, (counts.get(other.cluster) ?? 0) + 1)
        }
        const best = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]
        if (best && best[1] >= 2 && best[0] !== node.cluster) {
          node.cluster = best[0]
          changed = true
        }
      }
      if (!changed) break
    }
    const counts = new Map<string, number>()
    for (const node of nodes) counts.set(node.cluster, (counts.get(node.cluster) ?? 0) + 1)
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 7).map(([key]) => key)
    const accepted = new Set(top)
    for (const node of nodes) {
      if (!accepted.has(node.cluster)) node.cluster = 'deep field'
    }
    const finalCounts = new Map<string, number>()
    for (const node of nodes) finalCounts.set(node.cluster, (finalCounts.get(node.cluster) ?? 0) + 1)
    const keys = [...finalCounts.keys()].sort((a, b) => (finalCounts.get(b) ?? 0) - (finalCounts.get(a) ?? 0) || a.localeCompare(b))
    const info = keys.map((key, index) => ({ key, color: CLUSTER_COLORS[index % CLUSTER_COLORS.length], count: finalCounts.get(key) ?? 0 }))
    const colors = new Map(info.map((entry) => [entry.key, entry.color]))
    for (const node of nodes) node.color = colors.get(node.cluster) ?? CLUSTER_COLORS[0]
    return info
  }

  function simulate(nodes: UniverseNode[], edges: UniverseEdge[], clusters: Array<{ key: string }>): void {
    const centerByCluster = new Map<string, { x: number; y: number; z: number }>()
    clusters.forEach((cluster, index) => {
      const angle = index * 2.399963 + 0.4
      const height = clusters.length <= 1 ? 0 : (index / (clusters.length - 1)) * 2 - 1
      const ring = Math.sqrt(Math.max(0, 1 - height * height))
      centerByCluster.set(cluster.key, {
        x: Math.cos(angle) * ring * 210,
        y: height * 145,
        z: Math.sin(angle) * ring * 210,
      })
    })
    for (const node of nodes) {
      const center = centerByCluster.get(node.cluster) ?? { x: 0, y: 0, z: 0 }
      const seed = hashText(node.id)
      const angle = (seed % 628) / 100
      const radial = 24 + (seed % 71)
      node.x = center.x + Math.cos(angle) * radial
      node.y = center.y + (((seed >>> 8) % 101) - 50)
      node.z = center.z + Math.sin(angle) * radial
      node.vx = 0
      node.vy = 0
      node.vz = 0
    }
    const edgeIndex = edges.map((edge) => {
      return [nodes.findIndex((node) => node.id === edge.source), nodes.findIndex((node) => node.id === edge.target)] as const
    }).filter(([a, b]) => a >= 0 && b >= 0)
    for (let step = 0; step < 78; step += 1) {
      const cooling = 1 - step / 92
      for (let a = 0; a < nodes.length; a += 1) {
        for (let b = a + 1; b < nodes.length; b += 1) {
          const first = nodes[a]
          const second = nodes[b]
          let dx = first.x - second.x
          let dy = first.y - second.y
          let dz = first.z - second.z
          let dist2 = dx * dx + dy * dy + dz * dz
          if (dist2 < 4) {
            dx = 1
            dy = 0.5
            dz = 0.25
            dist2 = 4
          }
          const dist = Math.sqrt(dist2)
          const force = Math.min(9, (2350 / dist2) * cooling)
          const fx = (dx / dist) * force
          const fy = (dy / dist) * force
          const fz = (dz / dist) * force
          first.vx += fx
          first.vy += fy
          first.vz += fz
          second.vx -= fx
          second.vy -= fy
          second.vz -= fz
        }
      }
      for (const [a, b] of edgeIndex) {
        const first = nodes[a]
        const second = nodes[b]
        const dx = second.x - first.x
        const dy = second.y - first.y
        const dz = second.z - first.z
        const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy + dz * dz))
        const force = (dist - 104) * 0.014 * cooling
        const fx = (dx / dist) * force
        const fy = (dy / dist) * force
        const fz = (dz / dist) * force
        first.vx += fx
        first.vy += fy
        first.vz += fz
        second.vx -= fx
        second.vy -= fy
        second.vz -= fz
      }
      for (const node of nodes) {
        const center = centerByCluster.get(node.cluster) ?? { x: 0, y: 0, z: 0 }
        node.vx += (center.x - node.x) * 0.006 * cooling - node.x * 0.0015
        node.vy += (center.y - node.y) * 0.006 * cooling - node.y * 0.0015
        node.vz += (center.z - node.z) * 0.006 * cooling - node.z * 0.0015
        node.x += node.vx * 0.58
        node.y += node.vy * 0.58
        node.z += node.vz * 0.58
        node.vx *= 0.62
        node.vy *= 0.62
        node.vz *= 0.62
      }
    }
  }

  async function scan(): Promise<void> {
    if (loading.value) return
    loading.value = true
    status.value = 'Measuring relationships, clusters, and page times…'
    try {
      await syncHostViewport()
      const allPages = ((await logseq.Editor.getAllPages()) as PageMeta[])
        .filter((page) => page?.uuid && (page.title || page.name))
      const rows = normalizeRows(await logseq.DB.q(EDGE_QUERY))
      const validIds = new Set(allPages.map((page) => page.uuid))
      const degrees = new Map<string, number>()
      const pairKeys = new Set<string>()
      const rawEdges: UniverseEdge[] = []
      for (const row of rows) {
        const [, source, , target] = row
        if (!validIds.has(source) || !validIds.has(target) || source === target) continue
        const key = source < target ? `${source}|${target}` : `${target}|${source}`
        if (pairKeys.has(key)) continue
        pairKeys.add(key)
        rawEdges.push({ source, target })
        degrees.set(source, (degrees.get(source) ?? 0) + 1)
        degrees.set(target, (degrees.get(target) ?? 0) + 1)
      }
      const ranked = [...allPages].sort((a, b) =>
        (degrees.get(b.uuid) ?? 0) - (degrees.get(a.uuid) ?? 0)
        || timeValue(b) - timeValue(a)
        || String(a.title ?? a.name).localeCompare(String(b.title ?? b.name))
      ).slice(0, MAX_NODES)
      const chosen = new Set(ranked.map((page) => page.uuid))
      const edges = rawEdges.filter((edge) => chosen.has(edge.source) && chosen.has(edge.target)).slice(0, MAX_EDGES)
      const chosenDegrees = new Map<string, number>()
      for (const edge of edges) {
        chosenDegrees.set(edge.source, (chosenDegrees.get(edge.source) ?? 0) + 1)
        chosenDegrees.set(edge.target, (chosenDegrees.get(edge.target) ?? 0) + 1)
      }
      const times = ranked.map(timeValue).filter((value) => value > 0).sort((a, b) => a - b)
      const minTime = times[0] ?? 0
      const maxTime = times[times.length - 1] ?? minTime
      const fallbackStep = minTime && maxTime > minTime ? (maxTime - minTime) / Math.max(1, ranked.length) : 86400000
      const nodes: UniverseNode[] = ranked.map((page, index) => ({
        id: page.uuid,
        title: String(page.title ?? page.name ?? 'Untitled'),
        cluster: tokenKey(String(page.title ?? page.name ?? 'notes')),
        color: CLUSTER_COLORS[0],
        createdAt: timeValue(page) || (minTime ? minTime + index * fallbackStep : index * fallbackStep),
        updatedAt: typeof page.updatedAt === 'number' ? page.updatedAt : 0,
        degree: chosenDegrees.get(page.uuid) ?? 0,
        journal: isJournal(page),
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
      }))
      const clusters = assignClusters(nodes, edges)
      simulate(nodes, edges, clusters)
      const actualTimes = nodes.map((node) => node.createdAt).sort((a, b) => a - b)
      model.value = {
        nodes,
        edges,
        totalPages: allPages.length,
        totalEdges: rawEdges.length,
        minTime: actualTimes[0] ?? 0,
        maxTime: actualTimes[actualTimes.length - 1] ?? 0,
        clusters,
      }
      selectedId.value = nodes.find((node) => node.degree > 0)?.id ?? nodes[0]?.id ?? null
      status.value = `Mapped ${nodes.length}/${allPages.length} pages into ${clusters.length} galaxies. Drag to rotate; drag the time rail to travel.`
    } catch (error) {
      status.value = `Universe scan failed: ${errorText(error)}`
    } finally {
      loading.value = false
    }
  }

  function rotateProject(node: UniverseNode, centerX: number, centerY: number): ProjectedNode {
    const cy = Math.cos(rotY.value)
    const sy = Math.sin(rotY.value)
    const cx = Math.cos(rotX.value)
    const sx = Math.sin(rotX.value)
    const x1 = node.x * cy + node.z * sy
    const z1 = -node.x * sy + node.z * cy
    const y1 = node.y * cx - z1 * sx
    const z2 = node.y * sx + z1 * cx
    const scale = Math.max(0.38, Math.min(1.35, 520 / (520 + z2)))
    return {
      ...node,
      sx: centerX + x1 * scale,
      sy: centerY + y1 * scale,
      scale,
      radius: Math.max(2, Math.round((node.journal ? 4.2 : 3.2 + Math.min(5, node.degree * 0.7)) * scale)),
    }
  }

  function updateTimeFromX(x: number): void {
    const m = metrics()
    const next = Math.max(0, Math.min(1, (x - m.railStart) / Math.max(1, m.railEnd - m.railStart)))
    if (next !== timeRatio.value) timeRatio.value = next
  }

  function nearestNode(x: number, y: number): ProjectedNode | null {
    let best: ProjectedNode | null = null
    let bestDistance = Number.POSITIVE_INFINITY
    let bestSlack: ProjectedNode | null = null
    let bestSlackDistance = Number.POSITIVE_INFINITY
    for (const node of pickTargets) {
      const distance = Math.sqrt((node.sx - x) ** 2 + (node.sy - y) ** 2)
      if (distance <= node.radius + 2 && distance < bestDistance) {
        best = node
        bestDistance = distance
      } else if (distance <= Math.max(16, node.radius + 6) && distance < bestSlackDistance) {
        bestSlack = node
        bestSlackDistance = distance
      }
    }
    return best ?? bestSlack
  }

  function canvasPointer(args: unknown): void {
    const event = args as { type?: string; x?: number; y?: number }
    if (typeof event.x !== 'number' || typeof event.y !== 'number') return
    const m = metrics()
    if (event.type === 'down') {
      pointerMoves = 0
      if (event.y >= m.timelineY - 18) {
        pointerStart = { x: event.x, y: event.y, rotX: rotX.value, rotY: rotY.value, nodeId: null, mode: 'timeline', moved: true }
        updateTimeFromX(event.x)
        return
      }
      const hit = nearestNode(event.x, event.y)
      pointerStart = {
        x: event.x,
        y: event.y,
        rotX: rotX.value,
        rotY: rotY.value,
        nodeId: hit?.id ?? null,
        mode: hit ? 'node' : 'rotate',
        moved: false,
      }
      return
    }
    if (!pointerStart) return
    if (event.type === 'move') {
      pointerMoves += 1
      if (pointerStart.mode === 'timeline') {
        if (pointerMoves % 5 === 0) updateTimeFromX(event.x)
        return
      }
      const dx = event.x - pointerStart.x
      const dy = event.y - pointerStart.y
      if (Math.abs(dx) + Math.abs(dy) > 7) pointerStart.moved = true
      if (pointerStart.moved && pointerMoves % 5 === 0) {
        rotY.value = pointerStart.rotY + dx * 0.008
        rotX.value = Math.max(-1.35, Math.min(1.35, pointerStart.rotX + dy * 0.008))
      }
      return
    }
    if (event.type === 'up' || event.type === 'cancel') {
      const dx = event.x - pointerStart.x
      const dy = event.y - pointerStart.y
      if (pointerStart.mode === 'timeline') updateTimeFromX(event.x)
      else if (pointerStart.moved) {
        rotY.value = pointerStart.rotY + dx * 0.008
        rotX.value = Math.max(-1.35, Math.min(1.35, pointerStart.rotX + dy * 0.008))
      }
      if (event.type === 'up' && pointerStart.nodeId && !pointerStart.moved) {
        selectedId.value = pointerStart.nodeId
      }
      pointerStart = null
    }
  }

  function visibleData(): { nodes: ProjectedNode[]; edges: UniverseEdge[]; cutoff: number; visibleCount: number } {
    const data = model.value
    const m = metrics()
    if (!data) return { nodes: [], edges: [], cutoff: 0, visibleCount: 0 }
    const span = Math.max(1, data.maxTime - data.minTime)
    const cutoff = timeRatio.value >= 0.999 ? data.maxTime : data.minTime + span * timeRatio.value
    const visible = new Set(data.nodes.filter((node) => timeRatio.value >= 0.999 || node.createdAt <= cutoff).map((node) => node.id))
    const projected = data.nodes
      .filter((node) => visible.has(node.id))
      .map((node) => rotateProject(node, m.centerX, m.centerY))
      .sort((a, b) => a.scale - b.scale)
    const edges = data.edges.filter((edge) => visible.has(edge.source) && visible.has(edge.target))
    return { nodes: projected, edges, cutoff, visibleCount: projected.length }
  }

  function openSelected(): void {
    const node = model.value?.nodes.find((candidate) => candidate.id === selectedId.value)
    if (!node) return
    logseq.App.navigate({ kind: 'page', uuid: node.id })
    status.value = `Opened ${node.title}.`
  }

  await logseq.UI.popup(
    { key: 'main', title: 'Temporal Knowledge Universe', width: 1, height: 1, chrome: 'frameless' },
    () => {
      void viewVersion.value
      const data = model.value
      const m = metrics()
      const visible = visibleData()
      pickTargets = visible.nodes
      const byId = new Map(visible.nodes.map((node) => [node.id, node]))
      const children: unknown[] = []
      const commands: Array<{ type: 'move' | 'line'; x: number; y: number }> = []
      let batch = 0
      const flushEdges = () => {
        if (!commands.length) return
        children.push(ui.path({ key: `edges-${batch}`, x: 0, y: 0, commands: [...commands], stroke: EDGE, strokeWidth: 1 }))
        commands.length = 0
        batch += 1
      }
      for (const edge of visible.edges) {
        const source = byId.get(edge.source)
        const target = byId.get(edge.target)
        if (!source || !target) continue
        commands.push({ type: 'move', x: Math.round(source.sx), y: Math.round(source.sy) }, { type: 'line', x: Math.round(target.sx), y: Math.round(target.sy) })
        if (commands.length >= 240) flushEdges()
      }
      flushEdges()
      const selected = visible.nodes.find((node) => node.id === selectedId.value)
      const labelBoxes: Array<{ x: number; y: number; width: number; height: number }> = []
      const collides = (x: number, y: number, width: number, height: number) => labelBoxes.some((box) =>
        x < box.x + box.width && x + width > box.x && y < box.y + box.height && y + height > box.y
      )
      const orderedLabels = [
        ...(selected ? [selected] : []),
        ...[...visible.nodes].sort((a, b) => b.degree - a.degree || a.title.localeCompare(b.title)),
      ]
      const labeled = new Set<string>()
      for (const node of orderedLabels) {
        if (labeled.size >= 7 || labeled.has(node.id) || node.scale <= 0.48) continue
        const text = clip(node.title, 22)
        const x = Math.round(node.sx + node.radius + 4)
        const y = Math.round(node.sy - 8)
        const width = Math.max(34, text.length * (node.id === selectedId.value ? 7 : 6) + 8)
        if (collides(x, y, width, 15)) continue
        labelBoxes.push({ x, y, width, height: 15 })
        labeled.add(node.id)
      }
      for (const node of visible.nodes) {
        const isSelected = node.id === selectedId.value
        const diameter = Math.max(2, node.radius * 2)
        children.push(ui.positioned({
          key: `planet-${node.id}`,
          x: Math.round(node.sx - node.radius),
          y: Math.round(node.sy - node.radius),
          child: ui.circle({
            diameter,
            fill: isSelected ? ACTIVE : node.journal ? JOURNAL : node.color,
            stroke: isSelected ? ACTIVE : '#020617',
            strokeWidth: isSelected ? 2 : 1,
          }),
        }))
        if (labeled.has(node.id) && node.scale > 0.48) {
          const label = clip(node.title, 22)
          children.push(ui.positioned({
            key: `label-${node.id}`,
            x: Math.round(node.sx + node.radius + 4),
            y: Math.round(node.sy - 8),
            child: ui.text({ content: label, size: isSelected ? 12 : 10, weight: isSelected ? 750 : 550, color: isSelected ? ACTIVE : MUTED, lineHeight: 14 }),
          }))
        }
      }

      const railY = m.timelineY
      const railWidth = m.railEnd - m.railStart
      const knobX = m.railStart + railWidth * timeRatio.value
      children.push(ui.path({
        key: 'time-rail',
        x: 0,
        y: 0,
        commands: [
          { type: 'move', x: m.railStart, y: railY },
          { type: 'line', x: m.railEnd, y: railY },
        ],
        stroke: '#475569',
        strokeWidth: 3,
      }))
      const eventNodes = [...visible.nodes].sort((a, b) => a.createdAt - b.createdAt).filter((_, index) => index % Math.max(1, Math.floor(visible.nodes.length / 12)) === 0).slice(0, 7)
      const span = data ? Math.max(1, data.maxTime - data.minTime) : 1
      for (const node of eventNodes) {
        if (!data) continue
        const tx = m.railStart + railWidth * Math.max(0, Math.min(1, (node.createdAt - data.minTime) / span))
        children.push(ui.positioned({
          key: `time-tick-${node.id}`,
          x: Math.round(tx - 2),
          y: railY - 2,
          child: ui.circle({ diameter: 4, fill: node.journal ? JOURNAL : node.color, stroke: BACKGROUND, strokeWidth: 1 }),
        }))
      }
      children.push(ui.positioned({
        key: 'time-knob',
        x: Math.round(knobX - 7),
        y: railY - 7,
        child: ui.circle({ diameter: 14, fill: ACTIVE, stroke: '#38bdf8', strokeWidth: 2 }),
      }))
      children.push(ui.positioned({
        key: 'time-caption',
        x: m.railStart,
        y: railY + 14,
        child: ui.text({
          content: data ? `time travel · ${dateLabel(visible.cutoff)} · ${visible.visibleCount}/${data.nodes.length} planets` : 'time travel',
          size: 11,
          weight: 650,
          color: MUTED,
          lineHeight: 15,
        }),
      }))

      const selectedRaw = data?.nodes.find((node) => node.id === selectedId.value) ?? null
      const connections = selectedRaw && data ? data.edges
        .filter((edge) => edge.source === selectedRaw.id || edge.target === selectedRaw.id)
        .map((edge) => {
          const other = edge.source === selectedRaw.id ? edge.target : edge.source
          return data.nodes.find((node) => node.id === other)?.title ?? 'unknown'
        })
        .slice(0, 3) : []
      const panel = ui.column({ gap: 10, padding: 14, widthViewport: 0.22, background: PANEL, borderColor: LINE, borderWidth: 1, cornerRadius: 16, shadow: true }, [
        ui.text({ content: 'Knowledge Universe', size: 19, weight: 800, color: INK, lineHeight: 24 }),
        ui.text({ content: status.value, size: 11, color: status.value.includes('failed') ? '#fca5a5' : MUTED, lineHeight: 15 }),
        ui.row({ gap: 6, flexWrap: true }, [
          ui.button({ label: loading.value ? 'Scanning…' : 'Scan', variant: 'primary', onPress: () => void scan() }),
          ui.button({
            label: 'Reset view',
            variant: 'outline',
            onPress: () => {
              rotX.value = -0.38
              rotY.value = 0.58
            },
          }),
          ui.button({ label: 'Now', variant: 'outline', onPress: () => { timeRatio.value = 1 } }),
          ui.button({ label: 'Close', variant: 'ghost', onPress: () => void logseq.UI.setPopupVisible('main', false) }),
        ]),
        ui.text({
          content: data ? `${data.nodes.length}/${data.totalPages} pages · ${visible.edges.length}/${data.totalEdges} links · drag to rotate · click a planet` : 'No universe yet',
          size: 11,
          weight: 650,
          color: INK,
          lineHeight: 15,
        }),
        ui.text({ content: 'GALAXIES', size: 10, weight: 800, color: MUTED }),
        ...(data ? data.clusters.slice(0, 5).map((cluster) => ui.row({ gap: 7, cross: 'center' }, [
          ui.column({ width: 8, height: 8, background: cluster.color, cornerRadius: 4 }, []),
          ui.text({ content: `${clip(cluster.key, 18)} · ${cluster.count}`, size: 11, color: MUTED, lineHeight: 15 }),
        ])) : []),
        ui.text({ content: 'SELECTED PLANET', size: 10, weight: 800, color: MUTED }),
        ui.text({ content: selectedRaw ? clip(selectedRaw.title, 34) : 'Click a planet in the constellation.', size: 13, weight: 700, color: selectedRaw ? selectedRaw.color : MUTED, lineHeight: 17 }),
        ui.text({
          content: selectedRaw ? `${selectedRaw.cluster} · ${selectedRaw.degree} links · born ${dateLabel(selectedRaw.createdAt)}${selectedRaw.journal ? ' · journal event' : ''}` : 'Timeline events and journal pages appear as amber bodies.',
          size: 11,
          color: MUTED,
          lineHeight: 15,
        }),
        ...(connections.length ? [ui.text({ content: `Portal links: ${connections.map((title) => clip(title, 18)).join(' · ')}`, size: 11, color: MUTED, lineHeight: 15 })] : []),
        ui.button({ label: 'Open page', variant: 'primary', onPress: openSelected }),
      ])

      return ui.overlay([
        ui.canvas({
          children,
          background: BACKGROUND,
          offsetX: 0,
          offsetY: 0,
          scale: 1,
          panEnabled: false,
          onPointer: canvasPointer,
        }),
        ui.align({ alignment: 'top-trailing', child: ui.column({ padding: 12 }, [ui.scroll(panel)]) }),
      ])
    }
  )

  async function openUniverse(): Promise<void> {
    const width = hostViewport.width
    const height = hostViewport.height
    await syncHostViewport()
    if (hostViewport.width !== width || hostViewport.height !== height) viewVersion.value += 1
    await logseq.UI.setPopupVisible('main', true)
    if (!model.value) await scan()
  }

  await logseq.App.registerToolbarItem(
    { key: 'temporal-universe', label: 'Open Temporal Universe', icon: 'hierarchy' },
    openUniverse,
  )
  await logseq.App.registerCommandPalette(
    { key: 'temporal-universe-open', label: 'Temporal Universe: open constellation' },
    openUniverse,
  )
  logseq.App.onGraphChanged(() => {
    if (model.value) status.value = 'Graph changed. Scan again to refresh the universe.'
  })
})
