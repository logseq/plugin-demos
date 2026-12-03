import { logseq, ui } from '@logseq/libs'

/* Portable port of xyhp915/logseq-journals-calendar (db graphs only),
   feature-parity scope: month grid with prev/next month, today
   highlight, journal dot markers, out-of-month days grayed, week
   numbers, configurable first day of week, jump-to-today toolbar item,
   previous/next-day journal hotkeys, live refresh on graph changes,
   theme-aware colors. Popup positioning and container background
   overrides are host chrome concerns and intentionally not ported. */

const ALL_WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function isoWeekNumber(d: Date): number {
  const copy = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const day = copy.getUTCDay() || 7
  copy.setUTCDate(copy.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(copy.getUTCFullYear(), 0, 1))
  return Math.ceil(((copy.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}

void logseq.ready(async () => {
  await logseq.useSettingsSchema([
    {
      key: 'firstDayOfWeek',
      type: 'enum',
      title: 'First day of week',
      description: 'Which weekday starts each calendar row (1 = Monday, 7 = Sunday)',
      default: '1',
      choices: ['1', '2', '3', '4', '5', '6', '7'],
    },
    {
      key: 'showWeekNumbers',
      type: 'boolean',
      title: 'Show week numbers',
      description: 'ISO week numbers in a leading column',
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
  const marked = logseq.state<Record<string, boolean>>({})
  const loading = logseq.state(false)
  const settings = logseq.state<Record<string, unknown>>({})
  const dark = logseq.state(false)

  async function reloadSettings(): Promise<void> {
    settings.value = (await logseq.Settings.all()) as Record<string, unknown>
  }

  async function refresh(): Promise<void> {
    loading.value = true
    const my = year.value * 100 + month.value
    try {
      const rows = (await logseq.DB.q(
        `[:find ?d :where [?p :block/journal-day ?d] [(>= ?d ${my}01)] [(<= ?d ${my}31)]]`
      )) as unknown
      const days: Record<string, boolean> = {}
      if (Array.isArray(rows)) {
        for (const row of rows) {
          const day = Array.isArray(row) ? row[0] : row
          if (typeof day === 'number') days[String(day)] = true
        }
      }
      marked.value = days
    } catch {
      marked.value = {}
    }
    loading.value = false
  }

  function shift(delta: number): void {
    let m = month.value + delta
    let y = year.value
    if (m < 1) {
      m = 12
      y -= 1
    } else if (m > 12) {
      m = 1
      y += 1
    }
    month.value = m
    year.value = y
    void refresh()
  }

  function openJournal(day: number): void {
    const mm = month.value < 10 ? `0${month.value}` : `${month.value}`
    const dd = day < 10 ? `0${day}` : `${day}`
    void logseq.App.navigate({
      kind: 'journal',
      date: `${year.value}-${mm}-${dd}`,
    })
  }

  /* theme-aware palette, mirroring the original's light/dark container
     awareness: accent for today, muted gray for out-of-month cells */
  function palette(): { today: string; outOfMonth: string; weekday: string } {
    return dark.value
      ? { today: '#5b8def', outOfMonth: '#6b7280', weekday: '#9ca3af' }
      : { today: '#0455bf', outOfMonth: '#9ca3af', weekday: '#6b7280' }
  }

  await logseq.UI.panel({ key: 'main', title: 'Calendar' }, () => {
    const firstDay = parseInt(String(settings.value.firstDayOfWeek ?? '1'), 10) % 7
    const weekNumbers = settings.value.showWeekNumbers === true
    const colors = palette()

    const weekdays = []
    for (let i = 0; i < 7; i++) weekdays.push(ALL_WEEKDAYS[(firstDay + i) % 7])

    const daysInMonth = new Date(year.value, month.value, 0).getDate()
    // JS getDay() is Sunday-first; rotate by the configured first day
    const jsFirst = new Date(year.value, month.value - 1, 1).getDay()
    const leadingBlanks = (jsFirst - firstDay + 7) % 7
    const today = new Date()
    const isCurrentMonth =
      today.getFullYear() === year.value && today.getMonth() + 1 === month.value

    const columns = weekNumbers ? 8 : 7
    const cells = []
    if (weekNumbers) cells.push(ui.text({ content: 'W', size: 10, color: colors.weekday, mono: true }))
    for (const d of weekdays)
      cells.push(ui.text({ content: d, size: 10, color: colors.weekday, mono: true }))

    const prevMonthDays = new Date(year.value, month.value - 1, 0).getDate()
    // first row: week number + leading out-of-month days
    const rows: number[][] = []
    let currentRow: number[] = []
    for (let i = 0; i < leadingBlanks; i++) currentRow.push(-(prevMonthDays - leadingBlanks + 1 + i))
    for (let day = 1; day <= daysInMonth; day++) {
      currentRow.push(day)
      if (currentRow.length === 7) {
        rows.push(currentRow)
        currentRow = []
      }
    }
    if (currentRow.length > 0) {
      let next = 1
      while (currentRow.length < 7) currentRow.push(-(next++))
      rows.push(currentRow)
    }

    for (const rowDays of rows) {
      const anchor = rowDays.find((d) => d > 0) ?? 1
      const rowDate = new Date(year.value, month.value - 1, Math.max(anchor, 1))
      if (weekNumbers)
        cells.push(
          ui.text({ content: String(isoWeekNumber(rowDate)), size: 10, color: colors.weekday, mono: true })
        )
      for (const day of rowDays) {
        if (day < 0) {
          // out-of-month cell: grayed, not clickable (parity: v-calendar renders them dimmed)
          cells.push(
            ui.text({
              content: String(-day),
              size: 12,
              color: colors.outOfMonth,
            })
          )
          continue
        }
        const key = `${year.value}${month.value < 10 ? '0' : ''}${month.value}${day < 10 ? '0' : ''}${day}`
        const hasJournal = marked.value[key] === true
        const isToday = isCurrentMonth && today.getDate() === day
        const label = `${day}${hasJournal ? ' •' : ''}`
        const currentDay = day
        cells.push(
          ui.button({
            label,
            /* calendar cells are quiet ghost buttons so the grid reads as
               a calendar rather than a wall of raised controls; today is
               the single primary-accented cell */
            variant: isToday ? 'primary' : 'ghost',
            onPress: () => openJournal(currentDay),
          })
        )
      }
    }

    return ui.column({ gap: 6 }, [
      ui.row({ gap: 8 }, [
        ui.button({
          label: '‹',
          variant: 'ghost',
          onPress: () => shift(-1),
        }),
        ui.text({ content: `${year.value}-${month.value < 10 ? '0' : ''}${month.value}`, weight: 600 }),
        ui.button({
          label: '›',
          variant: 'ghost',
          onPress: () => shift(1),
        }),
        ...(loading.value ? [ui.text({ content: '…', size: 10 })] : []),
      ]),
      ui.grid({ columns, gap: 2 }, cells),
    ])
  })

  await reloadSettings()
  await refresh()

  /* live parity behaviors: markers refresh when the graph changes,
     settings edits re-render, theme flips recolor */
  await logseq.App.onGraphChanged(() => {
    void refresh()
  })
  await logseq.App.onSettingsChanged(() => {
    void reloadSettings()
  })
  await logseq.App.onThemeModeChanged((payload) => {
    dark.value = payload.mode === 'dark'
  })
  try {
    const info = await logseq.App.getHostInfo()
    dark.value = (info as { themeMode?: string }).themeMode === 'dark'
  } catch {
    /* older hosts without the projection: default light palette */
  }

  /* chrome parity with the original: a toolbar today button plus
     previous/next-day journal hotkeys */
  function journalDateFor(offsetDays: number): string {
    const d = new Date()
    d.setDate(d.getDate() + offsetDays)
    const mm = d.getMonth() + 1 < 10 ? `0${d.getMonth() + 1}` : `${d.getMonth() + 1}`
    const dd = d.getDate() < 10 ? `0${d.getDate()}` : `${d.getDate()}`
    return `${d.getFullYear()}-${mm}-${dd}`
  }

  function jumpToToday(): void {
    const now = new Date()
    year.value = now.getFullYear()
    month.value = now.getMonth() + 1
    void refresh()
    void logseq.App.navigate({ kind: 'journal', date: journalDateFor(0) })
  }

  await logseq.App.registerToolbarItem(
    { key: 'open-today', label: 'Jump to today', icon: 'calendar' },
    jumpToToday
  )
  await logseq.App.registerShortcut(
    { key: 'prev-journal', label: 'Calendar: previous day journal', binding: 'mod+shift+left' },
    () => {
      void logseq.App.navigate({ kind: 'journal', date: journalDateFor(-1) })
    }
  )
  await logseq.App.registerShortcut(
    { key: 'next-journal', label: 'Calendar: next day journal', binding: 'mod+shift+right' },
    () => {
      void logseq.App.navigate({ kind: 'journal', date: journalDateFor(1) })
    }
  )

  await logseq.Commands.registerEditorCommand(
    { key: 'calendar-refresh', label: 'Calendar: refresh' },
    () => {
      void refresh()
      return []
    }
  )
})
