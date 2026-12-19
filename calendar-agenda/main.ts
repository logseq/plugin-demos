import { logseq, ui } from '@logseq/libs'

type Task = {
  entity: number
  uuid: string
  title: string
  statusIdent: string
  scheduled: number
  deadline: number
  pageUuid: string
  pageTitle: string
}

type JournalEntry = {
  uuid: string
  title: string
  order: string
}

type DayInfo = {
  journals: Map<number, string>
  taskCounts: Map<number, number>
}

const INK = '#111827'
const MUTED = '#64748b'
const FAINT = '#94a3b8'
const LINE = '#e2e8f0'
const PAPER = '#ffffff'
const SOFT = '#f8fafc'
const BLUE = '#2563eb'
const AMBER = '#d97706'
const GREEN = '#059669'
const MAX_TASKS = 300
const MAX_AGENDA_TASKS = 24
const MAX_JOURNAL_ENTRIES = 10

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

function clip(value: string, max = 82): string {
  const characters = Array.from(value.replace(/\s+/g, ' ').trim())
  return characters.length > max ? `${characters.slice(0, max - 1).join('')}…` : characters.join('')
}

function pad(value: number): string {
  return `${value}`.padStart(2, '0')
}

function dayInt(year: number, month: number, day: number): number {
  return year * 10000 + month * 100 + day
}

function parseDayInt(value: number): { year: number; month: number; day: number } {
  const day = value % 100
  const month = Math.floor(value / 100) % 100
  const year = Math.floor(value / 10000)
  return { year, month, day }
}

function sameDay(ms: number, target: number): boolean {
  if (!ms || !target) return false
  const date = new Date(ms)
  const parsed = parseDayInt(target)
  return date.getFullYear() === parsed.year && date.getMonth() + 1 === parsed.month && date.getDate() === parsed.day
}

function dateMs(day: number): number {
  const parsed = parseDayInt(day)
  return new Date(parsed.year, parsed.month - 1, parsed.day, 12, 0, 0, 0).getTime()
}

