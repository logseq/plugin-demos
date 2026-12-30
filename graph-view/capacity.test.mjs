import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('global graph and zoomed labels stay within the native UI budget', async () => {
  const edges = Array.from({ length: 100 }, (_, i) =>
    [1, 2, 3].map(step => [i + 1, (i + step) % 100 + 1])).flat()
  const app = await openPlugin(import.meta.url, {
    datascriptQuery: async (query, [ids]) => query.includes('?title ?uuid ?page')
      ? ids.map(id => ['知识网络'.repeat(8) + id, '12345678-abcd-4123-bbcd-' + String(id).padStart(12, '0'), id])
      : edges,
  })
  await app.command('graph-view')
  await app.press('Explore global graph')
  assert.ok(app.nodes().filter(n => n.key?.startsWith('node-')).length >= 40)
  const canvas = app.nodes().find(n => n.type === 'canvas')
  await app.fire(canvas.onViewport, { offsetX: 0, offsetY: 0, scale: 3 })
  const point = app.nodes().find(n => n.key?.startsWith("node-"))
  await app.fire(canvas.onPointer, { type: "move", x: point.x + point.child.diameter / 2, y: point.y + point.child.diameter / 2 })
})
