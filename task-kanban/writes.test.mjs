import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('the board adds tasks to the selected column and moves by status entity ID', async () => {
  const statuses = [[1, 'logseq.property/status.todo', 'Todo'], [2, 'logseq.property/status.doing', 'Doing']]
  const calls = []
  let readOnly = true
  let task
  const app = await openPlugin(import.meta.url, {
    datascriptQuery: async query => query.includes('?ident ?title') ? statuses
      : !task ? [] : query.includes('(max ') ? [7] : [task],
    graphSchema: async args => {
      calls.push(args)
      if (args[0] === 'assignProperty') task[3] = statuses[args[3][0] - 1][1]
    },
    getTodayPage: async () => ({ uuid: 'today' }),
    insertPageBlock: async (page, title, edge, properties) => {
      if (readOnly) throw new Error('No access')
      calls.push([page, title, edge, properties])
      task = [7, 'new', title, statuses[properties['logseq.property/status'] - 1][1], 0, 0, page, 'Journal', 1]
      return { uuid: 'new' }
    },
  })
  await app.command('task-kanban-open')
  const input = () => app.nodes().find(n => n.onSubmit)
  await app.fire(input().onChange, { value: 'Check charts' })
  await app.press('Add to Todo')
  assert.equal(task, undefined)
  assert.equal(input().value, 'Check charts')
  readOnly = false
  await app.fire(input().onSubmit)
  assert.equal(input().value, '')
  assert.deepEqual(calls, [
    ['today', 'Check charts', 'append', { 'logseq.property/status': 1 }],
  ])
  await app.press('Doing →')
  assert.deepEqual(calls.at(-1), ['assignProperty', 'new', 'logseq.property/status', [2], false, true])
  assert.ok(app.nodes().some(n => n.label === '← Todo'))
})
