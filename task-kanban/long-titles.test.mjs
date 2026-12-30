import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('long task titles stay searchable without exceeding the query response limit', async () => {
  const status = 'logseq.property/status.todo'
  const ids = Array.from({ length: 32 }, (_, i) => i + 1)
  const app = await openPlugin(import.meta.url, {
    datascriptQuery: async (query, [batch]) => {
      if (query.includes('?ident ?title')) return [[1, status, 'Todo']]
      if (query.includes('(max ')) return ids
      const rows = batch.map(id => [id, 'id-' + id, '🌱'.repeat(2000) + ' task ' + id, status, 0, 0, 'p', 'Page', id])
      if (Buffer.byteLength(JSON.stringify(rows)) > 65536) throw Error('Resource_limit')
      return rows
    },
  })
  await app.command('task-kanban-open')
  await app.fire(app.nodes().find(node => node.onChange).onChange, { value: 'task 31' })
  assert.equal(app.nodes().filter(node => node.label === 'Open task').length, 1)
})
