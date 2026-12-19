import { logseq, ui } from '@logseq/libs'

type RawEdge = [sourceTitle: string, sourceUuid: string, targetTitle: string, targetUuid: string]
type RawJournal = [uuid: string, day: number]
type PageMeta = {
  uuid: string
  name?: string
  title?: string
  createdAt?: number
  updatedAt?: number
  type?: string
}

type BlockNode = {
  content?: string
  children?: BlockNode[]
}

type CosmosNode = {
  id: string
  title: string
  cluster: string
  color: string
  createdAt: number
  degree: number
  journal: boolean
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
}

type CosmosEdge = {
  source: string
  target: string
}

type Cosmos = {
  nodes: CosmosNode[]
  edges: CosmosEdge[]
  totalPages: number
  totalEdges: number
  minTime: number
  maxTime: number
  clusters: Array<{ key: string; color: string; count: number }>
}

type ProjectedNode = CosmosNode & {
  sx: number
  sy: number
  scale: number
  radius: number
}

const JOURNAL_QUERY = `[:find ?uuid ?day
  :where
  [?page :block/uuid ?uuid]
  [?page :block/journal-day ?day]]`

const EDGE_QUERY = `[:find ?st ?su ?tt ?tu
  :where
  [?b :block/page ?sp]
  [?b :block/refs ?tp]
  [?sp :block/title ?st]
  [?sp :block/uuid ?su]
  [?tp :block/title ?tt]
  [?tp :block/uuid ?tu]]`

const MAX_NODES = 48
const MAX_EDGES = 96
const CLUSTER_COLORS = ['#38bdf8', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#22d3ee', '#c084fc', '#f97316']
const BACKGROUND = '#020617'
const PANEL = '#0f172ae8'
const LINE = '#334155'
const INK = '#e2e8f0'
const MUTED = '#94a3b8'
const EDGE = '#2563eb88'
const ACTIVE = '#f8fafc'
const JOURNAL = '#f59e0b'
const ROAD = '#67e8f9'

function normalizeRows(rows: unknown): RawEdge[] {
  return (Array.isArray(rows) ? rows : []).filter((row): row is RawEdge =>
    Array.isArray(row) && row.length >= 4 && row.every((value) => typeof value === 'string')
  ) as RawEdge[]
}

function normalizeJournalRows(rows: unknown): RawJournal[] {
  return (Array.isArray(rows) ? rows : []).filter((row): row is RawJournal =>
    Array.isArray(row) && row.length >= 2 && typeof row[0] === 'string' && typeof row[1] === 'number' && Number.isFinite(row[1])
  ) as RawJournal[]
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

function byteLength(text: string): number {
  let total = 0
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0
    total += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4
  }
  return total
}

function capBytes(text: string, maxBytes: number): string {
  if (byteLength(text) <= maxBytes) return text
  let total = 0
  let end = 0
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0
    const size = code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4
    if (total + size > maxBytes) break
    total += size
    end += char.length
  }
  return text.slice(0, end)
}

function timeValue(page: PageMeta): number {
  const created = typeof page.createdAt === 'number' && Number.isFinite(page.createdAt) ? page.createdAt : 0
  const updated = typeof page.updatedAt === 'number' && Number.isFinite(page.updatedAt) ? page.updatedAt : 0
  return created > 1000000000 ? created : updated > 1000000000 ? updated : 0
}

function journalDayMs(day: number): number {
  if (!Number.isFinite(day) || day <= 0) return 0
  const year = Math.floor(day / 10000)
  const month = Math.floor((day % 10000) / 100)
  const date = Math.floor(day % 100)
  if (year < 1000 || month < 1 || month > 12 || date < 1 || date > 31) return 0
  return Date.UTC(year, month - 1, date)
}

