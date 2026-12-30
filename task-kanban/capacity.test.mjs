import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('all six lanes fit the host budget with long titles, dates and move actions', async () => {
  const statuses = ['backlog', 'todo', 'doing', 'in-review', 'done', 'canceled']
    .map((name, index) => [index + 1, 'logseq.property/status.' + name, name])
  const tasks = Array.from({ length: 240 }, (_, i) => [
    i + 1, 'id-' + i, '整理计划🌱'.repeat(26) + i, statuses[i % 6][1],
    1742313600000, 1742313600000, 'p', '项目'.repeat(35), i,
  ])
  const app = await openPlugin(import.meta.url, {
    datascriptQuery: async (query, [ids]) => query.includes('?ident ?title') ? statuses
      : query.includes('(max ') ? tasks.map(row => row[0]) : tasks.filter(row => ids.includes(row[0])),
  })
  await app.command('task-kanban-open')
  const count = label => app.nodes().filter(node => node.label === label).length
  assert.equal(count('Older'), 6)
  assert.ok(count('Open task') >= 6)
})
