import { test } from 'node:test'
import assert from 'node:assert/strict'
import { openPlugin } from '../shared/test-host.mjs'

test('local query groups stay distinct, page through all results, and refresh resets the page', async () => {
  let results = Array.from({ length: 21 }, (_, i) => ({
    title: 'Note ' + (i + 1), page: { id: i % 2, title: 'Group' },
  }))
  let reads = 0
  const app = await openPlugin(import.meta.url, {
    querySimple: async () => { reads++; return results },
  })
  await app.emit('macro-render', { slot: 'main', blockUuid: 'source', arguments: [':intelligent-ui', '(task TODO)'] })
  const view = () => JSON.stringify(app.tree())
  assert.match(view(), /Group · 0/)
  assert.match(view(), /Group · 1/)
  assert.doesNotMatch(view(), /Note 21|ChatGPT/)
  await app.press('Next')
  assert.match(view(), /Note 21/)
  assert.doesNotMatch(view(), /Note 20/)
  await app.press('Previous')
  assert.match(view(), /Note 20/)
  assert.equal(reads, 1)
  results = []
  await app.press('Refresh')
  assert.match(view(), /No matching blocks/)
  results = [{ title: 'Fresh' }]
  await app.press('Refresh')
  assert.match(view(), /1 result ·/)
  assert.match(view(), /Fresh/)
})