function todayInt(): number {
  const now = new Date()
  return dayInt(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function monthLabel(year: number, month: number): string {
  return `${MONTH_NAMES[month - 1]} ${year}`
}

function selectedLabel(day: number): string {
  const parsed = parseDayInt(day)
  const weekday = WEEKDAY_NAMES[new Date(parsed.year, parsed.month - 1, parsed.day).getDay()]
  return `${weekday}, ${MONTH_NAMES[parsed.month - 1].slice(0, 3)} ${parsed.day}`
}

function ordinal(day: number): string {
  if (day >= 11 && day <= 13) return `${day}th`
  if (day % 10 === 1) return `${day}st`
  if (day % 10 === 2) return `${day}nd`
  if (day % 10 === 3) return `${day}rd`
  return `${day}th`
}

function journalTitle(day: number): string {
  const parsed = parseDayInt(day)
  return `${MONTH_NAMES[parsed.month - 1].slice(0, 3)} ${ordinal(parsed.day)}, ${parsed.year}`
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

function statusLabel(ident: string): string {
  const key = ident.split('.').pop() || 'todo'
  return key.split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ')
}

function statusColor(ident: string): string {
  if (ident.endsWith('.done')) return GREEN
  if (ident.endsWith('.doing')) return AMBER
  if (ident.endsWith('.in-review')) return '#7c3aed'
  if (ident.endsWith('.canceled')) return FAINT
  return BLUE
}

void logseq.ready(async () => {
  const initialToday = todayInt()
  const initial = parseDayInt(initialToday)
  const year = logseq.state(initial.year)
  const month = logseq.state(initial.month)
  const selectedDay = logseq.state(initialToday)
  const tasks = logseq.state<Task[]>([])
  const dayInfo = logseq.state<DayInfo>({ journals: new Map(), taskCounts: new Map() })
  const entries = logseq.state<JournalEntry[]>([])
  const journalUuid = logseq.state('')
  const statusMessage = logseq.state('Loading calendar…')
  const draft = logseq.state('')
  const creating = logseq.state(false)
  let loadGeneration = 0

  async function loadCalendar(): Promise<void> {
    const generation = ++loadGeneration
    try {
      const first = dayInt(year.value, month.value, 1)
      const firstDate = parseDayInt(first)
      const gridStart = new Date(firstDate.year, firstDate.month - 1, 1)
      gridStart.setDate(gridStart.getDate() - gridStart.getDay())
      const gridEnd = new Date(gridStart)
      gridEnd.setDate(gridEnd.getDate() + 41)
      const start = dayInt(gridStart.getFullYear(), gridStart.getMonth() + 1, gridStart.getDate())
      const end = dayInt(gridEnd.getFullYear(), gridEnd.getMonth() + 1, gridEnd.getDate())

      const journalResult = await logseq.DB.datascriptQuery(`[:find ?uuid ?day
        :in $ ?start ?end
        :where
        [?page :block/journal-day ?day]
        [(>= ?day ?start)]
        [(<= ?day ?end)]
        [?page :block/uuid ?uuid]]`, start, end)
      const journals = new Map<number, string>()
      for (const row of collectRows(journalResult, 2)) {
        const uuid = uuidText(row[0])
        const day = numberValue(row[1])
        if (uuid && day) journals.set(day, uuid)
      }

      const rangeStartMs = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate()).getTime()
      const rangeEndMs = new Date(gridEnd.getFullYear(), gridEnd.getMonth(), gridEnd.getDate() + 1).getTime()
      const taskIdResult = await logseq.DB.datascriptQuery(`[:find (max ${MAX_TASKS} ?e)
        :in $ ?startMs ?endMs
        :where
        [?e :block/tags ?tag]
        [?tag :db/ident :logseq.class/Task]
        [?e :logseq.property/status ?status]
        [(get-else $ ?e :logseq.property/scheduled 0) ?scheduled]
        [(get-else $ ?e :logseq.property/deadline 0) ?deadline]
        (or (and [(>= ?scheduled ?startMs)] [(< ?scheduled ?endMs)])
            (and [(>= ?deadline ?startMs)] [(< ?deadline ?endMs)]))]`, rangeStartMs, rangeEndMs)
      if (generation !== loadGeneration) return
      const entities = Array.from(new Set(collectNumbers(taskIdResult).map((value) => Math.trunc(value)).filter((value) => value > 0))).slice(0, MAX_TASKS)
      const parsed: Task[] = []
      const taskCounts = new Map<number, number>()
      if (entities.length) {
        const taskResult = await logseq.DB.datascriptQuery(`[:find ?e ?uuid ?title ?statusIdent ?scheduled ?deadline ?pageUuid ?pageTitle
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
          [(get-else $ ?page :block/title "Untitled") ?pageTitle]]`, entities)
        if (generation !== loadGeneration) return
        for (const row of collectRows(taskResult, 8)) {
          const entity = numberValue(row[0])
          const uuid = uuidText(row[1])
          if (!entity || !uuid) continue
          const item: Task = {
            entity,
            uuid,
            title: text(row[2]) || 'Untitled task',
            statusIdent: keywordText(row[3]),
            scheduled: numberValue(row[4]),
            deadline: numberValue(row[5]),
            pageUuid: uuidText(row[6]),
            pageTitle: text(row[7]) || 'Untitled',
          }
          if ((!item.scheduled && !item.deadline) || item.pageTitle === 'Recycle') continue
          parsed.push(item)
          for (let offset = 0; offset < 42; offset++) {
            const date = new Date(gridStart)
            date.setDate(date.getDate() + offset)
            const day = dayInt(date.getFullYear(), date.getMonth() + 1, date.getDate())
            if (sameDay(item.scheduled, day) || sameDay(item.deadline, day)) taskCounts.set(day, (taskCounts.get(day) ?? 0) + 1)
          }
        }
      }
      tasks.value = parsed
      dayInfo.value = { journals, taskCounts }

      const selectedUuid = journals.get(selectedDay.value) ?? ''
      journalUuid.value = selectedUuid
      if (selectedUuid) {
        const entryResult = await logseq.DB.datascriptQuery(`[:find ?uuid ?title ?order
          :in $ ?day
          :where
          [?page :block/journal-day ?day]
          [?b :block/page ?page]
          [?b :block/uuid ?uuid]
          [(get-else $ ?b :block/title "") ?title]
          [(get-else $ ?b :block/order "") ?order]]`, selectedDay.value)
        if (generation !== loadGeneration) return
        const nextEntries = collectRows(entryResult, 3).map((row) => ({
          uuid: uuidText(row[0]),
          title: text(row[1]),
          order: text(row[2]),
        })).filter((entry) => entry.uuid && entry.title)
        nextEntries.sort((a, b) => a.order.localeCompare(b.order))
        entries.value = nextEntries.slice(0, MAX_JOURNAL_ENTRIES)
      } else {
        entries.value = []
      }
      const visibleTasks = tasks.value.filter((task) => sameDay(task.scheduled, selectedDay.value) || sameDay(task.deadline, selectedDay.value))
      statusMessage.value = `${visibleTasks.length} task${visibleTasks.length === 1 ? '' : 's'} and ${entries.value.length} journal entr${entries.value.length === 1 ? 'y' : 'ies'} on ${selectedLabel(selectedDay.value)}.`
    } catch (error) {
      if (generation !== loadGeneration) return
      statusMessage.value = error instanceof Error ? error.message : String(error)
    }
  }

  async function flushRender(): Promise<void> {
    try {
      await logseq.UI.setPopupVisible('main', true)
    } catch {
      /* best-effort visual refresh only */
    }
  }

  function shiftMonth(delta: number): void {
    const date = new Date(year.value, month.value - 1 + delta, 1)
    year.value = date.getFullYear()
    month.value = date.getMonth() + 1
    const selected = parseDayInt(selectedDay.value)
    selectedDay.value = dayInt(year.value, month.value, Math.min(selected.day, daysInMonth(year.value, month.value)))
    journalUuid.value = ''
    entries.value = []
    void loadCalendar()
  }

  function selectDay(day: number): void {
    selectedDay.value = day
    journalUuid.value = ''
    entries.value = []
    const parsed = parseDayInt(day)
    if (parsed.year !== year.value || parsed.month !== month.value) {
      year.value = parsed.year
      month.value = parsed.month
    }
    void loadCalendar()
  }

  async function createScheduledTask(): Promise<void> {
    const title = draft.value.replace(/\s+/g, ' ').trim()
    if (!title || creating.value) return
    creating.value = true
    statusMessage.value = `Scheduling “${clip(title, 42)}” on ${selectedLabel(selectedDay.value)}…`
    try {
      const statuses = await logseq.DB.datascriptQuery(`[:find ?e ?ident
        :where
        [?e :db/ident :logseq.property/status.todo]
        [?e :db/ident ?ident]]`)
      const statusRow = collectRows(statuses, 2)[0]
      const statusEntity = numberValue(statusRow?.[0])
      if (!statusEntity) throw new Error('The built-in Todo status is unavailable in this graph.')
      let captureUuid = journalUuid.value
      if (!captureUuid) {
        const journal = await logseq.Editor.createPage(journalTitle(selectedDay.value), {}, { redirect: false })
        captureUuid = uuidText((journal as any)?.uuid ?? journal)
      }
      if (!captureUuid) throw new Error('The selected journal page is unavailable as the task capture location.')
      const created = await logseq.Editor.appendBlockInPage(captureUuid, title)
      const uuid = typeof created === 'string' ? created : uuidText((created as any)?.uuid ?? created)
      if (!uuid) throw new Error('The host did not return the new task UUID.')
      const tags = await logseq.Editor.getTagsByName('Task')
      const taskTag = Array.isArray(tags) ? tags[0] : null
      if (!taskTag) throw new Error('The built-in Task tag is unavailable in this graph.')
      await logseq.Editor.addBlockTag(uuid, taskTag.uuid ?? taskTag.id)
      await logseq.Editor.upsertBlockProperty(uuid, 'logseq.property/status', statusEntity, { entityId: true })
      await logseq.Editor.upsertBlockProperty(uuid, 'logseq.property/scheduled', dateMs(selectedDay.value))
      draft.value = ''
      await loadCalendar()
      statusMessage.value = `Scheduled “${clip(title, 42)}” on ${selectedLabel(selectedDay.value)}.`
    } catch (error) {
      statusMessage.value = error instanceof Error ? error.message : String(error)
    } finally {
      creating.value = false
      await flushRender()
    }
  }

  function taskRow(task: Task): unknown {
    const kinds = [
      task.deadline && sameDay(task.deadline, selectedDay.value) ? 'Deadline' : '',
      task.scheduled && sameDay(task.scheduled, selectedDay.value) ? 'Scheduled' : '',
    ].filter(Boolean)
    return ui.column({ gap: 6, padding: 10, background: PAPER, borderColor: LINE, borderWidth: 1, cornerRadius: 10 }, [
      ui.row({ gap: 7, cross: 'center', flexWrap: true }, [
        ui.circle({ diameter: 8, fill: statusColor(task.statusIdent) }),
        ui.text({ content: statusLabel(task.statusIdent), size: 11, weight: 650, color: statusColor(task.statusIdent) }),
        ui.text({ content: kinds.join(' · '), size: 11, color: kinds[0] === 'Deadline' ? '#dc2626' : AMBER }),
      ]),
      ui.text({ content: clip(task.title, 110), size: 13, weight: 600, color: INK, lineHeight: 18 }),
      ui.row({ gap: 8, cross: 'center' }, [
        ui.text({ content: task.pageTitle, size: 11, color: FAINT }),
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

  function dayCell(date: Date): unknown {
    const day = dayInt(date.getFullYear(), date.getMonth() + 1, date.getDate())
    const inMonth = date.getMonth() + 1 === month.value
    const selected = day === selectedDay.value
    const today = day === todayInt()
    const count = dayInfo.value.taskCounts.get(day) ?? 0
    const hasJournal = dayInfo.value.journals.has(day)
    return ui.column({ gap: 2, padding: 3, cross: 'center' }, [
      ui.button({
        label: `${date.getDate()}`,
        variant: selected ? 'primary' : today ? 'outline' : 'ghost',
        onPress: () => selectDay(day),
      }),
      ui.text({
        content: count ? `${count} task${count === 1 ? '' : 's'}` : hasJournal ? 'journal' : ' ',
        size: 10,
        color: !inMonth ? FAINT : count ? BLUE : hasJournal ? GREEN : FAINT,
      }),
    ])
  }

  function calendarGrid(): unknown {
    const first = new Date(year.value, month.value - 1, 1)
    const start = new Date(first)
    start.setDate(start.getDate() - start.getDay())
    const cells: unknown[] = []
    for (const label of ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']) {
      cells.push(ui.text({ content: label, size: 11, weight: 650, color: FAINT, align: 'center' }))
    }
    for (let index = 0; index < 42; index++) {
      const date = new Date(start)
      date.setDate(date.getDate() + index)
      cells.push(dayCell(date))
    }
    return ui.grid({ columns: 7, gap: 2, padding: 4 }, cells)
  }

  await logseq.UI.popup(
    { key: 'main', title: 'Calendar Agenda', width: 0.86, height: 0.86, chrome: 'framed' },
    () => {
      const agendaTasks = tasks.value
        .filter((task) => sameDay(task.scheduled, selectedDay.value) || sameDay(task.deadline, selectedDay.value))
        .slice(0, MAX_AGENDA_TASKS)
      return ui.column({ gap: 10, padding: 2 }, [
        ui.row({ gap: 8, cross: 'center', flexWrap: true }, [
          ui.button({ label: '← Previous', variant: 'outline', onPress: () => shiftMonth(-1) }),
          ui.button({
            label: 'Today',
            variant: 'outline',
            onPress: () => {
              const today = todayInt()
              const parsed = parseDayInt(today)
              year.value = parsed.year
              month.value = parsed.month
              selectedDay.value = today
              void loadCalendar()
            },
          }),
          ui.button({ label: 'Next →', variant: 'outline', onPress: () => shiftMonth(1) }),
          ui.text({ content: monthLabel(year.value, month.value), size: 17, weight: 700, color: INK }),
        ]),
        ui.row({ gap: 12, flexWrap: true }, [
          ui.column({ width: 392, shrink: 0, gap: 8, padding: 10, background: SOFT, borderColor: LINE, borderWidth: 1, cornerRadius: 14 }, [
            calendarGrid(),
          ]),
          ui.column({ widthViewport: 0.38, gap: 8 }, [
            ui.text({ content: selectedLabel(selectedDay.value), size: 16, weight: 700, color: INK }),
            ui.text({ content: statusMessage.value, size: 12, color: MUTED, lineHeight: 17 }),
            ui.row({ gap: 7, cross: 'end' }, [
              ui.column({ widthViewport: 0.25 }, [
                ui.input({
                  value: draft,
                  placeholder: 'Task to schedule on this day…',
                  onChange: (args: any) => {
                    draft.value = String(args?.value ?? '')
                  },
                  onSubmit: () => {
                    void createScheduledTask()
                  },
                }),
              ]),
              ui.button({
                label: 'Schedule task',
                variant: 'primary',
                onPress: () => {
                  void createScheduledTask()
                },
              }),
            ]),
            ui.scroll(ui.column({ gap: 8, padding: 2 }, [
              ...(agendaTasks.length
                ? agendaTasks.map(taskRow)
                : [ui.column({ padding: 16, cross: 'center', background: SOFT, cornerRadius: 10 }, [
                    ui.text({ content: 'No dated tasks for this day.', size: 12, color: FAINT }),
                  ])]),
              ui.divider(),
              ui.row({ gap: 8, cross: 'center' }, [
                ui.text({ content: 'Journal', size: 13, weight: 700, color: INK }),
                ...(journalUuid.value
                  ? [ui.button({
                      label: 'Open journal',
                      variant: 'ghost',
                      onPress: () => {
                        void logseq.App.navigate({ kind: 'page', uuid: journalUuid.value })
                      },
                    })]
                  : []),
              ]),
              ...(entries.value.length
                ? entries.value.map((entry) => ui.text({ content: clip(entry.title, 110), size: 12, color: MUTED, lineHeight: 17 }))
                : [ui.text({ content: journalUuid.value ? 'No journal blocks captured here yet.' : 'No journal page exists for this day.', size: 12, color: FAINT })]),
            ]), 'vertical'),
          ]),
        ]),
      ])
    }
  )

  const loadPlanner = () => {
    void loadCalendar()
  }

  await logseq.App.registerToolbarItem(
    { key: 'calendar-agenda-open', label: 'Open calendar agenda', icon: 'calendar' },
    loadPlanner
  )

  await logseq.App.registerCommandPalette(
    { key: 'calendar-agenda-palette', label: 'Calendar Agenda: open planner' },
    () => {
      void logseq.UI.setPopupVisible('main', true)
      loadPlanner()
    }
  )
})
