import { logseq, ui } from '@logseq/libs'

type Status = {
  entity: number
  ident: string
  key: string
  title: string
  color: string
}

type Task = {
  entity: number
  uuid: string
  title: string
  statusIdent: string
  scheduled: number
  deadline: number
  pageUuid: string
  pageTitle: string
  createdAt: number
}

const STATUS_ORDER = [
  ['logseq.property/status.backlog', 'Backlog', '#64748b'],
  ['logseq.property/status.todo', 'Todo', '#2563eb'],
  ['logseq.property/status.doing', 'Doing', '#d97706'],
  ['logseq.property/status.in-review', 'In review', '#7c3aed'],
  ['logseq.property/status.done', 'Done', '#059669'],
  ['logseq.property/status.canceled', 'Canceled', '#6b7280'],
] as const

const INK = '#111827'
const MUTED = '#64748b'
const FAINT = '#94a3b8'
const LINE = '#e2e8f0'
const PAPER = '#ffffff'
const BOARD = '#f8fafc'
const MAX_TASKS = 240
const MAX_CARDS_PER_COLUMN = 10

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function numberValue(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) return Number(value)
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    for (const key of ['value', 'n', 'int64']) {
      const nested = record[key]
      if (typeof nested === 'number' && Number.isFinite(nested)) return nested
    }
  }
  return 0
}

function keywordText(value: unknown): string {
  if (typeof value === 'string') return value.replace(/^:/, '')
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    for (const key of ['keyword', 'name', 'value']) {
      const nested = record[key]
      if (typeof nested === 'string') return nested.replace(/^:/, '')
    }
  }
  return ''
}

function uuidText(value: unknown): string {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (typeof record.uuid === 'string') return record.uuid
    if (typeof record.value === 'string') return record.value
  }
  return ''
}

function collectRows(result: unknown, width: number): unknown[][] {
  const rows: unknown[][] = []
  const visit = (value: unknown): void => {
    if (!Array.isArray(value)) return
    if (value.length >= width && value.slice(0, width).every((item) => !Array.isArray(item))) {
      rows.push(value)
      return
    }
    for (const item of value) visit(item)
  }
  visit(result)
  return rows
}

function collectNumbers(value: unknown, output: number[] = []): number[] {
  if (typeof value === 'number' && Number.isFinite(value)) {
    output.push(value)
  } else if (Array.isArray(value)) {
    for (const item of value) collectNumbers(item, output)
  } else if (value && typeof value === 'object') {
    for (const item of Object.values(value as Record<string, unknown>)) collectNumbers(item, output)
  }
  return output
}

function clip(value: string, max = 92): string {
  const characters = Array.from(value.replace(/\s+/g, ' ').trim())
  return characters.length > max ? `${characters.slice(0, max - 1).join('')}…` : characters.join('')
}

function statusKey(ident: string): string {
  return ident.split('.').pop() || ident
}

