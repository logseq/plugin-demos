import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('a deadline and schedule on the same day count once and all tasks are accessible', async () => {
  const now = new Date()
  const ms = new Date(now.getFullYear(), now.getMonth(), 15, 12).getTime()
  const tasks = Array.from({ length: 25 }, (_, i) => [
    i + 1, 'id-' + i, 'Agenda ' + i, 'logseq.property/status.todo', ms, ms + 3600000, 'p', 'Journal',
  ])
  const app = await openPlugin(import.meta.url, {
    datascriptQuery: async (query, [batch]) => query.includes('(max ') ? tasks.map(row => row[0])
      : query.includes('?statusIdent') ? tasks.filter(row => batch.includes(row[0])) : [],
  })
  await app.command('calendar-agenda-open')
  await app.press('15')
  const has = text => app.nodes().some(node => node.content === text)
  assert.ok(has('25'))
  assert.ok(has('Agenda 0') && !has('Agenda 24'))
  await app.press('Next tasks')
  assert.ok(has('Agenda 24') && !has('Agenda 0'))
  await app.press('Previous tasks')
  assert.ok(has('Agenda 0'))
})
