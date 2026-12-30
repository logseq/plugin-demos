import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('schedule saves the date and Todo status with the task and keeps a failed draft', async () => {
  let readOnly = true
  const writes = []
  const now = new Date()
  const date = new Date(now.getFullYear(), now.getMonth(), 15, 12)
  const day = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + 15
  const app = await openPlugin(import.meta.url, {
    datascriptQuery: async query => {
      if (query.includes('?e ?ident')) return [[17, 'todo']]
      if (query.includes('?uuid ?day')) return [['journal', day]]
      return []
    },
    insertPageBlock: async (page, title, edge, properties) => {
      if (readOnly) throw new Error('No access')
      writes.push([page, title, edge, properties])
      return { uuid: 'block' }
    },
  })
  await app.command('calendar-agenda-open')
  await app.press('15')
  const input = () => app.nodes().find(node => node.onChange)
  await app.fire(input().onChange, { value: 'Design meeting' })
  await app.press('Schedule task')
  assert.deepEqual(writes, [])
  assert.equal(input().value, 'Design meeting')
  readOnly = false
  await app.fire(input().onSubmit)
  assert.deepEqual(writes, [['journal', 'Design meeting', 'append', {
    'logseq.property/status': 17,
    'logseq.property/scheduled': date.getTime(),
  }]])
  assert.equal(input().value, '')
  assert.equal(app.visible.has('main'), false)
})
