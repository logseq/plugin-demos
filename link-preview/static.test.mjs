import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('static insert writes only the requested sibling and preserves intervening edits', async () => {
  let current, requests = 0
  const updates = []
  const app = await openPlugin(import.meta.url, {
    getCurrentBlock: async () => ({ uuid: 'source' }),
    insertBlock: async (uuid, content, options) => {
      assert.equal(uuid, 'source')
      assert.ok(options.sibling)
      current = { uuid: 'new', content }
      return current
    },
    getBlock: async () => current,
    updateBlock: async (uuid, content) => updates.push([uuid, content]),
    networkFetchStream: async () => ({ streamId: ++requests }),
    networkCancelStream: async () => {},
  })
  for (const streamId of [1, 2]) {
    await app.fire(app.nodes('prompt').find(n => n.onChange).onChange, { value: 'https://example.com' }, 'prompt')
    await app.press('Insert card', 'prompt')
    if (streamId === 1) current.content += ' My own note'
    await app.emit('network', { streamId, type: 'response', status: 200, headers: {} })
    await app.emit('network', { streamId, type: 'chunk', chunk: '<html><head><title>My saved link</title></head>' })
    assert.equal(updates.length, streamId - 1)
  }
  assert.equal(updates[0][0], 'new')
  assert.match(updates[0][1], /My saved link/)
})
