import { logseq, ui } from '@logseq/libs'

/* Portable port of xyhp915/logseq-journals-calendar (db graphs only).
   A month grid panel: dots mark days that have a journal page, clicking
   a day navigates to that journal. Journal title formats and creation
   semantics stay host-side — the plugin only expresses the journal
   date intent. */

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

void logseq.ready(async () => {
  const now = new Date()
  const year = logseq.state(now.getFullYear())
  const month = logseq.state(now.getMonth() + 1)
  const marked = logseq.state<Record<string, boolean>>({})
  const loading = logseq.state(false)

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

  await logseq.UI.panel({ key: 'main', title: 'Calendar' }, () => {
    const daysInMonth = new Date(year.value, month.value, 0).getDate()
    // Monday-first offset: JS getDay() is Sunday-first
    const firstWeekday = (new Date(year.value, month.value - 1, 1).getDay() + 6) % 7
    const today = new Date()
    const isCurrentMonth =
      today.getFullYear() === year.value && today.getMonth() + 1 === month.value

    const cells = WEEKDAYS.map((d) => ui.text({ content: d, size: 10, mono: true }))
    for (let i = 0; i < firstWeekday; i++) cells.push(ui.text(''))
    for (let day = 1; day <= daysInMonth; day++) {
      const key = `${year.value}${month.value < 10 ? '0' : ''}${month.value}${day < 10 ? '0' : ''}${day}`
      const hasJournal = marked.value[key] === true
      const isToday = isCurrentMonth && today.getDate() === day
      const label = `${day}${hasJournal ? ' •' : ''}`
      const currentDay = day
      cells.push(
        ui.button({
          label,
          primary: isToday,
          onPress: () => openJournal(currentDay),
        })
      )
    }

    return ui.column({ gap: 6 }, [
      ui.row({ gap: 8 }, [
        ui.button({
          label: '‹',
          onPress: () => shift(-1),
        }),
        ui.text({ content: `${year.value}-${month.value < 10 ? '0' : ''}${month.value}`, weight: 600 }),
        ui.button({
          label: '›',
          onPress: () => shift(1),
        }),
        ...(loading.value ? [ui.text({ content: '…', size: 10 })] : []),
      ]),
      ui.grid({ columns: 7, gap: 2 }, cells),
    ])
  })

  await refresh()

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
