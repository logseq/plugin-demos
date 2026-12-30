import { test } from 'node:test'
import assert from 'node:assert/strict'
import { openPlugin } from '../shared/test-host.mjs'

test('no graph, pending connection and bridge failure each offer a safe next step', async () => {
  let graph = null
  const requests = []
  const app = await openPlugin(import.meta.url, {
    getHostInfo: async () => ({ graph }),
    networkFetchStream: async request => ({ streamId: requests.push(request) }),
    networkCancelStream: async () => {},
    showToast: async () => ({ key: 'toast' }),
  })
  const view = () => JSON.stringify(app.tree('connect'))
  const press = label => app.press(label, 'connect')
  const type = value => app.fire(app.nodes('connect').find(n => n.type === 'text-input').onChange, { value }, 'connect')
  await press('Connect this graph')
  assert.match(view(), /Open a graph/)
  graph = { name: 'Private' }
  await type('bad')
  await press('Connect this graph')
  assert.match(view(), /64-character/)
  const key = '3'.repeat(64)
  await type(key)
  await press('Connect this graph')
  assert.match(view(), /Connecting/)
  assert.ok(!view().includes(key))
  assert.equal(requests.length, 1)
  await app.emit('network', { streamId: 1, type: 'response', status: 403 })
  await app.emit('network', { streamId: 1, type: 'done' })
  assert.match(view(), /bridge key/)
  assert.match(view(), /Connect this graph/)
  await type(key)
  await press('Connect this graph')
  await press('Disconnect')
  assert.match(view(), /Connect this graph/)
  assert.equal(requests.length, 2)
})
