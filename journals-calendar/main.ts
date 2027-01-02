import { logseq, ui, type UiTree } from '@logseq/libs'
import {
  MONTH_NAMES,
  MONTH_SHORT,
  addDaysToDate,
  buildMonthGrid,
  countMonthEntries,
  dayKeyToDate,
  normalizeFirstDay,
  shiftMonth,
  toIsoDate,
  todayDayKey,
  type CalendarCell,
} from './src/calendar'
import { getActiveJournalDay, queryJournalDaysInRange, queryYearMonthCounts } from './src/store'

/* Equal-width Journals Calendar for Logseq DB graphs:
   - Strictly equal-width monospaced day grid (7-col or 8-col with week numbers)
   - Leading/trailing out-of-month dates for continuous calendar context
   - Interactive Month/Year picker (click header to jump years/months with entry counts)
   - Three-state highlights: Today (filled), Active journal page (ring), Journal entry dot
   - Filters out empty journal pages (with safe fallback)
   - Configurable first day of week, week numbers / ISO weeks, keep-open, today button, prev/next hotkeys */

const DOT_COLOR = '#ed7722'
const CELL_W = 36
const CELL_H = 34
const HEADER_H = 20
const GRID_GAP = 2
const OUTER_PAD = 12
const EDGE_INSET = (CELL_W - 24) / 2 // 6px: aligns footer edges with outer day badges

type PickerMode = 'calendar' | 'month-year'

