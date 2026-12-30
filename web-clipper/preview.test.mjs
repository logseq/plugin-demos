import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('changing the URL retires old previews and saving a clip once prevents duplicate writes', async () => {
  let requests = 0
  const writes = []
  const app = await openPlugin(import.meta.url, {
    networkFetchStream: async () => ({ streamId: ++requests }),
    getPage: async () => ({ uuid: 'page' }),
    insertBatchBlock: async (_, roots) => { writes.push(...roots); return [{ uuid: 'clip' }] },
    graphSchema: async () => [],
    getTodayPage: async () => null,
    showToast: async () => ({ key: 'saved' }),
  })
  const type = value => app.fire(app.nodes().find(n => n.onChange).onChange, { value })
  const respond = async (streamId, title) => {
    await app.emit('network', { type: 'response', streamId, status: 200, headers: {} })
    await app.emit('network', { type: 'chunk', streamId, chunk: `<title>${title}</title><article>A long enough section to save in an article clip.</article>` })
    await app.emit('network', { type: 'done', streamId })
  }
  await type('https://example.com/old')
  await app.press('Fetch preview')
  await type('https://example.com/new')
  await respond(1, 'Old')
  assert.ok(!app.nodes().some(n => n.label === 'Save clip'))
  await app.press('Fetch preview')
  await respond(2, 'New')
  await app.fire(app.nodes().find(n => n.onToggle).onToggle, { checked: true })
  await app.press('Save clip')
  assert.equal(writes.length, 1)
  assert.equal(writes[0].properties['source-url'], 'https://example.com/new')
  assert.equal(writes[0].children.find(n => n.content === 'Article text').children[0].content, 'A long enough section to save in an article clip.')
  assert.ok(!app.nodes().some(n => n.label === 'Save clip'))
  assert.ok(app.nodes().some(n => n.label === 'Open New'))
  await type('https://example.com/other')
  assert.ok(!app.nodes().some(n => n.label === 'Open New'))
})
