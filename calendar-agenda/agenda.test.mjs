import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('a selected date opens the correct native journal without partial graph writes', async () => {
  const navigation = []
  const writes = []
  const app = await openPlugin(import.meta.url, {
    navigate: async target => navigation.push(target),
    createPage: async title => writes.push(title),
    insertPageBlock: async (_, title) => writes.push(title),
  })
  const now = new Date()
  await app.command('calendar-agenda-open')
  await app.press('Next →')
  await app.press('15')
  await app.press('Go to journal')
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 15)
  assert.equal(navigation[0].kind, 'journal')
  assert.equal(navigation[0].date, `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-15`)
  assert.equal(app.visible.get('main'), false)
  assert.deepEqual(writes, [])
})
