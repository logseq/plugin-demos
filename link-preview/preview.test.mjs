import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('invalid input stays editable and a failed preview can retry after network recovery', async () => {
  let requests = 0
  const app = await openPlugin(import.meta.url, {
    networkFetchStream: async () => ({ streamId: ++requests }),
    networkCancelStream: async () => {},
  })
  const input = () => app.nodes('prompt').find(n => n.onChange)
  await app.fire(input().onChange, { value: 'wrong' }, 'prompt')
  await app.fire(input().onSubmit, null, 'prompt')
  assert.equal(input().value, 'wrong')
  assert.ok(app.nodes('prompt').some(n => n.content?.includes('URL')))
  const draw = () => app.emit('macro-render', { slot: 'demo', name: 'renderer', arguments: [':linkpreview', 'https://example.com'] })
  await draw()
  await app.emit('network', { streamId: 1, type: 'error', error: 'Offline' })
  await draw()
  assert.equal(requests, 2)
  await app.emit('network', { streamId: 2, type: 'response', status: 200, headers: {} })
  await app.emit('network', { streamId: 2, type: 'chunk', chunk: '<html><head><title>Recovered</title></head>' })
  assert.ok(app.nodes('demo').some(n => n.content === 'Recovered'))
  await draw()
  assert.equal(requests, 2)
})
