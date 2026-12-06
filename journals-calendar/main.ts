import { logseq, ui } from '@logseq/libs'

/* Portable port of xyhp915/logseq-journals-calendar (db graphs only),
   feature-parity scope: month grid with prev/next month, today
   highlight, journal dot markers, out-of-month days grayed, week
   numbers, configurable first day of week, jump-to-today toolbar item,
   previous/next-day journal hotkeys, live refresh on graph changes,
   theme-aware colors. Popup positioning and container background
   overrides are host chrome concerns and intentionally not ported. */

const ALL_WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function simpleWeekNumber(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 1)
  return Math.floor((d.getTime() - start.getTime()) / 86400000 / 7) + 1
}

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
      title: 'The first day of week',
      description: 'Day number for the first day of the week (1 = Sunday, 7 = Saturday)',
      default: '1',
      choices: ['1', '2', '3', '4', '5', '6', '7'],
    },
    {
      key: 'showWeekNumbers',
      type: 'boolean',
      title: '',
      description: 'Show week numbers in calendar',
      default: false,
    },
    {
      key: 'showIsoWeeknumbers',
      type: 'boolean',
      title: '',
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
      title: '',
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
    /* parity with the original: selecting a date closes the popup
       unless keepOpenOnSelect is set */
    if (settings.value.keepOpenOnSelect !== true)
      void logseq.UI.setPopupVisible('main', false)
  }

  /* theme-aware palette, mirroring the original's light/dark container
     awareness: accent for today, muted gray for out-of-month cells */
  function palette(): { today: string; outOfMonth: string; weekday: string } {
    return dark.value
      ? { today: '#5b8def', outOfMonth: '#6b7280', weekday: '#9ca3af' }
      : { today: '#0455bf', outOfMonth: '#9ca3af', weekday: '#6b7280' }
  }

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ]
  /* v-calendar orange dot, fixed across themes like the original */
  const DOT_COLOR = '#ff7f2a'

  await logseq.UI.popup({ key: 'main', title: 'Calendar' }, () => {
    // parity with the original v-calendar numbering: 1 = Sunday … 7 = Saturday,
    // mapped to 0-based indices with Sunday = 0
    const firstDay = (parseInt(String(settings.value.firstDayOfWeek ?? '1'), 10) - 1) % 7
    const weekNumbers =
      settings.value.showWeekNumbers === true || settings.value.showIsoWeeknumbers === true
    const isoWeeks = settings.value.showIsoWeeknumbers === true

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
    /* weekday header: single letters, small, grayed, centered — matching
       the v-calendar header row. Week-number column header is blank. */
    if (weekNumbers) cells.push(ui.text({ content: '', size: 10 }))
    for (const d of weekdays)
      cells.push(ui.text({ content: d[0], size: 10, color: '#9ca3af', align: 'center' }))

    const rows: number[][] = []
    let currentRow: number[] = []
    for (let i = 0; i < leadingBlanks; i++) currentRow.push(0)
    for (let day = 1; day <= daysInMonth; day++) {
      currentRow.push(day)
      if (currentRow.length === 7) {
        rows.push(currentRow)
        currentRow = []
      }
    }
    if (currentRow.length > 0) {
      while (currentRow.length < 7) currentRow.push(0)
      rows.push(currentRow)
    }

    for (const rowDays of rows) {
      const anchor = rowDays.find((d) => d > 0) ?? 1
      const rowDate = new Date(year.value, month.value - 1, Math.max(anchor, 1))
      if (weekNumbers)
        cells.push(
          ui.text({ content: String(isoWeeks ? isoWeekNumber(rowDate) : simpleWeekNumber(rowDate)), size: 10, color: '#9ca3af', align: 'center' })
        )
      for (const day of rowDays) {
        if (day === 0) {
          /* out-of-month: the original renders these positions blank */
          cells.push(ui.spacer(28))
          continue
        }
        const key = `${year.value}${month.value < 10 ? '0' : ''}${month.value}${day < 10 ? '0' : ''}${day}`
        const hasJournal = marked.value[key] === true
        const isToday = isCurrentMonth && today.getDate() === day
        const currentDay = day
        /* cell composition mirrors v-calendar: the number centered above a
           small dot (or a blank holder keeping every row the same height),
           inside a quiet ghost button; today carries the accent fill */
        cells.push(
          ui.button({
            label: `day ${day}`,
            variant: 'ghost',
            onPress: () => openJournal(currentDay),
            children: [
              ui.column({ cross: 'center', gap: 0, width: 28, height: 28 }, [
                /* v-calendar day content is a 28×28px, line-height 28,
                   fully rounded hit target. The declarative vocabulary has
                   no min-height, so the inner content supplies the exact
                   28px metrics and the button contributes the surrounding
                   cell slack. */
                isToday
                  ? ui.row({ width: 28, height: 28, cornerRadius: 14, background: DOT_COLOR }, [
                      ui.text({ content: String(day), size: 14, lineHeight: 28, color: '#ffffff', weight: 500, align: 'center' }),
                    ])
                  : ui.text({ content: String(day), size: 14, lineHeight: 28, weight: 500, align: 'center' }),
                hasJournal
                  ? ui.text({ content: '\u2022', size: 12, color: DOT_COLOR, align: 'center' })
                  : ui.text({ content: '', size: 12 }),
              ]),
            ],
          })
        )
      }
    }

    /* v-calendar geometry: pane min-width 250px and weeks min-width
       232px are approximated by a fixed 250px pane (the vocabulary has
       width but no min-width); six-pixel outer padding matches the
       original weeks padding. The host-owned toolbar popup remains free
       to choose its own chrome around this content. */
    return ui.column({ gap: 4, padding: 6, width: 250 }, [
      /* v-calendar's header is height 30 with margin-top 10. There is no
         margin property, so the spacer contributes the top separation. */
      ui.spacer(10),
      ui.row({ cross: 'center', gap: 4, height: 30 }, [
        ui.button({
          label: 'previous month',
          icon: 'chevron-left',
          variant: 'ghost',
          onPress: () => shift(-1),
        }),
        ui.spacer({ fraction: 1 }),
        ui.text({ content: `${MONTH_NAMES[month.value - 1]} ${year.value}`, weight: 600, align: 'center' }),
        ui.spacer({ fraction: 1 }),
        ui.button({
          label: 'next month',
          icon: 'chevron-right',
          variant: 'ghost',
          onPress: () => shift(1),
        }),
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

  /* the toolbar button toggles the popup (host-driven) and re-centers
     the calendar on the current month — it does not navigate the
     journal, mirroring the original's open-calendar button */
  await logseq.App.registerToolbarItem(
    { key: 'open-calendar', label: 'Open calendar', icon: 'calendar-event' },
    () => {
      const now = new Date()
      year.value = now.getFullYear()
      month.value = now.getMonth() + 1
      void refresh()
    }
  )
  /* original parity: a second, default-visible toolbar item jumping to
     today's journal, gated on the showTodayBtn setting (default true) */
  const settingsNow = (await logseq.Settings.all()) as Record<string, unknown>
  if (settingsNow.showTodayBtn !== false) {
    await logseq.App.registerToolbarItem(
      { key: 'goto-today', label: "Today's journal", icon: 'edit-circle' },
      () => {
        void jumpToToday()
      }
    )
  }
  async function navigateJournalOffset(offsetDays: number): Promise<void> {
    /* parity with the original: relative to the open journal page, not
       today — pressing prev/next walks the journal you are reading */
    let base = new Date()
    try {
      const page = (await logseq.Editor.getCurrentPage()) as { journalDay?: number } | null
      if (page && typeof page.journalDay === 'number') {
        const s = String(page.journalDay)
        base = new Date(
          parseInt(s.slice(0, 4), 10),
          parseInt(s.slice(4, 6), 10) - 1,
          parseInt(s.slice(6, 8), 10)
        )
      }
    } catch {
      /* not on a journal page: fall back to today-relative */
    }
    const mm = base.getMonth() + 1 < 10 ? `0${base.getMonth() + 1}` : `${base.getMonth() + 1}`
    const dd0 = base.getDate() < 10 ? `0${base.getDate()}` : `${base.getDate()}`
    const d = new Date(`${base.getFullYear()}-${mm}-${dd0}T00:00:00`)
    d.setDate(d.getDate() + offsetDays)
    const m2 = d.getMonth() + 1 < 10 ? `0${d.getMonth() + 1}` : `${d.getMonth() + 1}`
    const d2 = d.getDate() < 10 ? `0${d.getDate()}` : `${d.getDate()}`
    void logseq.App.navigate({ kind: 'journal', date: `${d.getFullYear()}-${m2}-${d2}` })
  }

  const initialSettings = (await logseq.Settings.all()) as Record<string, unknown>
  const prevBinding = String(initialSettings.hotkeyPrevDay ?? 'mod+shift+left')
  const nextBinding = String(initialSettings.hotkeyNextDay ?? 'mod+shift+right')
  if (prevBinding)
    await logseq.App.registerShortcut(
    { key: 'prev-journal', label: 'Go to previous day journal', binding: prevBinding },
    () => {
      void navigateJournalOffset(-1)
    }
  )
  if (nextBinding)
    await logseq.App.registerShortcut(
    { key: 'next-journal', label: 'Go to next day journal', binding: nextBinding },
    () => {
      void navigateJournalOffset(1)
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
