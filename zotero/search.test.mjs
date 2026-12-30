import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('a revised search can start immediately and ignores late results for earlier terms', async () => {
  let requests = 0
  const citations = []
  const app = await openPlugin(import.meta.url, {
    networkFetchStream: async () => ({ streamId: ++requests }),
    getCurrentPage: async () => ({ uuid: 'page', title: 'Research notes' }),
    getEditingState: async () => null,
    getPage: async title => title === 'Article 2' ? { uuid: 'existing' } : null,
    getPageBlocksTree: async () => [{ uuid: 'citation-root' }],
    getBlockProperty: async () => 'ABC',
    insertPageBlock: async (page, content) => citations.push([page, content]),
    showToast: async () => ({ key: 'inserted' }),
  })
  const search = async value => {
    const input = app.nodes().find(n => n.onChange)
    await app.fire(input.onChange, { value })
    await app.fire(input.onSubmit)
  }
  await app.command('zotero-palette')
  await search('first')
  await search('second')
  assert.equal(requests, 2)
  for (const streamId of [2, 1]) {
    await app.emit('network', { type: 'response', streamId, status: 200, headers: {} })
    await app.emit('network', { type: 'chunk', streamId, chunk: JSON.stringify([{ key: 'ABC', title: 'Article ' + streamId }]) })
    await app.emit('network', { type: 'done', streamId })
  }
  assert.ok(app.nodes().some(n => n.content === 'Article 2'))
  assert.ok(!app.nodes().some(n => n.content === 'Article 1'))
  assert.ok(app.nodes().some(n => n.content?.includes('Research notes')))
  await app.press('Insert citation')
  assert.deepEqual(citations, [['page', '[[Article 2]]']])
  assert.equal(app.visible.get('main'), false)
})