function pageTime(page: PageMeta, journalDays: Map<string, number>): number {
  const journalDay = journalDays.get(page.uuid)
  return journalDay ? journalDayMs(journalDay) : timeValue(page)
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

function settingString(settings: Record<string, unknown>, key: string, fallback: string): string {
  const value = settings[key]
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

function insecureRemoteHttp(value: string): boolean {
  if (!/^http:\/\//i.test(value)) return false
  const authority = value.slice(7).split(/[/?#]/)[0].split('@').pop() ?? ''
  let host = authority
  if (host.startsWith('[')) host = host.slice(1, host.indexOf(']'))
  else if ((host.match(/:/g) ?? []).length === 1) host = host.slice(0, host.indexOf(':'))
  host = host.toLowerCase()
  return !(host === 'localhost' || host === '::1' || /^127(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}$/.test(host))
}

function flattenBlocks(blocks: BlockNode[], output: string[] = [], depth = 0): string[] {
  for (const block of blocks) {
    const content = String(block.content ?? '').trim()
    if (content) output.push(`${'  '.repeat(Math.min(depth, 3))}${content}`)
    if (Array.isArray(block.children)) flattenBlocks(block.children, output, depth + 1)
  }
  return output
}

function cleanEvidenceLine(line: string): string {
  return line
    .replace(/^\s*(TODO|DOING|NOW|LATER|DONE)\s+/i, '')
    .replace(/^[-*+]\s+/, '')
    .replace(/[#>*`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function atmosphere(node: CosmosNode, evidence: string): string {
  const text = `${node.title} ${node.cluster} ${evidence}`.toLowerCase()
  if (node.journal) return 'amber time-comet trail'
  if (/code|software|plugin|system|engine/.test(text)) return 'neon crystalline machinery'
  if (/people|person|team|human/.test(text)) return 'warm harbor lights'
  if (/project|plan|roadmap|task/.test(text)) return 'scaffolded citadel terraces'
  if (/idea|concept|knowledge|graph|note/.test(text)) return 'aurora archive mist'
  const moods = ['violet nebula reef', 'blue starlit archipelago', 'emerald floating garden', 'copper desert observatory']
  return moods[hashText(node.id) % moods.length]
}

function fallbackVoice(node: CosmosNode, lines: string[]): string {
  const cleaned = lines.map(cleanEvidenceLine).filter((line) => line.length >= 8)
  const quote = cleaned[0] ? clip(cleaned[0], 128) : 'my terrain is still mostly unwritten starlight'
  const second = cleaned[1] ? ` A quieter echo says: ${clip(cleaned[1], 86)}` : ''
  return `“I am ${clip(node.title, 34)}, keeper of the ${node.cluster} realm. ${quote}.${second}”`
}

void logseq.ready(async () => {
  await logseq.useSettingsSchema([
    { key: 'baseUrl', type: 'string', title: 'OpenAI-compatible base URL', description: 'Optional. Empty uses offline content-derived guide voices.' },
    { key: 'model', type: 'string', title: 'Model', default: 'llama3.1' },
    { key: 'apiKey', type: 'string', title: 'API key', description: 'Optional for hosted providers; local Ollama can leave this empty.' },
  ] as never)

  const model = logseq.state<Cosmos | null>(null)
  const loading = logseq.state(false)
  const status = logseq.state('Scan the graph to terraform your knowledge cosmos.')
  const rotX = logseq.state(-0.34)
  const rotY = logseq.state(0.52)
  const selectedId = logseq.state<string | null>(null)
  const focusId = logseq.state<string | null>(null)
  const historyRatio = logseq.state(1)
  const narration = logseq.state('Select a landmark and its guide will speak from the page content.')
  const narrationMode = logseq.state('offline echo')
  const narrationBusy = logseq.state(false)
  const viewVersion = logseq.state(0)
  const hostViewport = { width: 1280, height: 820 }
  let pickTargets: ProjectedNode[] = []
  let pointerStart: {
    x: number
    y: number
    rotX: number
    rotY: number
    nodeId: string | null
    mode: 'rotate' | 'history' | 'node'
    moved: boolean
  } | null = null
  let pointerMoves = 0
  let narrationGeneration = 0
  let tourIndex = -1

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

  function metrics(): { width: number; height: number; worldWidth: number; centerX: number; centerY: number; railY: number; railStart: number; railEnd: number } {
    const width = Math.max(760, Math.round(hostViewport.width))
    const height = Math.max(280, Math.round(hostViewport.height))
    const panelWidth = width < 980 ? 236 : 302
    const worldWidth = Math.max(420, width - panelWidth - 24)
    return {
      width,
      height,
      worldWidth,
      centerX: Math.round(worldWidth / 2),
      centerY: Math.round((height - 92) / 2 + 12),
      railY: height - 58,
      railStart: 42,
      railEnd: Math.max(160, worldWidth - 56),
    }
  }

  function assignClusters(nodes: CosmosNode[], edges: CosmosEdge[]): Array<{ key: string; color: string; count: number }> {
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

  function simulate(nodes: CosmosNode[], edges: CosmosEdge[], clusters: Array<{ key: string }>): void {
    const centerByCluster = new Map<string, { x: number; y: number; z: number }>()
    clusters.forEach((cluster, index) => {
      const angle = index * 2.399963 + 0.4
      const height = clusters.length <= 1 ? 0 : (index / (clusters.length - 1)) * 2 - 1
      const ring = Math.sqrt(Math.max(0, 1 - height * height))
      centerByCluster.set(cluster.key, {
        x: Math.cos(angle) * ring * 220,
        y: height * 132,
        z: Math.sin(angle) * ring * 220,
      })
    })
    for (const node of nodes) {
      const center = centerByCluster.get(node.cluster) ?? { x: 0, y: 0, z: 0 }
      const seed = hashText(node.id)
      const angle = (seed % 628) / 100
      const radial = 24 + (seed % 71)
      node.x = center.x + Math.cos(angle) * radial
      node.y = center.y + (((seed >>> 8) % 91) - 45)
      node.z = center.z + Math.sin(angle) * radial
      node.vx = 0
      node.vy = 0
      node.vz = 0
    }
    const edgeIndex = edges.map((edge) => {
      return [nodes.findIndex((node) => node.id === edge.source), nodes.findIndex((node) => node.id === edge.target)] as const
    }).filter(([a, b]) => a >= 0 && b >= 0)
    for (let step = 0; step < 72; step += 1) {
      const cooling = 1 - step / 88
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
          const force = Math.min(8, (2250 / dist2) * cooling)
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
        const force = (dist - 112) * 0.014 * cooling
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

  async function narrate(node: CosmosNode): Promise<void> {
    const generation = ++narrationGeneration
    narrationBusy.value = true
    narrationMode.value = 'gathering echoes'
    narration.value = 'The guide is listening to the page…'
    try {
      const tree = await logseq.Editor.getPageBlocksTree(node.id) as BlockNode[]
      const lines = flattenBlocks(Array.isArray(tree) ? tree : []).slice(0, 8)
      const evidence = capBytes(lines.join('\n'), 1800)
      let voice = fallbackVoice(node, lines)
      let mode = 'offline echo'
      const settings = (await logseq.Settings.all()) as Record<string, unknown>
      const baseUrl = settingString(settings, 'baseUrl', '').replace(/\/+$/, '')
      const modelName = settingString(settings, 'model', 'llama3.1')
      const apiKey = settingString(settings, 'apiKey', '')
      if (baseUrl && !insecureRemoteHttp(baseUrl)) {
        try {
          const response = await logseq.Network.fetch({
            url: `${baseUrl}/chat/completions`,
            method: 'POST',
            headers: {
              'content-type': 'application/json',
              ...(apiKey ? { authorization: `Bearer ${apiKey}` } : {}),
            },
            body: JSON.stringify({
              model: modelName,
              stream: false,
              messages: [
                {
                  role: 'system',
                  content: 'You are a concise museum guide embodied as one concept in a knowledge cosmos. Speak in first person, stay grounded in the supplied notes, and mention one relationship or gap. Maximum 70 words.',
                },
                {
                  role: 'user',
                  content: `Concept: ${node.title}\nRealm: ${node.cluster}\nAtmosphere: ${atmosphere(node, evidence)}\nNotes:\n${evidence || '(no blocks)'}`,
                },
              ],
            }),
          })
          if (response.status >= 200 && response.status < 300) {
            const parsed = JSON.parse(response.body) as { choices?: Array<{ message?: { content?: unknown } }> }
            const content = parsed.choices?.[0]?.message?.content
            if (typeof content === 'string' && content.trim()) {
              voice = capBytes(content.trim(), 700)
              mode = 'AI guide'
            }
          }
        } catch {
          mode = 'offline echo · AI unavailable'
        }
      } else if (baseUrl) {
        mode = 'offline echo · insecure endpoint rejected'
      }
      if (generation !== narrationGeneration) return
      narration.value = voice
      narrationMode.value = mode
    } catch (error) {
      if (generation !== narrationGeneration) return
      narration.value = fallbackVoice(node, [])
      narrationMode.value = 'offline echo'
      status.value = `Guide could not read this page: ${errorText(error)}`
    } finally {
      if (generation === narrationGeneration) narrationBusy.value = false
    }
  }

  function selectNode(id: string, announce = true): void {
    const node = model.value?.nodes.find((candidate) => candidate.id === id)
    if (!node) return
    selectedId.value = id
    focusId.value = id
    if (announce) status.value = `Traveled to ${node.title}. linked roads are bright; use a destination below to keep walking.`
    void narrate(node)
  }

  async function scan(): Promise<void> {
    if (loading.value) return
    loading.value = true
    status.value = 'Terraforming landmarks, stargate roads, and history comets…'
    try {
      await syncHostViewport()
      const allPages = ((await logseq.Editor.getAllPages()) as PageMeta[])
        .filter((page) => page?.uuid && (page.title || page.name))
      const rows = normalizeRows(await logseq.DB.q(EDGE_QUERY))
      const journalRows = normalizeJournalRows(await logseq.DB.q(JOURNAL_QUERY))
      const journalDays = new Map(journalRows.map(([uuid, day]) => [uuid, day]))
      const validIds = new Set(allPages.map((page) => page.uuid))
      const degrees = new Map<string, number>()
      const pairKeys = new Set<string>()
      const rawEdges: CosmosEdge[] = []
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
        || pageTime(b, journalDays) - pageTime(a, journalDays)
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
      const times = ranked.map((page) => pageTime(page, journalDays)).filter((value) => value > 0).sort((a, b) => a - b)
      const minTime = times[0] ?? 0
      const maxTime = times[times.length - 1] ?? minTime
      const fallbackStep = minTime && maxTime > minTime ? (maxTime - minTime) / Math.max(1, ranked.length) : 86400000
      const nodes: CosmosNode[] = ranked.map((page, index) => ({
        id: page.uuid,
        title: String(page.title ?? page.name ?? 'Untitled'),
        cluster: tokenKey(String(page.title ?? page.name ?? 'notes')),
        color: CLUSTER_COLORS[0],
        createdAt: pageTime(page, journalDays) || (minTime ? minTime + index * fallbackStep : index * fallbackStep),
        degree: chosenDegrees.get(page.uuid) ?? 0,
        journal: journalDays.has(page.uuid),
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
      tourIndex = -1
      const first = nodes.find((node) => node.degree > 0) ?? nodes[0]
      if (first) selectNode(first.id, false)
      status.value = `Terraformed ${nodes.length}/${allPages.length} pages into ${clusters.length} realms. Drag space to orbit; click landmarks or walk their roads.`
    } catch (error) {
      status.value = `Cosmos scan failed: ${errorText(error)}`
    } finally {
      loading.value = false
    }
  }

  function focusOffset(): { x: number; y: number; z: number } {
    const node = model.value?.nodes.find((candidate) => candidate.id === focusId.value)
    return node ? { x: node.x, y: node.y, z: node.z } : { x: 0, y: 0, z: 0 }
  }

  function rotateProject(node: CosmosNode, centerX: number, centerY: number): ProjectedNode {
    const focus = focusOffset()
    const ox = node.x - focus.x
    const oy = node.y - focus.y
    const oz = node.z - focus.z
    const cy = Math.cos(rotY.value)
    const sy = Math.sin(rotY.value)
    const cx = Math.cos(rotX.value)
    const sx = Math.sin(rotX.value)
    const x1 = ox * cy + oz * sy
    const z1 = -ox * sy + oz * cy
    const y1 = oy * cx - z1 * sx
    const z2 = oy * sx + z1 * cx
    const scale = Math.max(0.42, Math.min(1.42, 500 / (500 + z2)))
    return {
      ...node,
      sx: centerX + x1 * scale,
      sy: centerY + y1 * scale,
      scale,
      radius: Math.max(3, Math.round((node.journal ? 5.2 : 4.2 + Math.min(7, node.degree * 0.9)) * scale)),
    }
  }

  function nearestNode(x: number, y: number): ProjectedNode | null {
    let best: ProjectedNode | null = null
    let bestDistance = Number.POSITIVE_INFINITY
    for (const node of pickTargets) {
      const distance = Math.sqrt((node.sx - x) ** 2 + (node.sy - y) ** 2)
      if (distance <= Math.max(17, node.radius + 7) && distance < bestDistance) {
        best = node
        bestDistance = distance
      }
    }
    return best
  }

  function updateHistoryFromX(x: number): void {
    const m = metrics()
    const next = Math.max(0, Math.min(1, (x - m.railStart) / Math.max(1, m.railEnd - m.railStart)))
    if (Math.abs(next - historyRatio.value) > 0.004) historyRatio.value = next
  }

  function selectHistoryMoment(): void {
    const data = model.value
    if (!data) return
    const span = Math.max(1, data.maxTime - data.minTime)
    const target = data.minTime + span * historyRatio.value
    const candidates = data.nodes.filter((node) => node.journal)
    const pool = candidates.length ? candidates : data.nodes
    const nearest = [...pool].sort((a, b) =>
      Math.abs(a.createdAt - target) - Math.abs(b.createdAt - target) || a.title.localeCompare(b.title)
    )[0]
    if (!nearest) return
    selectNode(nearest.id, false)
    status.value = `History comet landed on ${nearest.title} · ${dateLabel(nearest.createdAt)}.`
  }

  function canvasPointer(args: unknown): void {
    const event = args as { type?: string; x?: number; y?: number }
    if (typeof event.x !== 'number' || typeof event.y !== 'number') return
    const m = metrics()
    if (event.type === 'down') {
      pointerMoves = 0
      const hit = nearestNode(event.x, event.y)
      const onRailControl = event.x >= m.railStart - 8 && event.x <= m.railEnd + 8 && Math.abs(event.y - m.railY) <= 9
      if (onRailControl || (!hit && event.y >= m.railY - 18)) {
        pointerStart = { x: event.x, y: event.y, rotX: rotX.value, rotY: rotY.value, nodeId: null, mode: 'history', moved: true }
        updateHistoryFromX(event.x)
        return
      }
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
      if (pointerStart.mode === 'history') {
        if (pointerMoves % 5 === 0) updateHistoryFromX(event.x)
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
      if (pointerStart.mode === 'history') {
        updateHistoryFromX(event.x)
        if (event.type === 'up') selectHistoryMoment()
      } else if (pointerStart.moved) {
        rotY.value = pointerStart.rotY + dx * 0.008
        rotX.value = Math.max(-1.35, Math.min(1.35, pointerStart.rotX + dy * 0.008))
      }
      if (event.type === 'up' && pointerStart.nodeId && !pointerStart.moved) {
        selectNode(pointerStart.nodeId)
      }
      pointerStart = null
    }
  }

  function projectedNodes(): ProjectedNode[] {
    const data = model.value
    const m = metrics()
    if (!data) return []
    return data.nodes
      .map((node) => rotateProject(node, m.centerX, m.centerY))
      .sort((a, b) => a.scale - b.scale)
  }

  function currentNeighbors(): CosmosNode[] {
    const data = model.value
    const selectedRaw = data?.nodes.find((node) => node.id === selectedId.value)
    if (!data || !selectedRaw) return []
    return data.edges
      .filter((edge) => edge.source === selectedRaw.id || edge.target === selectedRaw.id)
      .map((edge) => {
        const other = edge.source === selectedRaw.id ? edge.target : edge.source
        return data.nodes.find((node) => node.id === other) ?? null
      })
      .filter((node): node is CosmosNode => node !== null)
      .slice(0, 4)
  }

  function walkNeighbor(index: number): void {
    const node = currentNeighbors()[index]
    if (node) selectNode(node.id)
  }

  function openSelected(): void {
    const node = model.value?.nodes.find((candidate) => candidate.id === selectedId.value)
    if (!node) return
    logseq.App.navigate({ kind: 'page', uuid: node.id })
    status.value = `Opened ${node.title}.`
  }

  function nextHub(): void {
    const data = model.value
    if (!data) return
    const perCluster = new Map<string, number>()
    const stops: CosmosNode[] = []
    for (const node of [...data.nodes].sort((a, b) => b.degree - a.degree || a.title.localeCompare(b.title))) {
      const count = perCluster.get(node.cluster) ?? 0
      if (count >= 2) continue
      perCluster.set(node.cluster, count + 1)
      stops.push(node)
      if (stops.length >= 8) break
    }
    if (!stops.length) return
    tourIndex = (tourIndex + 1) % stops.length
    const stop = stops[tourIndex]
    selectNode(stop.id, false)
    status.value = `Museum tour ${tourIndex + 1}/${stops.length}: ${stop.title} · ${stop.degree} stargate roads.`
  }

  async function exportPng(): Promise<void> {
    try {
      await logseq.UI.exportSurfacePng('main', 'knowledge-cosmos.png')
      status.value = 'PNG artifact export requested.'
    } catch (error) {
      status.value = `PNG export unavailable: ${errorText(error)}`
    }
  }

  async function exportSvg(): Promise<void> {
    try {
      await logseq.UI.exportSurfaceSvg('main', 'knowledge-cosmos.svg')
      status.value = 'SVG artifact export requested.'
    } catch (error) {
      status.value = `SVG export unavailable: ${errorText(error)}`
    }
  }

  await logseq.UI.popup(
    { key: 'main', title: 'Knowledge Cosmos', width: 1, height: 1, chrome: 'frameless' },
    () => {
      void viewVersion.value
      const data = model.value
      const m = metrics()
      const projected = projectedNodes()
      pickTargets = projected
      const byId = new Map(projected.map((node) => [node.id, node]))
      const selected = projected.find((node) => node.id === selectedId.value) ?? null
      const children: unknown[] = []

      for (let index = 0; index < 24; index += 1) {
        const seed = hashText(`star-${index}`)
        const x = 24 + (seed % Math.max(120, m.worldWidth - 48))
        const y = 16 + ((seed >>> 8) % Math.max(90, m.railY - 80))
        children.push(ui.positioned({
          key: `star-${index}`,
          x,
          y,
          child: ui.circle({ diameter: index % 5 === 0 ? 3 : 2, fill: index % 4 === 0 ? '#e0f2fe99' : '#94a3b866' }),
        }))
      }

      children.push(ui.path({
        key: 'horizon-near',
        x: 0,
        y: 0,
        commands: [
          { type: 'move', x: 0, y: m.railY - 42 },
          { type: 'cubic', x1: Math.round(m.worldWidth * 0.25), y1: m.railY - 86, x2: Math.round(m.worldWidth * 0.55), y2: m.railY - 4, x: m.worldWidth, y: m.railY - 54 },
        ],
        stroke: '#164e6338',
        strokeWidth: 22,
      }))
      children.push(ui.path({
        key: 'horizon-far',
        x: 0,
        y: 0,
        commands: [
          { type: 'move', x: 0, y: m.railY - 76 },
          { type: 'cubic', x1: Math.round(m.worldWidth * 0.32), y1: m.railY - 118, x2: Math.round(m.worldWidth * 0.62), y2: m.railY - 28, x: m.worldWidth, y: m.railY - 84 },
        ],
        stroke: '#312e8142',
        strokeWidth: 16,
      }))

      if (data) {
        for (const edge of data.edges) {
          const source = byId.get(edge.source)
          const target = byId.get(edge.target)
          if (!source || !target) continue
          const active = selected && (edge.source === selected.id || edge.target === selected.id)
          const mx = (source.sx + target.sx) / 2
          const my = (source.sy + target.sy) / 2
          const dx = target.sx - source.sx
          const dy = target.sy - source.sy
          const length = Math.max(1, Math.sqrt(dx * dx + dy * dy))
          const lift = active ? 42 : 25
          const cx = Math.round(mx - (dy / length) * lift)
          const cy = Math.round(my + (dx / length) * lift)
          children.push(ui.path({
            key: `road-${edge.source}-${edge.target}`,
            x: 0,
            y: 0,
            commands: [
              { type: 'move', x: Math.round(source.sx), y: Math.round(source.sy) },
              { type: 'cubic', x1: cx, y1: cy, x2: cx, y2: cy, x: Math.round(target.sx), y: Math.round(target.sy) },
            ],
            stroke: active ? `${ROAD}dd` : EDGE,
            strokeWidth: active ? 2 : 1,
          }))
        }
      }

      const degreeOrdered = [...projected]
        .sort((a, b) => b.degree - a.degree || a.title.localeCompare(b.title))
      const labelBoxes: Array<{ x: number; y: number; width: number; height: number }> = []
      const collides = (x: number, y: number, width: number, height: number) => labelBoxes.some((box) =>
        x < box.x + box.width && x + width > box.x && y < box.y + box.height && y + height > box.y
      )
      const labeled = new Set<string>()
      for (const node of [...(selected ? [selected] : []), ...degreeOrdered]) {
        if (labeled.size >= 8 || labeled.has(node.id) || node.scale <= 0.46) continue
        const text = clip(node.title, 22)
        const x = Math.round(node.sx + node.radius + 5)
        const y = Math.round(node.sy - 8)
        const width = Math.max(34, text.length * (node.id === selectedId.value ? 7 : 6) + 8)
        if (collides(x, y, width, 15)) continue
        labelBoxes.push({ x, y, width, height: 15 })
        labeled.add(node.id)
      }
      const hubs = new Set(degreeOrdered.slice(0, 6).map((node) => node.id))

      for (const node of projected) {
        const isSelected = node.id === selectedId.value
        const dimmed = selected && !isSelected && !(data?.edges.some((edge) =>
          (edge.source === selected.id && edge.target === node.id) || (edge.target === selected.id && edge.source === node.id)
        ))
        const alpha = dimmed ? '55' : 'ff'
        const haloDiameter = Math.max(4, node.radius * 2 + (isSelected ? 16 : 9))
        children.push(ui.positioned({
          key: `halo-${node.id}`,
          x: Math.round(node.sx - haloDiameter / 2),
          y: Math.round(node.sy - haloDiameter / 2),
          child: ui.circle({
            diameter: haloDiameter,
            fill: `${node.journal ? JOURNAL : node.color}${dimmed ? '18' : isSelected ? '55' : '2e'}`,
            stroke: isSelected ? ACTIVE : `${node.color}${dimmed ? '30' : '77'}`,
            strokeWidth: isSelected ? 2 : 1,
          }),
        }))
        if (node.journal) {
          children.push(ui.path({
            key: `comet-tail-${node.id}`,
            x: 0,
            y: 0,
            commands: [
              { type: 'move', x: Math.round(node.sx - node.radius * 4), y: Math.round(node.sy + node.radius * 2) },
              { type: 'line', x: Math.round(node.sx - 1), y: Math.round(node.sy + 1) },
            ],
            stroke: `${JOURNAL}${dimmed ? '30' : '88'}`,
            strokeWidth: Math.max(1, Math.round(node.scale * 2)),
          }))
        }
        const diameter = Math.max(3, node.radius * 2)
        children.push(ui.positioned({
          key: `landmark-${node.id}`,
          x: Math.round(node.sx - node.radius),
          y: Math.round(node.sy - node.radius),
          child: ui.circle({
            diameter,
            fill: `${node.journal ? JOURNAL : node.color}${alpha}`,
            stroke: isSelected ? ACTIVE : '#020617',
            strokeWidth: isSelected ? 2 : 1,
          }),
        }))
        if (!node.journal && hubs.has(node.id)) {
          children.push(ui.positioned({
            key: `beacon-${node.id}`,
            x: Math.round(node.sx - 2),
            y: Math.round(node.sy - node.radius - 9),
            child: ui.column({ width: 4, height: 8, background: isSelected ? ACTIVE : '#e0f2fe', cornerRadius: 1 }, []),
          }))
        }
        if (labeled.has(node.id) && node.scale > 0.46) {
          children.push(ui.positioned({
            key: `label-${node.id}`,
            x: Math.round(node.sx + node.radius + 5),
            y: Math.round(node.sy - 8),
            child: ui.text({ content: clip(node.title, 22), size: isSelected ? 12 : 10, weight: isSelected ? 760 : 560, color: isSelected ? ACTIVE : dimmed ? '#64748b' : MUTED, lineHeight: 14 }),
          }))
        }
      }

      const railWidth = m.railEnd - m.railStart
      const railX = m.railStart + railWidth * historyRatio.value
      children.push(ui.path({
        key: 'history-rail',
        x: 0,
        y: 0,
        commands: [
          { type: 'move', x: m.railStart, y: m.railY },
          { type: 'line', x: m.railEnd, y: m.railY },
        ],
        stroke: '#475569',
        strokeWidth: 3,
      }))
      if (data) {
        const events = data.nodes.filter((node) => node.journal).sort((a, b) => a.createdAt - b.createdAt)
        const span = Math.max(1, data.maxTime - data.minTime)
        for (const node of events.slice(0, 9)) {
          const tx = m.railStart + railWidth * Math.max(0, Math.min(1, (node.createdAt - data.minTime) / span))
          children.push(ui.positioned({
            key: `history-tick-${node.id}`,
            x: Math.round(tx - 2),
            y: m.railY - 2,
            child: ui.circle({ diameter: 4, fill: node.id === selectedId.value ? ACTIVE : JOURNAL, stroke: BACKGROUND, strokeWidth: 1 }),
          }))
        }
      }
      children.push(ui.positioned({
        key: 'history-knob',
        x: Math.round(railX - 7),
        y: m.railY - 7,
        child: ui.circle({ diameter: 14, fill: ACTIVE, stroke: JOURNAL, strokeWidth: 2 }),
      }))
      const railTime = data ? data.minTime + Math.max(1, data.maxTime - data.minTime) * historyRatio.value : 0
      children.push(ui.positioned({
        key: 'history-caption',
        x: m.railStart,
        y: m.railY + 14,
        child: ui.text({
          content: data ? `history comets · ${dateLabel(railTime)} · release to travel` : 'history comets',
          size: 11,
          weight: 650,
          color: MUTED,
          lineHeight: 15,
        }),
      }))

      const selectedRaw = data?.nodes.find((node) => node.id === selectedId.value) ?? null
      const neighbors = currentNeighbors()
      const firstEvidence = narration.value
      const panelContent = ui.column({ gap: 9, padding: 14, widthViewport: 0.23, background: PANEL, borderColor: LINE, borderWidth: 1, cornerRadius: 16, shadow: true }, [
        ui.text({ content: 'Knowledge Cosmos', size: 18, weight: 800, color: INK, lineHeight: 24 }),
        ui.text({ content: status.value, size: 11, color: status.value.includes('failed') || status.value.includes('unavailable') ? '#fca5a5' : MUTED, lineHeight: 15 }),
        ui.row({ gap: 6, flexWrap: true }, [
          ui.button({ label: loading.value ? 'Scanning…' : 'Scan', variant: 'primary', onPress: () => void scan() }),
          ui.button({ label: 'Next hub', variant: 'outline', onPress: nextHub }),
          ui.button({
            label: 'Reset orbit',
            variant: 'outline',
            onPress: () => {
              rotX.value = -0.34
              rotY.value = 0.52
              focusId.value = null
            },
          }),
          ui.button({ label: 'Close', variant: 'ghost', onPress: () => void logseq.UI.setPopupVisible('main', false) }),
        ]),
        ui.row({ gap: 6, flexWrap: true }, [
          ui.button({ label: 'PNG', variant: 'outline', onPress: () => void exportPng() }),
          ui.button({ label: 'SVG', variant: 'outline', onPress: () => void exportSvg() }),
        ]),
        ui.text({
          content: data ? `${data.nodes.length}/${data.totalPages} landmarks · ${data.edges.length}/${data.totalEdges} roads · drag to orbit · click to travel` : 'No cosmos yet',
          size: 11,
          weight: 650,
          color: INK,
          lineHeight: 15,
        }),
        ui.text({ content: 'MUSEUM GUIDE', size: 10, weight: 800, color: MUTED }),
        ui.text({ content: selectedRaw ? clip(selectedRaw.title, 34) : 'Click a landmark in the cosmos.', size: 13, weight: 720, color: selectedRaw ? selectedRaw.color : MUTED, lineHeight: 17 }),
        ui.text({
          content: selectedRaw ? `${selectedRaw.cluster} realm · ${selectedRaw.degree} roads · ${selectedRaw.journal ? 'history comet' : atmosphere(selectedRaw, '')}` : 'Pages become landmarks; journals become comets.',
          size: 11,
          color: MUTED,
          lineHeight: 15,
        }),
        ui.text({ content: narrationBusy.value ? 'The guide is listening…' : clip(firstEvidence, 280), size: 11, color: '#c4b5fd', lineHeight: 16 }),
        ui.text({ content: `voice: ${narrationMode.value}`, size: 10, color: MUTED, lineHeight: 13 }),
        ...(neighbors.length ? [ui.text({ content: 'WALK A STARGATE ROAD', size: 10, weight: 800, color: MUTED })] : []),
        ...neighbors.map((node, index) => ui.row({ gap: 7, cross: 'center' }, [
          ui.button({
            label: 'Walk',
            variant: 'outline',
            onPress: () => walkNeighbor(index),
          }),
          ui.text({ content: `→ ${clip(node.title, 24)}`, size: 11, weight: 650, color: MUTED, lineHeight: 15 }),
        ])),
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
        ui.align({ alignment: 'top-trailing', child: ui.column({ padding: 12 }, [ui.scroll(panelContent)]) }),
      ])
    }
  )

  async function openCosmos(): Promise<void> {
    const width = hostViewport.width
    const height = hostViewport.height
    await syncHostViewport()
    if (hostViewport.width !== width || hostViewport.height !== height) viewVersion.value += 1
    await logseq.UI.setPopupVisible('main', true)
    if (!model.value) await scan()
  }

  await logseq.App.registerToolbarItem(
    { key: 'knowledge-cosmos', label: 'Open Knowledge Cosmos', icon: 'library' },
    openCosmos,
  )
  await logseq.App.registerCommandPalette(
    { key: 'knowledge-cosmos-open', label: 'Knowledge Cosmos: open museum' },
    openCosmos,
  )
  logseq.App.onGraphChanged(() => {
    if (model.value) status.value = 'Graph changed. Scan again to terraform the latest cosmos.'
  })
})
