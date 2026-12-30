import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('a failed journal query is visible and retry restores day markers', async () => {
  let offline = true
  const now = new Date()
  const day = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + 15
  const app = await openPlugin(import.meta.url, {
    datascriptQuery: async () => {
      if (offline) throw new Error('Offline')
      return [[day]]
    },
  })
  assert.ok(app.nodes().some(n => n.content === 'Th'))
  offline = false
  await app.press('Retry')
  assert.ok(app.nodes().some(n => n.content === '•'))
  assert.ok(!app.nodes().some(n => n.label === 'Retry'))
})
