import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('a full lane can reach its oldest card and open matching tasks in the native editor', async () => {
  const todo = 'logseq.property/status.todo'
  const tasks = Array.from({ length: 11 }, (_, i) => [i + 1, 'id-' + i, 'Card ' + i, todo, 0, 0, 'page', 'Page', i])
  const navigation = []
  const app = await openPlugin(import.meta.url, {
    datascriptQuery: async (query, [batch]) => query.includes('?ident ?title') ? [[1, todo, 'Todo']]
      : query.includes('(max ') ? tasks.map(row => row[0]) : tasks.filter(row => batch.includes(row[0])),
    navigate: async target => navigation.push(target),
  })
  await app.command('task-kanban-open')
  const has = title => app.nodes().some(node => node.content === title)
  assert.ok(has('Card 10') && !has('Card 0'))
  await app.press('Older')
  assert.ok(has('Card 0') && !has('Card 10'))
  await app.press('Newer')
  assert.ok(has('Card 10'))
  await app.fire(app.nodes().find(node => node.onChange).onChange, { value: 'Card 0' })
  assert.ok(has('Card 0') && !has('Card 10'))
  await app.press('Open task')
  assert.equal(navigation[0].uuid, 'id-0')
  assert.equal(app.visible.get('main'), false)
})
