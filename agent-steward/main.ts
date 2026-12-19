import { logseq, ui } from '@logseq/libs'

type RawEdge = [sourceTitle: string, sourceUuid: string, targetTitle: string, targetUuid: string]
type AgentName = 'Graph Gardener' | 'Journal Analyst' | 'Entity Curator'
type FindingKind = 'orphan' | 'backlink' | 'duplicate' | 'journal-insight' | 'entity-type'

type Finding = {
  id: string
  agent: AgentName
  kind: FindingKind
  title: string
  evidence: string
  actionLabel: string
  sourceTitle?: string
  targetTitle?: string
  targetUuid?: string
  entityType?: string
  report?: string
}

type RawJournal = [uuid: string, day: number]

type PageMeta = {
  id: number
  uuid: string
  name: string
  title: string
  createdAt?: number
  updatedAt?: number
}

type BlockNode = {
  uuid?: string
  content?: string
  marker?: unknown
  children?: BlockNode[]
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
const STEWARD_PAGE = 'Agent Steward'
const MAX_FINDINGS = 14
const INK = '#e2e8f0'
const MUTED = '#94a3b8'
const PANEL = '#0f172a'
const LINE = '#334155'
const BLUE = '#38bdf8'
const GREEN = '#34d399'
const PURPLE = '#a78bfa'
const AMBER = '#fbbf24'

function shortHash(value: string): string {
  let hash = 5381
  for (let index = 0; index < value.length; index += 1) {
    hash = (((hash << 5) + hash) ^ value.charCodeAt(index)) >>> 0
  }
  return hash.toString(36)
}

function clip(value: string, length = 180): string {
  const chars = Array.from(value)
  return chars.length > length ? `${chars.slice(0, length - 1).join('')}…` : value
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
  return `${text.slice(0, end)}\n… [truncated]`
}

function normalizeRows(rows: unknown): RawEdge[] {
  if (!Array.isArray(rows)) return []
  return rows.filter((row): row is RawEdge =>
    Array.isArray(row) && row.length >= 4 && row.every((value) => typeof value === 'string')
  )
}

function normalizeJournalRows(rows: unknown): RawJournal[] {
  return (Array.isArray(rows) ? rows : []).filter((row): row is RawJournal =>
    Array.isArray(row) && row.length >= 2 && typeof row[0] === 'string' && typeof row[1] === 'number' && Number.isFinite(row[1])
  ) as RawJournal[]
}

function normalizeConcept(title: string): string {
  const compact = title.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, '')
  let normalized = compact.replace(/\p{M}+/gu, '') ? compact : title.toLowerCase().replace(/\s+/gu, '')
  if (normalized.length > 4 && normalized.endsWith('s')) normalized = normalized.slice(0, -1)
  return normalized
}

function looksJournal(page: PageMeta, journalUuids: Set<string>): boolean {
  if (journalUuids.has(page.uuid)) return true
  const explicitType = (page as any).type
  if (typeof explicitType === 'string' && explicitType) return explicitType === 'journal'
  const legacyJournal = (page as any)['journal?']
  return legacyJournal === true
}

function flattenBlocks(blocks: BlockNode[], output: string[] = [], depth = 0): string[] {
  for (const block of blocks) {
    const content = String(block.content ?? '').trim()
    if (content) output.push(`${'  '.repeat(Math.min(depth, 4))}${content}`)
    if (Array.isArray(block.children)) flattenBlocks(block.children, output, depth + 1)
  }
  return output
}

function flattenBlockNodes(blocks: BlockNode[], output: BlockNode[] = []): BlockNode[] {
  for (const block of blocks) {
    output.push(block)
    if (Array.isArray(block.children)) flattenBlockNodes(block.children, output)
  }
  return output
}

function taskMarker(block: BlockNode): string {
  const explicit = String(block.marker ?? '').trim().toUpperCase()
  if (explicit) return explicit
  const first = String(block.content ?? '').trim().split(/\s+/, 1)[0]?.toUpperCase() ?? ''
  return ['TODO', 'DOING', 'NOW', 'LATER', 'DONE'].includes(first) ? first : ''
}

function pageReferenceCounts(lines: string[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const line of lines) {
    const matches = line.match(/\[\[[^\]]+\]\]/g) ?? []
    for (const match of matches) {
      const name = match.slice(2, -2)
      counts.set(name, (counts.get(name) ?? 0) + 1)
    }
  }
  return counts
}