void logseq.ready(async () => {
  await logseq.useSettingsSchema([
    {
      key: 'firstDayOfWeek',
      type: 'enum',
      title: 'The first day of week',
      description: 'Day number for the first day of the week (1 = Sunday, 7 = Saturday)',
      default: '1',
      choices: ['1', '2', '3', '4', '5', '6', '7'],
    },
    {
      key: 'showWeekNumbers',
      type: 'boolean',
      title: 'Week numbers',
      description: 'Show week numbers in calendar',
      default: false,
    },
    {
      key: 'showIsoWeeknumbers',
      type: 'boolean',
      title: 'ISO week numbers',
      description: 'Show week number in ISO format',
      default: false,
    },
    {
      key: 'hotkeyPrevDay',
      type: 'string',
      title: 'Hotkey to go to previous day journal',
      description: 'Navigate to the previous journal day (e.g. mod+shift+left); reload needed',
      default: 'mod+shift+left',
    },
    {
      key: 'hotkeyNextDay',
      type: 'string',
      title: 'Hotkey to go to next day journal',
      description: 'Navigate to the next journal day (e.g. mod+shift+right); reload needed',
      default: 'mod+shift+right',
    },
    {
      key: 'keepOpenOnSelect',
      type: 'boolean',
      title: 'Keep calendar open',
      description: 'Keep the calendar open after selecting a date',
      default: false,
    },
    {
      key: 'showTodayBtn',
      type: 'boolean',
      title: 'Show today button',
      description: 'Toolbar button jumping to today’s journal',
      default: true,
    },
  ])

  const now = new Date()
  const year = logseq.state(now.getFullYear())
  const month = logseq.state(now.getMonth() + 1)
  const pickerMode = logseq.state<PickerMode>('calendar')
  const pickerYear = logseq.state(now.getFullYear())
  const yearMonthCounts = logseq.state<Record<number, number>>({})
  const marked = logseq.state<Record<string, boolean>>({})
  const activeDayKey = logseq.state<number | null>(null)
  const loading = logseq.state(false)
  const settings = logseq.state<Record<string, unknown>>({})
  const failed = logseq.state(false)

  let revision = 0
  let yearRevision = 0

  async function reloadSettings(): Promise<void> {
    settings.value = (await logseq.Settings.all()) as Record<string, unknown>
  }

  function currentGrid() {
    const firstDay = normalizeFirstDay(settings.value.firstDayOfWeek)
    const isoWeeks = settings.value.showIsoWeeknumbers === true
    return buildMonthGrid(year.value, month.value, firstDay, isoWeeks)
  }

  async function refreshActiveDay(): Promise<void> {
    activeDayKey.value = await getActiveJournalDay()
  }

  async function refresh(): Promise<void> {
    const request = ++revision
    loading.value = true
    failed.value = false
    const grid = currentGrid()
    try {
      const [days, active] = await Promise.all([
        queryJournalDaysInRange(grid.minDayKey, grid.maxDayKey),
        getActiveJournalDay(),
      ])
      if (request === revision) {
        marked.value = days
        activeDayKey.value = active
      }
    } catch {
      if (request === revision) failed.value = true
    } finally {
      if (request === revision) loading.value = false
    }
  }

  async function refreshYearCounts(targetYear: number): Promise<void> {
    const request = ++yearRevision
    try {
      const counts = await queryYearMonthCounts(targetYear)
      if (request === yearRevision) {
        yearMonthCounts.value = counts
      }
    } catch {
      if (request === yearRevision) {
        yearMonthCounts.value = {}
      }
    }
  }

  function stepMonth(delta: number): void {
    const next = shiftMonth(year.value, month.value, delta)
    year.value = next.year
    month.value = next.month
    void refresh()
  }

  function openPicker(): void {
    pickerYear.value = year.value
    pickerMode.value = 'month-year'
    void refreshYearCounts(pickerYear.value)
  }

  function selectYearMonth(targetYear: number, targetMonth: number): void {
    year.value = targetYear
    month.value = targetMonth
    pickerMode.value = 'calendar'
    void refresh()
  }

  function openCellJournal(cell: CalendarCell): void {
    if (!cell.inMonth) {
      year.value = cell.year
      month.value = cell.month
      void refresh()
    }
    activeDayKey.value = cell.dayKey
    void logseq.App.navigate({
      kind: 'journal',
      date: cell.isoDate,
    })
    if (settings.value.keepOpenOnSelect !== true) {
      void logseq.UI.setPopupVisible('main', false)
    }
  }

  function jumpToToday(closePopup: boolean): void {
    const d = new Date()
    year.value = d.getFullYear()
    month.value = d.getMonth() + 1
    pickerMode.value = 'calendar'
    activeDayKey.value = todayDayKey(d)
    void refresh()
    void logseq.App.navigate({
      kind: 'journal',
      date: toIsoDate(d.getFullYear(), d.getMonth() + 1, d.getDate()),
    })
    if (closePopup && settings.value.keepOpenOnSelect !== true) {
      void logseq.UI.setPopupVisible('main', false)
    }
  }

  function renderDayCell(cell: CalendarCell, todayKey: number, activeKey: number | null): UiTree {
    const hasJournal = marked.value[String(cell.dayKey)] === true
    const isToday = cell.dayKey === todayKey
    const isSelected = !isToday && activeKey !== null && cell.dayKey === activeKey

    const badgeProps = isToday
      ? {
          width: 24,
          height: 24,
          cornerRadius: 12,
          main: 'center' as const,
          cross: 'center' as const,
          background: 'primary' as const,
        }
      : isSelected
        ? {
            width: 24,
            height: 24,
            cornerRadius: 12,
            main: 'center' as const,
            cross: 'center' as const,
            borderColor: 'primary' as const,
            borderWidth: 1,
          }
        : {
            width: 24,
            height: 24,
            main: 'center' as const,
            cross: 'center' as const,
          }

    const textColor = isToday
      ? 'primary-foreground'
      : cell.inMonth
        ? undefined
        : 'muted-foreground'

    return ui.row({ width: CELL_W, height: CELL_H, main: 'center', cross: 'center' }, [
      ui.button({
        label: cell.isoDate,
        variant: 'ghost',
        actionKey: `day:${cell.dayKey}`,
        onPress: () => openCellJournal(cell),
        children: [
          ui.column({ cross: 'center', gap: 1, width: 28, height: 32 }, [
            ui.row(badgeProps, [
              ui.text({
                content: String(cell.day),
                size: 13,
                lineHeight: 24,
                color: textColor,
                weight: isToday || isSelected ? 600 : 500,
                align: 'center',
              }),
            ]),
            ui.row({ width: 28, height: 4, main: 'center', cross: 'center' }, [
              ...(hasJournal && cell.inMonth
                ? [ui.row({ width: 4, height: 4, cornerRadius: 2, background: DOT_COLOR }, [])]
                : []),
            ]),
            ui.spacer(3),
          ]),
        ],
      }),
    ])
  }

  function renderMonthYearPicker(popupWidth: number): UiTree {
    const today = new Date()
    const curY = today.getFullYear()
    const curM = today.getMonth() + 1
    const innerWidth = popupWidth - OUTER_PAD * 2
    const tileW = Math.floor((innerWidth - 12) / 3)
    const counts = yearMonthCounts.value

    const tiles: UiTree[] = MONTH_SHORT.map((label, idx) => {
      const m = idx + 1
      const isSelected = pickerYear.value === year.value && m === month.value
      const isCurrent = pickerYear.value === curY && m === curM
      const count = counts[m] ?? 0
      const caption = count > 0 ? `${count}` : ''

      return ui.row({ width: tileW, height: 40, main: 'center', cross: 'center' }, [
        ui.button({
          label: `${MONTH_NAMES[idx]} ${pickerYear.value}`,
          variant: isSelected ? 'primary' : isCurrent ? 'outline' : 'ghost',
          actionKey: `pick:${pickerYear.value}-${m}`,
          onPress: () => selectYearMonth(pickerYear.value, m),
          children: [
            ui.column({ cross: 'center', gap: 1, width: tileW - 10, height: 32 }, [
              ui.text({
                content: label,
                size: 13,
                lineHeight: 18,
                weight: isSelected || isCurrent ? 600 : 500,
                color: isSelected ? 'primary-foreground' : undefined,
                align: 'center',
              }),
              ui.row({ height: 12, gap: 4, main: 'center', cross: 'center' }, [
                ...(caption
                  ? [
                      ui.row({
                        width: 4,
                        height: 4,
                        cornerRadius: 2,
                        background: isSelected ? 'primary-foreground' : DOT_COLOR,
                      }, []),
                      ui.text({
                        content: caption,
                        size: 10,
                        lineHeight: 12,
                        color: isSelected ? 'primary-foreground' : 'muted-foreground',
                        align: 'center',
                      }),
                    ]
                  : []),
              ]),
            ]),
          ],
        }),
      ])
    })

    return ui.column(
      {
        gap: 8,
        padding: OUTER_PAD,
        width: popupWidth,
        background: 'card',
        borderColor: 'border',
        borderWidth: 1,
        cornerRadius: 10,
        shadow: true,
      },
      [
        ui.row({ cross: 'center', height: 28, width: innerWidth }, [
          ui.row({ width: CELL_W, main: 'center', cross: 'center' }, [
            ui.button({
              label: 'previous year',
              icon: 'chevron-left',
              variant: 'ghost',
              actionKey: 'picker:prev-year',
              onPress: () => {
                pickerYear.value -= 1
                void refreshYearCounts(pickerYear.value)
              },
            }),
          ]),
          ui.spacer({ fraction: 1 }),
          ui.button({
            label: String(pickerYear.value),
            variant: 'ghost',
            actionKey: 'picker:close',
            onPress: () => { pickerMode.value = 'calendar' },
            children: [
              ui.text({
                content: `${pickerYear.value} ▴`,
                size: 14,
                weight: 600,
                align: 'center',
              }),
            ],
          }),
          ui.spacer({ fraction: 1 }),
          ui.row({ width: CELL_W, main: 'center', cross: 'center' }, [
            ui.button({
              label: 'next year',
              icon: 'chevron-right',
              variant: 'ghost',
              actionKey: 'picker:next-year',
              onPress: () => {
                pickerYear.value += 1
                void refreshYearCounts(pickerYear.value)
              },
            }),
          ]),
        ]),
        ui.grid({ columns: 3, gap: 6 }, tiles),
        ui.row({ cross: 'center', height: 26, width: innerWidth }, [
          ui.spacer(EDGE_INSET),
          ui.button({
            label: 'Back',
            variant: 'ghost',
            actionKey: 'picker:back',
            onPress: () => { pickerMode.value = 'calendar' },
          }),
          ui.spacer({ fraction: 1 }),
          ui.button({
            label: 'Today',
            variant: 'ghost',
            actionKey: 'picker:today',
            onPress: () => jumpToToday(false),
          }),
          ui.spacer(EDGE_INSET),
        ]),
      ],
    )
  }

  await logseq.UI.popup({ key: 'main', title: 'Calendar', chrome: 'frameless' }, () => {
    const weekNumbers =
      settings.value.showWeekNumbers === true || settings.value.showIsoWeeknumbers === true
    const columns = weekNumbers ? 8 : 7
    const innerWidth = columns * CELL_W + (columns - 1) * GRID_GAP
    const popupWidth = innerWidth + OUTER_PAD * 2

    if (pickerMode.value === 'month-year') {
      return renderMonthYearPicker(popupWidth)
    }

    const grid = currentGrid()
    const todayKey = todayDayKey()
    const activeKey = activeDayKey.value
    const monthEntryCount = countMonthEntries(marked.value, year.value, month.value)

    const cells: UiTree[] = []
    if (weekNumbers) {
      cells.push(
        ui.row({ width: CELL_W, height: HEADER_H, main: 'center', cross: 'center' }, [
          ui.text({ content: 'Wk', size: 11, weight: 600, color: 'muted-foreground', align: 'center' }),
        ]),
      )
    }
    for (const wd of grid.weekdays) {
      cells.push(
        ui.row({ width: CELL_W, height: HEADER_H, main: 'center', cross: 'center' }, [
          ui.text({ content: wd, size: 11, weight: 600, color: 'muted-foreground', align: 'center' }),
        ]),
      )
    }

    for (const row of grid.rows) {
      if (weekNumbers) {
        cells.push(
          ui.row({ width: CELL_W, height: CELL_H, main: 'center', cross: 'center' }, [
            ui.text({
              content: String(row.weekNumber),
              size: 11,
              color: 'muted-foreground',
              align: 'center',
            }),
          ]),
        )
      }
      for (const cell of row.cells) {
        cells.push(renderDayCell(cell, todayKey, activeKey))
      }
    }

    const footer: UiTree = failed.value
      ? ui.row({ gap: 8, cross: 'center', height: 26, width: innerWidth }, [
          ui.spacer(EDGE_INSET),
          ui.text({ content: 'Could not load journals.', size: 12 }),
          ui.spacer({ fraction: 1 }),
          ui.button({ label: 'Retry', variant: 'outline', actionKey: 'cal:retry', onPress: refresh }),
          ui.spacer(EDGE_INSET),
        ])
      : ui.row({ cross: 'center', height: 26, width: innerWidth }, [
          ui.spacer(EDGE_INSET),
          ui.row({ gap: 6, cross: 'center' }, [
            ui.row({ width: 5, height: 5, cornerRadius: 3, background: DOT_COLOR }, []),
            ui.text({
              content: loading.value
                ? 'Loading…'
                : `${monthEntryCount} ${monthEntryCount === 1 ? 'journal' : 'journals'}`,
              size: 11,
              color: 'muted-foreground',
            }),
          ]),
          ui.spacer({ fraction: 1 }),
          ui.button({
            label: 'Today',
            variant: 'ghost',
            actionKey: 'cal:today',
            onPress: () => jumpToToday(true),
          }),
          ui.spacer(EDGE_INSET),
        ])

    return ui.column(
      {
        gap: 6,
        padding: OUTER_PAD,
        width: popupWidth,
        background: 'card',
        borderColor: 'border',
        borderWidth: 1,
        cornerRadius: 10,
        shadow: true,
      },
      [
        ui.row({ cross: 'center', height: 28, width: innerWidth }, [
          ui.row({ width: CELL_W, main: 'center', cross: 'center' }, [
            ui.button({
              label: 'previous month',
              icon: 'chevron-left',
              variant: 'ghost',
              actionKey: 'cal:prev-month',
              onPress: () => stepMonth(-1),
            }),
          ]),
          ui.spacer({ fraction: 1 }),
          ui.button({
            label: `${MONTH_NAMES[month.value - 1]} ${year.value}`,
            variant: 'ghost',
            actionKey: 'cal:open-picker',
            onPress: openPicker,
            children: [
              ui.text({
                content: `${MONTH_NAMES[month.value - 1]} ${year.value} ▾`,
                size: 14,
                weight: 600,
                align: 'center',
              }),
            ],
          }),
          ui.spacer({ fraction: 1 }),
          ui.row({ width: CELL_W, main: 'center', cross: 'center' }, [
            ui.button({
              label: 'next month',
              icon: 'chevron-right',
              variant: 'ghost',
              actionKey: 'cal:next-month',
              onPress: () => stepMonth(1),
            }),
          ]),
        ]),
        ui.grid({ columns, gap: GRID_GAP }, cells),
        footer,
      ],
    )
  })

  await reloadSettings()
  await refresh()

  await logseq.App.onGraphChanged(() => {
    void refresh()
  })
  await logseq.App.onSettingsChanged(() => {
    void reloadSettings()
  })
  try {
    logseq.DB.onChanged(() => {
      void refreshActiveDay()
    })
  } catch {
    // Host without DB.onChanged support
  }

  await logseq.App.registerToolbarItem(
    { key: 'open-calendar', label: 'Open calendar', icon: 'calendar-event' },
    () => {
      const d = new Date()
      year.value = d.getFullYear()
      month.value = d.getMonth() + 1
      pickerMode.value = 'calendar'
      void refresh()
    },
  )

  const settingsNow = (await logseq.Settings.all()) as Record<string, unknown>
  if (settingsNow.showTodayBtn !== false) {
    await logseq.App.registerToolbarItem(
      { key: 'goto-today', label: "Today's journal", icon: 'edit-circle' },
      () => {
        jumpToToday(false)
      },
    )
  }

  async function navigateJournalOffset(offsetDays: number): Promise<void> {
    let base = new Date()
    const currentDay = await getActiveJournalDay()
    if (currentDay !== null) {
      const parsed = dayKeyToDate(currentDay)
      if (parsed) {
        base = new Date(parsed.year, parsed.month - 1, parsed.day)
      }
    }
    const target = addDaysToDate(base, offsetDays)
    activeDayKey.value = target.year * 10000 + target.month * 100 + target.day
    void logseq.App.navigate({ kind: 'journal', date: target.isoDate })
  }

  const prevBinding = String(settingsNow.hotkeyPrevDay ?? 'mod+shift+left')
  const nextBinding = String(settingsNow.hotkeyNextDay ?? 'mod+shift+right')
  if (prevBinding) {
    await logseq.App.registerShortcut(
      { key: 'prev-journal', label: 'Go to previous day journal', binding: prevBinding },
      () => {
        void navigateJournalOffset(-1)
      },
    )
  }
  if (nextBinding) {
    await logseq.App.registerShortcut(
      { key: 'next-journal', label: 'Go to next day journal', binding: nextBinding },
      () => {
        void navigateJournalOffset(1)
      },
    )
  }

  await logseq.Commands.registerEditorCommand(
    { key: 'calendar-refresh', label: 'Calendar: refresh' },
    () => {
      void refresh()
      return []
    },
  )
})
