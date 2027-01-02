import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('global graph, zoomed labels, hover focus and detail card stay within the native UI budget', async () => {
  const edges = Array.from({ length: 100 }, (_, i) =>
    [1, 2, 3].map(step => [i + 1, (i + step) % 100 + 1])).flat()
  const app = await openPlugin(import.meta.url, {
    datascriptQuery: async (query, [ids]) => query.includes('?title ?uuid ?page')
      ? ids.map(id => ['知识网络'.repeat(8) + id, '12345678-abcd-4123-bbcd-' + String(id).padStart(12, '0'), id])
      : edges,
  })
  await app.command('graph-view')
  assert.ok(app.nodes().filter(n => n.key?.startsWith('node-')).length >= 40)
  const canvas = app.nodes().find(n => n.type === 'canvas')
  assert.equal(canvas.background, 'background')
  await app.fire(canvas.onViewport, { offsetX: 0, offsetY: 0, scale: 3 })
  const point = app.nodes().find(n => n.key?.startsWith('node-'))
  const cx = point.x + point.child.diameter / 2
  const cy = point.y + point.child.diameter / 2
  await app.fire(canvas.onPointer, { type: 'move', x: cx, y: cy })
  await app.fire(canvas.onPointer, { type: 'down', x: cx, y: cy })
  await app.fire(canvas.onPointer, { type: 'up', x: cx, y: cy })
  assert.ok(app.nodes().some(n => n.label === 'Open page'))
})
