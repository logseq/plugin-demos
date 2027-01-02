export const ALL_WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const

export const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const

export interface CalendarCell {
  readonly year: number
  readonly month: number
  readonly day: number
  readonly dayKey: number
  readonly isoDate: string
  readonly inMonth: boolean
}

export interface CalendarRow {
  readonly weekNumber: number
  readonly cells: readonly CalendarCell[]
}

export interface MonthGrid {
  readonly weekdays: readonly string[]
  readonly rows: readonly CalendarRow[]
  readonly minDayKey: number
  readonly maxDayKey: number
}

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`
}

export function toDayKey(year: number, month: number, day: number): number {
  return year * 10000 + month * 100 + day
}

export function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`
}

export function dayKeyToDate(dayKey: number): { year: number; month: number; day: number } | null {
  if (!Number.isInteger(dayKey) || dayKey < 19000101 || dayKey > 29991231) return null
  const year = Math.floor(dayKey / 10000)
  const month = Math.floor((dayKey % 10000) / 100)
  const day = dayKey % 100
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  return { year, month, day }
}

export function todayDayKey(now: Date = new Date()): number {
  return toDayKey(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const zeroBased = year * 12 + (month - 1) + delta
  const nextYear = Math.floor(zeroBased / 12)
  const nextMonth = ((zeroBased % 12) + 12) % 12 + 1
  return { year: nextYear, month: nextMonth }
}

export function addDaysToDate(base: Date, delta: number): { year: number; month: number; day: number; isoDate: string } {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + delta)
  const year = d.getFullYear()
  const month = d.getMonth() + 1
  const day = d.getDate()
  return { year, month, day, isoDate: toIsoDate(year, month, day) }
}

export function simpleWeekNumber(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 1)
  return Math.floor((d.getTime() - start.getTime()) / 86400000 / 7) + 1
}

export function isoWeekNumber(d: Date): number {
  const copy = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const day = copy.getUTCDay() || 7
  copy.setUTCDate(copy.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(copy.getUTCFullYear(), 0, 1))
  return Math.ceil(((copy.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}

export function normalizeFirstDay(raw: unknown): number {
  const parsed = parseInt(String(raw ?? '1'), 10)
  if (!Number.isFinite(parsed)) return 0
  return (((parsed - 1) % 7) + 7) % 7
}

// Builds a complete 5-or-6-row calendar grid with leading/trailing out-of-month dates.
export function buildMonthGrid(
  year: number,
  month: number,
  firstDayIndex: number,
  useIsoWeeks: boolean,
): MonthGrid {
  const weekdays: string[] = []
  for (let i = 0; i < 7; i += 1) {
    weekdays.push(ALL_WEEKDAYS[(firstDayIndex + i) % 7])
  }

  const firstOfMonth = new Date(year, month - 1, 1)
  const daysInMonth = new Date(year, month, 0).getDate()
  const leading = (firstOfMonth.getDay() - firstDayIndex + 7) % 7
  const totalCells = Math.ceil((leading + daysInMonth) / 7) * 7

  const rows: CalendarRow[] = []
  let minDayKey = Number.POSITIVE_INFINITY
  let maxDayKey = 0

  for (let offset = 0; offset < totalCells; offset += 7) {
    const cells: CalendarCell[] = []
    for (let col = 0; col < 7; col += 1) {
      const dayOffset = offset + col - leading
      const d = new Date(year, month - 1, 1 + dayOffset)
      const cy = d.getFullYear()
      const cm = d.getMonth() + 1
      const cd = d.getDate()
      const dayKey = toDayKey(cy, cm, cd)
      if (dayKey < minDayKey) minDayKey = dayKey
      if (dayKey > maxDayKey) maxDayKey = dayKey
      cells.push({
        year: cy,
        month: cm,
        day: cd,
        dayKey,
        isoDate: toIsoDate(cy, cm, cd),
        inMonth: cy === year && cm === month,
      })
    }
    const anchor = cells.find((c) => c.inMonth) ?? cells[0]
    const anchorDate = new Date(anchor.year, anchor.month - 1, anchor.day)
    rows.push({
      weekNumber: useIsoWeeks ? isoWeekNumber(anchorDate) : simpleWeekNumber(anchorDate),
      cells,
    })
  }

  return { weekdays, rows, minDayKey, maxDayKey }
}

export function countMonthEntries(
  marked: Readonly<Record<string, boolean>>,
  year: number,
  month: number,
): number {
  const minKey = toDayKey(year, month, 1)
  const maxKey = toDayKey(year, month, 31)
  let count = 0
  for (const [k, v] of Object.entries(marked)) {
    if (!v) continue
    const n = Number(k)
    if (n >= minKey && n <= maxKey) count += 1
  }
  return count
}