function errorText(error: unknown): string {
  return error instanceof Error && error.message ? error.message : String(error ?? 'unknown error')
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

void logseq.ready(async () => {
  await logseq.useSettingsSchema([
    { key: 'baseUrl', type: 'string', title: 'OpenAI-compatible base URL', default: 'http://127.0.0.1:11434/v1' },
    { key: 'model', type: 'string', title: 'Model', default: 'llama3.1' },
    { key: 'apiKey', type: 'string', title: 'API key', description: 'Optional for hosted providers; local Ollama can leave this empty.' },
  ] as never)

  const findings = logseq.state<Finding[]>([])
  const appliedIds = logseq.state<string[]>([])
  const scanning = logseq.state(false)
  const enriching = logseq.state(false)
  const status = logseq.state('Run a scan. The agents inspect structure locally and never rewrite the graph without review.')
  const aiSummary = logseq.state('')
  let scanGeneration = 0

  async function ensureStewardPage(): Promise<{ uuid: string }> {
    const existing = await logseq.Editor.getPage(STEWARD_PAGE) as any
    if (existing?.uuid) return existing
    return await logseq.Editor.createPage(STEWARD_PAGE, {}, { redirect: false }) as any
  }

  async function todayPage(): Promise<any> {
    return await logseq.Editor.getTodayPage() as any
  }

  async function scanGraph(): Promise<void> {
    if (scanning.value) return
    scanning.value = true
    const generation = ++scanGeneration
    findings.value = []
    aiSummary.value = ''
    status.value = 'Agents are scanning the graph…'
    try {
      const allPages = ((await logseq.Editor.getAllPages()) as PageMeta[])
        .filter((page) => page?.uuid && page.title)
      const pages = allPages.filter((page) => page.title !== STEWARD_PAGE)
      const rows = normalizeRows(await logseq.DB.q(EDGE_QUERY))
      const journalUuids = new Set(normalizeJournalRows(await logseq.DB.q(JOURNAL_QUERY)).map(([uuid]) => uuid))
      const byUuid = new Map(allPages.map((page) => [page.uuid, page]))
      const inbound = new Map<string, Set<string>>()
      const outbound = new Map<string, Set<string>>()
      const pairKeys = new Set<string>()
      const uniqueEdges: RawEdge[] = []
      for (const row of rows) {
        const [, sourceUuid, , targetUuid] = row
        if (!byUuid.has(sourceUuid) || !byUuid.has(targetUuid) || sourceUuid === targetUuid) continue
        const key = `${sourceUuid}->${targetUuid}`
        if (!pairKeys.has(key)) {
          pairKeys.add(key)
          uniqueEdges.push(row)
        }
        if (!outbound.has(sourceUuid)) outbound.set(sourceUuid, new Set())
        if (!inbound.has(targetUuid)) inbound.set(targetUuid, new Set())
        outbound.get(sourceUuid)!.add(targetUuid)
        inbound.get(targetUuid)!.add(sourceUuid)
      }
      const degree = (uuid: string) => (inbound.get(uuid)?.size ?? 0) + (outbound.get(uuid)?.size ?? 0)
      const next: Finding[] = []

      const orphans = pages
        .filter((page) => !looksJournal(page, journalUuids) && degree(page.uuid) === 0)
        .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
        .slice(0, 4)
      for (const page of orphans) {
        next.push({
          id: `orphan:${page.uuid}`,
          agent: 'Graph Gardener',
          kind: 'orphan',
          title: `Orphan page: ${page.title}`,
          evidence: 'No inbound or outbound page references were found. Applying adds a clearly marked rediscovery link to today\'s journal.',
          actionLabel: 'Link from today',
          targetTitle: page.title,
          targetUuid: page.uuid,
        })
      }

      const reversePairs = new Set(uniqueEdges.map((row) => `${row[3]}->${row[1]}`))
      const backlinks = uniqueEdges
        .filter((row) => !reversePairs.has(`${row[1]}->${row[3]}`))
        .sort((a, b) => degree(b[3]) - degree(a[3]))
        .slice(0, 4)
      for (const row of backlinks) {
        next.push({
          id: `backlink:${row[1]}:${row[3]}`,
          agent: 'Graph Gardener',
          kind: 'backlink',
          title: `Possible missing backlink: ${row[2]} → ${row[0]}`,
          evidence: `${row[0]} references ${row[2]}, but the target page does not reference it back. Applying adds one explicit Related link for review.`,
          actionLabel: 'Add backlink',
          sourceTitle: row[0],
          targetTitle: row[2],
          targetUuid: row[3],
        })
      }

      const conceptGroups = new Map<string, PageMeta[]>()
      for (const page of pages) {
        if (looksJournal(page, journalUuids)) continue
        const key = normalizeConcept(page.title)
        if (!key) continue
        if (!conceptGroups.has(key)) conceptGroups.set(key, [])
        conceptGroups.get(key)!.push(page)
      }
      const duplicates = [...conceptGroups.values()]
        .filter((group) => group.length > 1)
        .slice(0, 3)
      for (const group of duplicates) {
        const titles = group.map((page) => page.title).sort()
        next.push({
          id: `duplicate:${titles.join('|')}`,
          agent: 'Graph Gardener',
          kind: 'duplicate',
          title: `Possible duplicate concept: ${titles.join(' / ')}`,
          evidence: 'Titles normalize to the same concept after case, punctuation, and simple plural normalization. Applying writes a merge-review note instead of merging automatically.',
          actionLabel: 'Write merge plan',
          targetTitle: titles[0],
          report: `Merge review: ${titles.map((title) => `[[${title}]]`).join(' / ')} — compare scope, choose a canonical page, then manually move or rewrite references.`,
        })
      }

      const entityCandidates = pages
        .filter((page) => !looksJournal(page, journalUuids) && degree(page.uuid) >= 2)
        .sort((a, b) => degree(b.uuid) - degree(a.uuid))
        .slice(0, 8)
      let entityCount = 0
      for (const page of entityCandidates) {
        if (entityCount >= 3) break
        try {
          const tree = await logseq.Editor.getPageBlocksTree(page.uuid) as BlockNode[]
          const lines = flattenBlocks(tree).slice(0, 12)
          const hasClassification = lines.some((line) => /(^|\s)(type|tags)::/i.test(line) || /#(?:\w|-)+/.test(line))
          if (hasClassification) continue
          const entityType = /(^|\/)projects?(\/|$)/i.test(page.name) || /project/i.test(page.title) ? 'project' : /(^|\/)people(\/|$)|(^|\/)persons?(\/|$)/i.test(page.name) ? 'person' : 'concept'
          next.push({
            id: `entity:${page.uuid}`,
            agent: 'Entity Curator',
            kind: 'entity-type',
            title: `Unclassified entity page: ${page.title}`,
            evidence: `The page has ${degree(page.uuid)} graph connections but no visible type or tag classification in its first blocks. Applying adds a reviewable type property.`,
            actionLabel: `Mark ${entityType}`,
            targetTitle: page.title,
            targetUuid: page.uuid,
            entityType,
          })
          entityCount += 1
        } catch {
          // A page that cannot be read is simply skipped; structural findings remain useful.
        }
      }

      const today = await todayPage()
      if (today?.uuid) {
        const tree = await logseq.Editor.getPageBlocksTree(today.uuid) as BlockNode[]
        const lines = flattenBlocks(tree)
        const markers = flattenBlockNodes(tree).map(taskMarker)
        const openTasks = markers.filter((marker) => ['TODO', 'DOING', 'NOW', 'LATER'].includes(marker)).length
        const doneTasks = markers.filter((marker) => marker === 'DONE').length
        const userLines = lines.filter((line) => !line.includes('Agent Steward insight:'))
        const topics = [...pageReferenceCounts(userLines).entries()]
          .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
          .slice(0, 3)
          .map(([name]) => `[[${name}]]`)
        const report = `Agent Steward insight: ${openTasks} open task${openTasks === 1 ? '' : 's'}, ${doneTasks} completed${topics.length ? `; active topics ${topics.join(', ')}` : '; no strong recurring page topics yet'}.`
        next.unshift({
          id: `journal:${today.uuid}:${shortHash(report)}`,
          agent: 'Journal Analyst',
          kind: 'journal-insight',
          title: 'Today insight is ready',
          evidence: `${lines.length ? `${lines.length} journal blocks analyzed.` : 'Today has no blocks yet.'} Applying appends this additive insight to today\'s journal.`,
          actionLabel: 'Write insight',
          targetUuid: today.uuid,
          report,
        })
      }

      if (generation !== scanGeneration) return
      findings.value = next.slice(0, MAX_FINDINGS)
      status.value = next.length
        ? `${next.length} evidence-backed suggestion${next.length === 1 ? '' : 's'} across ${pages.length} pages and ${uniqueEdges.length} unique page links.`
        : `No stewardship suggestions found across ${pages.length} pages and ${uniqueEdges.length} unique page links.`
    } catch (error) {
      status.value = `Scan failed: ${errorText(error)}`
    } finally {
      if (generation === scanGeneration) scanning.value = false
    }
  }

  async function applyFinding(finding: Finding): Promise<void> {
    if (appliedIds.value.includes(finding.id)) return
    status.value = `Applying: ${finding.title}`
    try {
      if (finding.kind === 'orphan') {
        const today = await todayPage()
        if (!today?.uuid) throw new Error('No today journal is available')
        await logseq.Editor.appendBlockInPage(
          today.uuid,
          `Rediscovered orphan note: [[${finding.targetTitle}]] — suggested by Agent Steward.`,
        )
      } else if (finding.kind === 'backlink') {
        if (!finding.targetUuid) throw new Error('Missing target page')
        await logseq.Editor.appendBlockInPage(
          finding.targetUuid,
          `Related: [[${finding.sourceTitle}]] — backlink suggested by Agent Steward.`,
        )
      } else if (finding.kind === 'duplicate') {
        const page = await ensureStewardPage()
        await logseq.Editor.appendBlockInPage(page.uuid, finding.report ?? finding.title)
      } else if (finding.kind === 'entity-type') {
        if (!finding.targetUuid || !finding.entityType) throw new Error('Missing entity target')
        await logseq.Editor.prependBlockInPage(finding.targetUuid, `type:: ${finding.entityType}`)
      } else if (finding.kind === 'journal-insight') {
        if (!finding.targetUuid || !finding.report) throw new Error('Missing journal target')
        await logseq.Editor.appendBlockInPage(finding.targetUuid, finding.report)
      }
      appliedIds.value = [...appliedIds.value, finding.id]
      status.value = `Applied: ${finding.title}`
    } catch (error) {
      status.value = `Apply failed: ${errorText(error)}`
    }
  }

  async function enrichWithAi(): Promise<void> {
    if (enriching.value) return
    if (!findings.value.length) {
      status.value = 'Run a scan before asking for an AI brief.'
      return
    }
    enriching.value = true
    aiSummary.value = ''
    status.value = 'AI agent is refining the evidence brief…'
    try {
      const settings = (await logseq.Settings.all()) as Record<string, unknown>
      const baseUrl = settingString(settings, 'baseUrl', 'http://127.0.0.1:11434/v1').replace(/\/+$/, '')
      const model = settingString(settings, 'model', 'llama3.1')
      const apiKey = settingString(settings, 'apiKey', '')
      if (insecureRemoteHttp(baseUrl)) {
        throw new Error('cleartext HTTP is only allowed for loopback providers; use HTTPS or a local Ollama endpoint')
      }
      const brief = findings.value.slice(0, 10).map((finding, index) =>
        `${index + 1}. [${finding.agent}] ${finding.title}\nEvidence: ${finding.evidence}`,
      ).join('\n')
      const response = await logseq.Network.fetch({
        url: `${baseUrl}/chat/completions`,
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(apiKey ? { authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify({
          model,
          stream: false,
          messages: [
            {
              role: 'system',
              content: 'You are the coordinating steward inside Logseq. Prioritize the supplied evidence-backed graph maintenance findings. Be concise, skeptical, and never instruct automatic destructive merges.',
            },
            {
              role: 'user',
              content: `Write a short operations brief with the three highest-value next actions.\n\n${capBytes(brief, 6000)}`,
            },
          ],
        }),
      })
      if (response.status < 200 || response.status >= 300) {
        throw new Error(`provider returned HTTP ${response.status}: ${clip(response.body ?? '', 160)}`)
      }
      const parsed = JSON.parse(response.body) as { choices?: Array<{ message?: { content?: unknown } }> }
      const content = parsed.choices?.[0]?.message?.content
      if (typeof content !== 'string' || !content.trim()) throw new Error('provider returned an empty brief')
      aiSummary.value = capBytes(content.trim(), 5000)
      status.value = 'AI brief ready. Deterministic scan results remain the source of truth.'
    } catch (error) {
      status.value = `AI brief unavailable: ${errorText(error)}`
    } finally {
      enriching.value = false
    }
  }

  function agentCard(name: AgentName, role: string, color: string): unknown {
    const count = findings.value.filter((finding) => finding.agent === name).length
    return ui.column({ gap: 5, padding: 12, widthViewport: 0.22, background: '#151a21', borderColor: color, borderWidth: 1, cornerRadius: 14 }, [
      ui.text({ content: name, size: 13, weight: 750, color }),
      ui.text({ content: role, size: 11, color: MUTED, lineHeight: 15 }),
      ui.text({ content: `${count} suggestion${count === 1 ? '' : 's'}`, size: 11, weight: 700, color: INK }),
    ])
  }

  function findingCard(finding: Finding): unknown {
    const applied = appliedIds.value.includes(finding.id)
    return ui.column({ gap: 7, padding: 12, background: '#151a21', borderColor: applied ? GREEN : LINE, borderWidth: 1, cornerRadius: 14 }, [
      ui.row({ main: 'space-between', cross: 'center', gap: 8 }, [
        ui.column({ gap: 3, widthViewport: 0.46 }, [
          ui.text({ content: finding.title, size: 14, weight: 700, color: INK, lineHeight: 19 }),
          ui.text({ content: finding.agent, size: 11, weight: 700, color: finding.agent === 'Graph Gardener' ? BLUE : finding.agent === 'Journal Analyst' ? AMBER : PURPLE }),
        ]),
        applied
          ? ui.row({ paddingHorizontal: 10, paddingVertical: 7, background: '#064e3b', borderColor: GREEN, borderWidth: 1, cornerRadius: 8 }, [
              ui.text({ content: 'Applied', size: 12, weight: 700, color: '#a7f3d0' }),
            ])
          : ui.button({
              label: finding.actionLabel,
              variant: 'outline',
              onPress: () => {
                void applyFinding(finding)
              },
            }),
      ]),
      ui.text({ content: clip(finding.evidence, 180), size: 12, color: MUTED, lineHeight: 17 }),
      ...(finding.report ? [ui.text({ content: clip(finding.report, 220), size: 12, color: INK, lineHeight: 17 })] : []),
    ])
  }

  await logseq.UI.popup(
    { key: 'main', title: 'Agent Steward', width: 0.72, height: 0.78, chrome: 'framed' },
    () => {
      const cards = findings.value.map(findingCard)
      return ui.column({ gap: 10, padding: 14, background: PANEL }, [
        ui.row({ main: 'space-between', cross: 'center' }, [
          ui.column({ gap: 3 }, [
            ui.text({ content: 'Agent Steward', size: 22, weight: 800, color: INK }),
            ui.text({ content: 'Review-first graph maintenance', size: 12, color: MUTED }),
          ]),
          ui.row({ gap: 8 }, [
            ui.button({ label: scanning.value ? 'Scanning…' : 'Scan graph', variant: 'primary', onPress: () => void scanGraph() }),
            ui.button({ label: enriching.value ? 'Thinking…' : 'AI brief', variant: 'outline', onPress: () => void enrichWithAi() }),
            ui.button({ label: 'Close', variant: 'ghost', onPress: () => void logseq.UI.setPopupVisible('main', false) }),
          ]),
        ]),
        ui.row({ gap: 8, flexWrap: true }, [
          agentCard('Graph Gardener', 'Orphans, duplicate concepts, and missing backlinks', BLUE),
          agentCard('Journal Analyst', 'Daily insight and knowledge-gap signals', AMBER),
          agentCard('Entity Curator', 'Entity classification and maintenance suggestions', PURPLE),
        ]),
        ui.text({ content: status.value, size: 12, color: INK, lineHeight: 17 }),
        ...(aiSummary.value
          ? [ui.column({ gap: 5, padding: 10, background: '#172033', borderColor: '#4263eb', borderWidth: 1, cornerRadius: 10 }, [
              ui.text({ content: 'Coordinating agent brief', size: 12, weight: 800, color: BLUE }),
              ui.text({ content: clip(aiSummary.value, 1200), size: 12, color: INK, lineHeight: 17 }),
            ])]
          : []),
        ...(cards.length
          ? [ui.scroll(ui.column({ gap: 8, padding: 2 }, cards))]
          : [ui.column({ main: 'center', cross: 'center', gap: 8, padding: 22 }, [
              ui.text({ content: 'No queue yet', size: 16, weight: 750, color: INK }),
              ui.text({ content: 'Run a scan to inspect the real graph. AI enrichment is optional.', size: 12, color: MUTED }),
            ])]),
      ])
    },
  )

  const open = (): void => {
    void logseq.UI.setPopupVisible('main', true)
    if (!findings.value.length && !scanning.value) void scanGraph()
  }

  await logseq.App.registerToolbarItem(
    { key: 'agent-steward', label: 'Open Agent Steward', icon: 'hierarchy' },
    open,
  )
  await logseq.App.registerCommandPalette(
    { key: 'agent-steward-open', label: 'Agent Steward: open console' },
    open,
  )
})
