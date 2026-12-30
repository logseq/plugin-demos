import { logseq } from '@logseq/libs'

type Pair = [number, number]
type PageRow = [number, string | { uuid: string }, string, number, number, number]

// Keep page titles out of the link sample. Pull metadata for the strongest
// endpoints and recent pages only, so the bridge never receives the whole graph.
const pageQuery = `[:find (max 96 ?p) (count ?p)
  :where [?p :block/name]
  [(get-else $ ?p :logseq.property/hide? false) ?hidden] [(false? ?hidden)]]`
const edgeQuery = `[:find (sample 384 ?edge) (count ?edge)
  :where [?b :block/page ?sp] [?b :block/refs ?tp]
  [?sp :block/name] [?tp :block/name] [(!= ?sp ?tp)]
  [(get-else $ ?sp :logseq.property/hide? false) ?hs] [(false? ?hs)]
  [(get-else $ ?tp :logseq.property/hide? false) ?ht] [(false? ?ht)]
  [(tuple ?sp ?tp) ?edge]]`
const detailQuery = `[:find ?p ?uuid ?title ?created ?updated ?journal
  :in $ [?p ...]
  :where [?p :block/uuid ?uuid] [?p :block/title ?title]
  [(get-else $ ?p :block/created-at 0) ?created]
  [(get-else $ ?p :block/updated-at 0) ?updated]
  [(get-else $ ?p :block/journal-day 0) ?journal]]`

export async function graphSample() {
  const [recent] = await logseq.DB.q<[number[], number][]>(pageQuery)
  const [links] = await logseq.DB.q<[Pair[], number][]>(edgeQuery)
  const sampled = links?.[0] ?? []
  const seen = new Set<string>()
  const pairs = sampled.filter(([a, b]) => {
    const key = a < b ? `${a}:${b}` : `${b}:${a}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  const frequency = new Map<number, number>()
  for (const endpoints of pairs) {
    for (const id of endpoints) frequency.set(id, (frequency.get(id) ?? 0) + 1)
  }
  const hubs = [...frequency.keys()].sort((a, b) => frequency.get(b)! - frequency.get(a)! || a - b)
  const ids = [...new Set([...hubs.slice(0, 96), ...(recent?.[0] ?? [])])]
  const rows: PageRow[] = []
  for (let i = 0; i < ids.length; i += 24) {
    rows.push(...await logseq.DB.q<PageRow[]>(detailQuery, ids.slice(i, i + 24)))
  }
  const byId = new Map<number, string>()
  const pages = rows.map(([id, value, title, createdAt, updatedAt, journalDay]) => {
    const uuid = typeof value === 'string' ? value : value.uuid
    byId.set(id, uuid)
    return { uuid, title, createdAt, updatedAt, journalDay, type: journalDay ? 'journal' : 'page' }
  })
  const degrees = new Map<string, number>()
  for (const [id, uuid] of byId) degrees.set(uuid, frequency.get(id) ?? 0)
  const edges = pairs.flatMap(([a, b]) => {
    const source = byId.get(a), target = byId.get(b)
    return source && target ? [{ source, target }] : []
  })
  const linkCount = links?.[1] ?? 0
  const totalEdges = sampled.length === linkCount ? pairs.length : linkCount
  return { pages, edges, degrees, totalPages: recent?.[1] ?? 0, totalEdges }
}
