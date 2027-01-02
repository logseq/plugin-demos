import { logseq } from '@logseq/libs'

function parseDaySet(rows: unknown): Record<string, boolean> {
  const days: Record<string, boolean> = {}
  if (Array.isArray(rows)) {
    for (const row of rows) {
      const day = Array.isArray(row) ? row[0] : row
      if (typeof day === 'number' && Number.isFinite(day)) {
        days[String(day)] = true
      }
    }
  }
  return days
}

// Query all journal days in [minDayKey, maxDayKey].
export async function queryJournalDaysInRange(
  minDayKey: number,
  maxDayKey: number,
): Promise<Record<string, boolean>> {
  const query =
    `[:find ?d :where [?p :block/journal-day ?d] [(>= ?d ${minDayKey})] [(<= ?d ${maxDayKey})]]`
  const rows = await logseq.DB.q(query)
  return parseDaySet(rows)
}

export async function queryYearMonthCounts(year: number): Promise<Record<number, number>> {
  const minKey = year * 10000 + 101
  const maxKey = year * 10000 + 1231
  const days = await queryJournalDaysInRange(minKey, maxKey)
  const counts: Record<number, number> = {}
  for (const key of Object.keys(days)) {
    const n = Number(key)
    const m = Math.floor((n % 10000) / 100)
    if (m >= 1 && m <= 12) {
      counts[m] = (counts[m] ?? 0) + 1
    }
  }
  return counts
}

export async function getActiveJournalDay(): Promise<number | null> {
  try {
    const page = (await logseq.Editor.getCurrentPage()) as { journalDay?: number } | null
    if (page && typeof page.journalDay === 'number' && Number.isFinite(page.journalDay)) {
      return page.journalDay
    }
  } catch {
    // Host may not expose current page or we are not on a journal page
  }
  return null
}
