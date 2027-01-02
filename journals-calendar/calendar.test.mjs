import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'
import { buildMonthGrid, countMonthEntries, shiftMonth } from './src/calendar.ts'

test('buildMonthGrid generates complete equal-length rows with leading/trailing dates', () => {
  // January 2027 starts on Friday (index 5)
  const grid = buildMonthGrid(2027, 1, 0, false)
  assert.deepEqual(grid.weekdays, ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'])
  assert.equal(grid.rows.length, 6)
  for (const row of grid.rows) assert.equal(row.cells.length, 7)

  // First row starts with Dec 27, 2026 (out-of-month) and reaches Jan 2, 2027
  assert.equal(grid.rows[0].cells[0].isoDate, '2026-12-27')
  assert.equal(grid.rows[0].cells[0].inMonth, false)
  assert.equal(grid.rows[0].cells[5].isoDate, '2027-01-01')
  assert.equal(grid.rows[0].cells[5].inMonth, true)
  assert.equal(grid.minDayKey, 20261227)
  assert.equal(grid.maxDayKey, 20270206)

  assert.deepEqual(shiftMonth(2027, 1, -1), { year: 2026, month: 12 })
  assert.deepEqual(shiftMonth(2027, 12, 1), { year: 2028, month: 1 })
  assert.equal(countMonthEntries({ '20261231': true, '20270101': true, '20270102': true }, 2027, 1), 2)
})

test('failed query retries cleanly, grid cells are equal-width, and month/year picker navigates', async () => {
  let offline = true
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ]
  const day = year * 10000 + month * 100 + 15
  const app = await openPlugin(import.meta.url, {
    datascriptQuery: async () => {
      if (offline) throw new Error('Offline')
      return [[day]]
    },
  })

  // Retry flow
  assert.ok(app.nodes().some(n => n.content === 'Th'))
  offline = false
  await app.press('Retry')
  assert.ok(
    app.nodes().some(n => n.type === 'row' && n.width === 4 && n.height === 4 && n.background === '#ed7722'),
    'retry should restore geometric journal dot marker',
  )
  assert.ok(!app.nodes().some(n => n.label === 'Retry'))

  // Equal-width grid cells (all header & day wrappers share width 36)
  const grid = app.nodes().find(n => n.type === 'grid')
  assert.ok(grid, 'calendar grid should exist')
  assert.equal(grid.columns, 7)
  assert.ok(grid.children.every(c => c.type === 'row' && c.width === 36), 'all grid cells should have equal width 36')

  // Open month/year picker by clicking the month heading
  const headerLabel = `${monthNames[month - 1]} ${year}`
  await app.press(headerLabel)
  const pickerGrid = app.nodes().find(n => n.type === 'grid')
  assert.equal(pickerGrid?.columns, 3, 'month/year picker should render a 3-column grid of months')
  assert.ok(app.nodes().some(n => n.content === 'Jan'), 'month picker should render short month labels')

  // Step to previous year and pick March
  await app.press('previous year')
  await app.press(`March ${year - 1}`)
  assert.ok(
    app.nodes().some(n => n.content === `March ${year - 1} ▾`),
    'selecting a month in the picker should switch the calendar heading',
  )
})