function dateLabel(ms: number): string {
  if (!ms) return ''
  const date = new Date(ms)
  if (!Number.isFinite(date.getTime())) return ''
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function emptyDraft(): string {
  return ''
}

void logseq.ready(async () => {
  const tasks = logseq.state<Task[]>([])
  const statuses = logseq.state<Status[]>([])
  const loading = logseq.state(true)
  const statusMessage = logseq.state('Loading task statuses and cards…')
  const hideEmpty = logseq.state(true)
  const draft = logseq.state(emptyDraft())
  const draftColumn = logseq.state('logseq.property/status.todo')
  const movingUuid = logseq.state('')
  const creating = logseq.state(false)
  let loadGeneration = 0

  const fallbackStatuses: Status[] = STATUS_ORDER.map(([ident, title, color], index) => ({
    entity: 0,
    ident,
    key: statusKey(ident),
    title,
    color,
  }))

  async function loadStatuses(): Promise<Status[]> {
    const query = `[:find ?e ?ident ?title
      :where
      (or [?e :db/ident :logseq.property/status.backlog]
          [?e :db/ident :logseq.property/status.todo]
          [?e :db/ident :logseq.property/status.doing]
          [?e :db/ident :logseq.property/status.in-review]
          [?e :db/ident :logseq.property/status.done]
          [?e :db/ident :logseq.property/status.canceled])
      [?e :db/ident ?ident]
      [(get-else $ ?e :block/title "") ?title]]`
    const result = await logseq.DB.datascriptQuery(query)
    const found = collectRows(result, 3).map((row) => {
      const ident = keywordText(row[1])
      const fallback = STATUS_ORDER.find(([candidate]) => candidate === ident)
      return {
        entity: numberValue(row[0]),
        ident,
        key: statusKey(ident),
        title: text(row[2]) || fallback?.[1] || statusKey(ident),
        color: fallback?.[2] || '#64748b',
      }
    }).filter((status) => status.entity > 0 && status.ident)
    const byIdent = new Map(found.map((status) => [status.ident, status]))
    return STATUS_ORDER.map(([ident, title, color]) => byIdent.get(ident) ?? {
      entity: 0,
      ident,
      key: statusKey(ident),
      title,
      color,
    })
  }

  async function loadTasks(): Promise<void> {
    const generation = ++loadGeneration
    loading.value = true
    try {
      const nextStatuses = await loadStatuses()
      const idQuery = `[:find (max ${MAX_TASKS} ?e)
        :where
        [?e :block/tags ?tag]
        [?tag :db/ident :logseq.class/Task]
        [?e :logseq.property/status ?status]]`
      const idResult = await logseq.DB.datascriptQuery(idQuery)
      if (generation !== loadGeneration) return
      const entities = Array.from(new Set(collectNumbers(idResult).map((value) => Math.trunc(value)).filter((value) => value > 0))).slice(0, MAX_TASKS)
      const parsed: Task[] = []
      if (entities.length) {
        const query = `[:find ?e ?uuid ?title ?statusIdent ?scheduled ?deadline ?pageUuid ?pageTitle ?created
          :in $ [?e ...]
          :where
          [?e :block/tags ?tag]
          [?tag :db/ident :logseq.class/Task]
          [?e :block/uuid ?uuid]
          [(get-else $ ?e :block/title "") ?title]
          [?e :logseq.property/status ?status]
          [?status :db/ident ?statusIdent]
          [(get-else $ ?e :logseq.property/scheduled 0) ?scheduled]
          [(get-else $ ?e :logseq.property/deadline 0) ?deadline]
          [?e :block/page ?page]
          [?page :block/uuid ?pageUuid]
          [(get-else $ ?page :block/title "Untitled") ?pageTitle]
          [(get-else $ ?e :block/created-at 0) ?created]]`
        const result = await logseq.DB.datascriptQuery(query, entities)
        if (generation !== loadGeneration) return
        for (const row of collectRows(result, 9)) {
          const entity = numberValue(row[0])
          const uuid = uuidText(row[1])
          const statusIdent = keywordText(row[3])
          const pageTitle = text(row[7]) || 'Untitled'
          if (!entity || !uuid || !statusIdent || pageTitle === 'Recycle') continue
          parsed.push({
            entity,
            uuid,
            title: text(row[2]) || 'Untitled task',
            statusIdent,
            scheduled: numberValue(row[4]),
            deadline: numberValue(row[5]),
            pageUuid: uuidText(row[6]),
            pageTitle,
            createdAt: numberValue(row[8]),
          })
        }
      }
      parsed.sort((a, b) => b.createdAt - a.createdAt || b.entity - a.entity)
      statuses.value = nextStatuses
      tasks.value = parsed
      statusMessage.value = parsed.length
        ? `${parsed.length} newest task${parsed.length === 1 ? '' : 's'} on the board.`
        : 'No DB tasks yet. Create one in a column to start the board.'
    } catch (error) {
      if (generation !== loadGeneration) return
      statusMessage.value = error instanceof Error ? error.message : String(error)
    } finally {
      if (generation === loadGeneration) loading.value = false
    }
  }

  async function flushRender(): Promise<void> {
    try {
      await logseq.UI.setPopupVisible('main', true)
    } catch {
      /* best-effort visual refresh only */
    }
  }

  function statusFor(ident: string): Status {
    return statuses.value.find((status) => status.ident === ident) ?? fallbackStatuses.find((status) => status.ident === ident) ?? fallbackStatuses[1]
  }

  function neighborStatus(ident: string, direction: -1 | 1): Status | null {
    const order = STATUS_ORDER.map(([candidate]) => candidate)
    const index = order.indexOf(ident as any)
    if (index < 0) return null
    const nextIdent = order[index + direction]
    return nextIdent ? statusFor(nextIdent) : null
  }

  async function moveTask(task: Task, direction: -1 | 1): Promise<void> {
    const next = neighborStatus(task.statusIdent, direction)
    if (!next || movingUuid.value) return
    if (!next.entity) {
      statusMessage.value = `The ${next.title} status entity is unavailable in this graph.`
      return
    }
    movingUuid.value = task.uuid
    statusMessage.value = `Moving “${clip(task.title, 48)}” to ${next.title}…`
    try {
      await logseq.Editor.upsertBlockProperty(task.uuid, 'logseq.property/status', next.entity, { entityId: true })
      await loadTasks()
      statusMessage.value = `Moved “${clip(task.title, 48)}” to ${next.title}.`
    } catch (error) {
      statusMessage.value = error instanceof Error ? error.message : String(error)
    } finally {
      movingUuid.value = ''
      await flushRender()
    }
  }

  async function ensureTaskTag(): Promise<any | null> {
    try {
      const existing = await logseq.Editor.getTagsByName('Task')
      if (Array.isArray(existing) && existing.length) return existing[0]
    } catch {
      /* tag lookup below is the useful failure */
    }
    return null
  }

  async function createTask(status: Status): Promise<void> {
    const title = draft.value.replace(/\s+/g, ' ').trim()
    if (!title || creating.value) return
    if (!status.entity) {
      statusMessage.value = `The ${status.title} status entity is unavailable in this graph.`
      return
    }
    creating.value = true
    statusMessage.value = `Creating “${clip(title, 48)}” in ${status.title}…`
    let stage = 'read today page'
    try {
      const today = await logseq.Editor.getTodayPage()
      if (!today?.uuid) throw new Error('Today\'s journal page is unavailable.')
      stage = 'create block'
      const created = await logseq.Editor.appendBlockInPage(today.uuid, title)
      const uuid = typeof created === 'string' ? created : uuidText((created as any)?.uuid ?? created)
      if (!uuid) throw new Error('The host did not return the new task UUID.')
      stage = 'find task tag'
      const taskTag = await ensureTaskTag()
      if (!taskTag) throw new Error('The built-in Task tag is unavailable in this graph.')
      stage = 'tag task'
      await logseq.Editor.addBlockTag(uuid, taskTag.uuid ?? taskTag.id)
      stage = 'assign status'
      await logseq.Editor.upsertBlockProperty(uuid, 'logseq.property/status', status.entity, { entityId: true })
      draft.value = ''
      await loadTasks()
      statusMessage.value = `Created “${clip(title, 48)}” in ${status.title}.`
    } catch (error) {
      statusMessage.value = `${stage}: ${error instanceof Error ? error.message : String(error)}`
    } finally {
      creating.value = false
      await flushRender()
    }
  }

  function taskCard(task: Task): unknown {
    const status = statusFor(task.statusIdent)
    const chips = [
      task.deadline ? `Deadline ${dateLabel(task.deadline)}` : '',
      task.scheduled ? `Scheduled ${dateLabel(task.scheduled)}` : '',
    ].filter(Boolean)
    return ui.column({ gap: 8, padding: 11, background: PAPER, borderColor: LINE, borderWidth: 1, cornerRadius: 12, width: 218 }, [
      ui.row({ gap: 6, cross: 'center' }, [
        ui.circle({ diameter: 8, fill: status.color }),
        ui.text({ content: status.title, size: 11, weight: 650, color: status.color }),
      ]),
      ui.text({ content: clip(task.title, 110), size: 14, weight: 600, color: INK, lineHeight: 19 }),
      ui.text({ content: task.pageTitle, size: 11, color: FAINT }),
      ...(chips.length ? [ui.text({ content: chips.join(' · '), size: 11, color: MUTED, lineHeight: 16 })] : []),
      ui.row({ gap: 6, flexWrap: true }, [
        ui.button({
          label: '← Back',
          variant: 'outline',
          onPress: () => {
            void moveTask(task, -1)
          },
        }),
        ui.button({
          label: 'Forward →',
          variant: 'outline',
          onPress: () => {
            void moveTask(task, 1)
          },
        }),
        ui.button({
          label: 'Open',
          variant: 'ghost',
          onPress: () => {
            void logseq.App.navigate({ kind: 'block', uuid: task.uuid })
          },
        }),
      ]),
    ])
  }

  function columnFor(status: Status, columnTasks: Task[]): unknown {
    const selected = draftColumn.value === status.ident
    return ui.column({ gap: 8, padding: 9, background: BOARD, borderColor: selected ? status.color : LINE, borderWidth: 1, cornerRadius: 14, width: 242, shrink: 0 }, [
      ui.row({ gap: 7, cross: 'center' }, [
        ui.circle({ diameter: 9, fill: status.color }),
        ui.text({ content: status.title, size: 13, weight: 700, color: INK }),
        ui.text({ content: `${columnTasks.length}`, size: 12, color: FAINT }),
      ]),
      ui.row({ gap: 6 }, [
        ui.button({
          label: '+ Add here',
          variant: selected ? 'primary' : 'outline',
          onPress: () => {
            if (selected && draft.value.trim()) void createTask(status)
            else draftColumn.value = status.ident
          },
        }),
      ]),
      ...(columnTasks.length
        ? [
            ...columnTasks.slice(0, MAX_CARDS_PER_COLUMN).map(taskCard),
            ...(columnTasks.length > MAX_CARDS_PER_COLUMN
              ? [ui.text({ content: `+${columnTasks.length - MAX_CARDS_PER_COLUMN} more`, size: 11, color: FAINT, align: 'center' })]
              : []),
          ]
        : [ui.column({ padding: 14, cross: 'center' }, [ui.text({ content: 'No cards', size: 12, color: FAINT })])]),
    ])
  }

  await logseq.UI.popup(
    { key: 'main', title: 'Task Kanban', width: 0.92, height: 0.86, chrome: 'framed' },
    () => {
      const visibleStatuses = statuses.value.length ? statuses.value : fallbackStatuses
      const grouped = visibleStatuses.map((status) => ({ status, tasks: tasks.value.filter((task) => task.statusIdent === status.ident) }))
      const columns = grouped.filter(({ status, tasks: columnTasks }) => !hideEmpty.value || columnTasks.length > 0 || draftColumn.value === status.ident)
      const selectedStatus = visibleStatuses.find((status) => status.ident === draftColumn.value) ?? visibleStatuses[1]
      return ui.column({ gap: 10, padding: 2 }, [
        ui.row({ gap: 8, cross: 'end', flexWrap: true }, [
          ui.column({ widthViewport: 0.34 }, [
            ui.input({
              value: draft,
              placeholder: `New task in ${selectedStatus?.title ?? 'Todo'}…`,
              onChange: (args: any) => {
                draft.value = String(args?.value ?? '')
              },
              onSubmit: () => {
                if (selectedStatus) void createTask(selectedStatus)
              },
            }),
          ]),
          ui.button({
            label: `Add to ${selectedStatus?.title ?? 'Todo'}`,
            variant: 'primary',
            onPress: () => {
              if (selectedStatus) void createTask(selectedStatus)
            },
          }),
          ui.button({
            label: 'Refresh',
            variant: 'outline',
            onPress: () => {
              void loadTasks()
            },
          }),
          ui.row({ gap: 6, cross: 'center' }, [
            ui.checkbox({
              checked: hideEmpty,
              label: 'Hide empty columns',
              onToggle: () => {
                hideEmpty.value = !hideEmpty.value
              },
            }),
            ui.text({ content: 'Hide empty columns', size: 12, color: MUTED }),
          ]),
        ]),
        ui.text({ content: statusMessage.value, size: 12, color: MUTED, lineHeight: 17 }),
        ...(columns.length
          ? [ui.scroll(ui.row({ gap: 10, padding: 2 }, columns.map(({ status, tasks: columnTasks }) => columnFor(status, columnTasks))), 'horizontal')]
          : [
              ui.column({ main: 'center', cross: 'center', gap: 8, paddingVertical: 58 }, [
                ui.text({ content: 'No visible columns', size: 16, weight: 650, color: INK }),
                ui.text({ content: 'Turn off “Hide empty columns” or create the first task.', size: 13, color: MUTED }),
              ]),
            ]),
      ])
    }
  )

  const loadBoard = () => {
    void loadTasks()
  }

  await logseq.App.registerToolbarItem(
    { key: 'task-kanban-open', label: 'Open task kanban', icon: 'layout-kanban' },
    loadBoard
  )

  await logseq.App.registerCommandPalette(
    { key: 'task-kanban-palette', label: 'Task Kanban: open board' },
    () => {
      void logseq.UI.setPopupVisible('main', true)
      loadBoard()
    }
  )
})
