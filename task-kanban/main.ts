import { queryRows } from '../shared/query-rows'
import { logseq, ui, type UiTree } from '@logseq/libs'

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

const MAX_TASKS = 240
const MAX_VISIBLE_CARDS = 24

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

void logseq.ready(async () => {
  const tasks = logseq.state<Task[]>([])
  const statuses = logseq.state<Status[]>([])
  const loading = logseq.state(true)
  const statusMessage = logseq.state('Loading task statuses and cards…')
  const hideEmpty = logseq.state(true)
  const filter = logseq.state('')
  const draft = logseq.state('')
  const draftColumn = logseq.state('logseq.property/status.todo')
  const creating = logseq.state(false)
  const movingUuid = logseq.state('')
  const pages = logseq.state<Record<string, number>>({})
  const filterRevision = logseq.state(0)
  let loadGeneration = 0

  const fallbackStatuses: Status[] = STATUS_ORDER.map(([ident, title, color]) => ({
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

  async function loadTasks(success?: string): Promise<void> {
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
        const result = await queryRows(query, entities, () => generation === loadGeneration)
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
      statusMessage.value = success ?? (parsed.length
        ? `${parsed.length} newest task${parsed.length === 1 ? '' : 's'} on the board.`
        : 'Add a task to start your board.')
    } catch (error) {
      if (generation !== loadGeneration) return
      statusMessage.value = `${success ?? 'Could not load the board.'} Refresh to try again. ${error instanceof Error ? error.message : String(error)}`
    } finally {
      if (generation === loadGeneration) loading.value = false
    }
  }

  async function openEditor(uuid?: string) {
    try {
      if (uuid) {
        await logseq.App.navigate({ kind: 'block', uuid })
      } else {
        const today = new Date()
        await logseq.App.navigate({ kind: 'journal', date: dateLabel(today.getTime()) })
      }
      await logseq.UI.setPopupVisible('main', false)
    } catch (error) {
      statusMessage.value = error instanceof Error ? error.message : String(error)
    }
  }

  async function moveTask(task: Task, target: Status) {
    if (movingUuid.value) return
    movingUuid.value = task.uuid
    statusMessage.value = `Moving “${clip(task.title, 48)}” to ${target.title}…`
    try {
      await logseq.Editor.upsertBlockProperty(task.uuid, 'logseq.property/status', target.entity, { entityId: true })
      await loadTasks(`Moved “${clip(task.title, 48)}” to ${target.title}.`)
    } catch (error) {
      statusMessage.value = error instanceof Error ? error.message : String(error)
    } finally {
      movingUuid.value = ''
    }
  }

  async function createTask(status: Status) {
    if (creating.value) return
    const title = draft.value.replace(/\s+/g, ' ').trim()
    if (!title || !status.entity) {
      statusMessage.value = title ? `The ${status.title} status is unavailable. Choose a different column.` : 'Type a task title first.'
      return
    }
    creating.value = true
    statusMessage.value = `Adding “${clip(title, 48)}” to ${status.title}…`
    try {
      const today = await logseq.Editor.getTodayPage()
      if (!today?.uuid) throw new Error("Open today's journal before adding tasks.")
      await logseq.Editor.appendBlockInPage(today.uuid, title, {
        properties: { 'logseq.property/status': status.entity },
      })
      draft.value = ''
      pages.value = { ...pages.value, [status.ident]: 0 }
      filter.value = ''
      await loadTasks(`Added “${clip(title, 48)}” to ${status.title}.`)
    } catch (error) {
      statusMessage.value = error instanceof Error ? error.message : String(error)
    } finally {
      creating.value = false
    }
  }

  function taskCard(task: Task): UiTree {
    const index = statuses.value.findIndex(status => status.ident === task.statusIdent)
    const moves = [-1, 1].flatMap(direction => {
      const next = statuses.value[index + direction]
      if (index < 0 || !next?.entity) return []
      return [ui.button({
        label: direction < 0 ? `← ${next.title}` : `${next.title} →`,
        variant: 'outline',
        onPress: () => moveTask(task, next),
      })]
    })
    const chips = [
      task.deadline ? `Deadline ${dateLabel(task.deadline)}` : '',
      task.scheduled ? `Scheduled ${dateLabel(task.scheduled)}` : '',
    ].filter(Boolean)
    return ui.column({ gap: 8, padding: 11, background: 'card', borderColor: 'border', borderWidth: 1, cornerRadius: 12, width: 218 }, [
      ui.text({ content: clip(task.title, 110), size: 14, weight: 600, color: 'foreground', lineHeight: 19 }),
      ui.text({ content: clip(task.pageTitle, 66), size: 12, color: 'muted-foreground' }),
      ...(chips.length ? [ui.text({ content: chips.join(' · '), size: 11, color: 'muted-foreground', lineHeight: 16 })] : []),
      ui.row({ gap: 6, flexWrap: true }, [
        ...moves,
        ui.button({ label: 'Open task', variant: 'ghost', onPress: () => openEditor(task.uuid) }),
      ]),
    ])
  }

  function columnFor(status: Status, columnTasks: Task[], pageSize: number): UiTree {
    const selected = draftColumn.value === status.ident
    const last = Math.ceil(columnTasks.length / pageSize) - 1
    const page = Math.max(0, Math.min(last, pages.value[status.ident] ?? 0))
    const start = page * pageSize
    const turn = (offset: number) => { pages.value = { ...pages.value, [status.ident]: page + offset } }
    return ui.column({ gap: 8, padding: 9, background: 'secondary', borderColor: selected ? status.color : 'border', borderWidth: 1, cornerRadius: 14, width: 242, shrink: 0 }, [
      ui.row({ gap: 7, cross: 'center' }, [
        ui.circle({ diameter: 9, fill: status.color }),
        ui.text({ content: status.title, size: 13, weight: 700, color: 'foreground' }),
        ui.text({ content: `${columnTasks.length}`, size: 12, color: 'muted-foreground' }),
      ]),
      ...(status.entity ? [ui.button({
        label: selected ? '+ Add here' : 'Select for new tasks',
        variant: selected ? 'outline' : 'ghost',
        onPress: () => {
          if (selected) return createTask(status)
          draftColumn.value = status.ident
        },
      })] : []),
      ...(last > 0 ? [ui.row({ gap: 6, cross: 'center', flexWrap: true }, [
        ...(page > 0 ? [ui.button({ label: 'Newer', variant: 'ghost', onPress: () => turn(-1) })] : []),
        ui.text({ content: `${page + 1} / ${last + 1}`, size: 12, color: 'muted-foreground' }),
        ...(page < last ? [ui.button({ label: 'Older', variant: 'ghost', onPress: () => turn(1) })] : []),
      ])] : []),
      ...(columnTasks.length
        ? columnTasks.slice(start, start + pageSize).map(taskCard)
        : [ui.column({ padding: 14, cross: 'center' }, [ui.text({ content: 'No cards', size: 12, color: 'muted-foreground' })])]),
    ])
  }

  await logseq.UI.popup(
    { key: 'main', title: 'Task Kanban', width: 0.92, height: 0.86, chrome: 'framed' },
    () => {
      const visibleStatuses = statuses.value.length ? statuses.value : fallbackStatuses
      const selected = visibleStatuses.find(status => status.ident === draftColumn.value)!
      const query = filter.value.trim().toLowerCase()
      const matches = tasks.value.filter(task => !query ||
        task.title.toLowerCase().includes(query) || task.pageTitle.toLowerCase().includes(query))
      const columns = visibleStatuses.map(status => ({
        status, tasks: matches.filter(task => task.statusIdent === status.ident),
      })).filter(column => !hideEmpty.value || column.tasks.length || (!query && selected === column.status))
      const populated = columns.filter(column => column.tasks.length).length
      const pageSize = Math.min(10, Math.floor(MAX_VISIBLE_CARDS / Math.max(1, populated)))
      return ui.column({ gap: 10, padding: 2 }, [
        ui.row({ gap: 8, cross: 'end', flexWrap: true }, [
          ui.column({ widthViewport: 0.34 }, [
            ui.searchField({
              value: filter,
              placeholder: 'Filter by task or page…',
              onChange: ({ value }) => {
                filter.value = value
                filterRevision.value++
                pages.value = {}
              },
            }),
          ]),
          ui.button({ label: "Today's journal", variant: 'ghost', onPress: () => openEditor() }),
          ui.button({
            label: loading.value ? 'Refreshing…' : 'Refresh',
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
            ui.text({ content: 'Hide empty columns', size: 12, color: 'muted-foreground' }),
          ]),
        ]),
        ui.row({ gap: 8, cross: 'center', flexWrap: true }, [
          ui.column({ widthViewport: 0.34 }, [ui.input({
            value: draft,
            placeholder: `New task in ${selected.title}…`,
            onChange: ({ value }) => { draft.value = value },
            onSubmit: () => createTask(selected),
          })]),
          ui.button({ label: creating.value ? 'Adding…' : `Add to ${selected.title}`, variant: 'primary', onPress: () => createTask(selected) }),
        ]),
        ui.text({ content: statusMessage.value, size: 12, color: 'muted-foreground', lineHeight: 17 }),
        ui.viewport(columns.length
          ? ui.scroll(ui.row({ gap: 10, padding: 2 }, columns.map(({ status, tasks: columnTasks }) => columnFor(status, columnTasks, pageSize))), 'horizontal')
          : ui.column({ main: 'center', cross: 'center', gap: 8, paddingVertical: 58 }, [
              ui.text({ content: query ? 'No matching tasks' : 'No visible columns', size: 16, weight: 650, color: 'foreground' }),
              ui.text({ content: query ? 'Try a different task title or page name.' : 'Turn off “Hide empty columns” to see the workflow.', size: 13, color: 'muted-foreground' }),
            ]), { anchor: 'start', resetToken: filterRevision.value }),
      ])
    }
  )

  await logseq.App.registerToolbarItem(
    { key: 'task-kanban-open', label: 'Open task kanban', icon: 'layout-kanban' },
    () => loadTasks()
  )

  await logseq.App.registerCommandPalette(
    { key: 'task-kanban-palette', label: 'Task Kanban: open board' },
    () => {
      void logseq.UI.setPopupVisible('main', true)
      return loadTasks()
    }
  )
})
