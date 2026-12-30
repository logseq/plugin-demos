import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('a new drag board explains how to create lanes and keeps empty lanes valid targets', async () => {
  const root = { uuid: 'root', children: [] }
  const app = await openPlugin(import.meta.url, { getBlockTree: async () => root })
  const draw = () => app.emit('macro-render', { slot: 'demo', name: 'renderer', blockUuid: root.uuid, arguments: [':kanbandnd_root'] })
  await draw()
  assert.ok(app.nodes('demo').some(n => n.content?.includes('column')))
  root.children = [{ uuid: 'doing', content: 'Doing', children: [] }]
  await draw()
  assert.ok(app.nodes('demo').some(n => n.key === 'column:doing'))
  assert.ok(app.nodes('demo').some(n => n.content === 'Drop a card here'))
  root.children[0].children = [{ uuid: 'card', content: 'Read the report' }]
  await app.emit('graph', {})
  assert.ok(app.nodes('demo').some(n => n.content === 'Read the report'))
  assert.ok(!app.nodes('demo').some(n => n.content === 'Drop a card here'))
})
