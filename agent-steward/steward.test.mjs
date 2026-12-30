import { test } from 'node:test'
import assert from 'node:assert/strict'
import { openPlugin } from '../shared/test-host.mjs'

test('review by agent, apply once and keep failed actions available for retry', async () => {
  const writes = []
  let failed = true
  const app = await openPlugin(import.meta.url, {
    getAllPages: async () => [{ uuid: 'note', name: 'note', title: 'Idea' }],
    getTodayPage: async () => ({ uuid: 'today' }),
    getPageBlocksTree: async () => [{ title: 'TODO visit [[Island]]' }, { title: 'DONE swim' }],
    insertPageBlock: async (id, text, where) => {
      if (failed) { failed = false; throw Error('Write denied') }
      writes.push({ id, text, where })
    },
  })
  const view = () => JSON.stringify(app.tree())
  await app.press('Scan graph')
  assert.match(view(), /1 open task, 1 completed/)
  assert.match(view(), /Island/)
  assert.match(view(), /Idea/)
  assert.equal(writes.length, 0)
  await app.press('Journal Analyst · 1')
  assert.doesNotMatch(view(), /Idea/)
  await app.press('Write insight')
  assert.match(view(), /Apply failed/)
  const action = app.nodes().find(n => n.label === 'Write insight').onPress
  await app.fire(action)
  await app.fire(action)
  assert.equal(writes.length, 1)
  assert.equal(writes[0].id, 'today')
  assert.equal(writes[0].where, 'append')
  assert.match(writes[0].text, /Island/)
  assert.match(view(), /Applied/)
  await app.press('All · 2')
  assert.match(view(), /Idea/)
  await app.press('Scan graph')
  assert.doesNotMatch(view(), /Write insight/)
})
