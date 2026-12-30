import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('opens from an empty workspace, offers global mode and recovers from filters', async () => {
  let current = null
  const app = await openPlugin(import.meta.url, {
    getHostInfo: async () => ({ viewport: { width: 340, height: 560 } }),
    getCurrentPage: async () => current,
  })
  const has = label => app.nodes().some(node => node.label === label)
  await app.command('graph-view')
  assert.ok(has('Explore global graph'))
  await app.press('Explore global graph')
  current = { uuid: '01', name: 'Seaside' }
  await app.command('graph-view')
  assert.ok(has('Open page'))
  const canvas = app.nodes().find(node => node.type === 'canvas')
  assert.equal(canvas.offsetX, 170)
  assert.equal(canvas.offsetY, 280)
  await app.press('Show graph controls')
  assert.ok(!app.nodes().some(node => node.width > 340))
  await app.fire(app.nodes().find(node => node.onChange).onChange, { value: 'missing' })
  await app.press('Apply')
  assert.ok(!has('Open page'))
  await app.press('Clear filter')
  assert.ok(has('Open page'))
  assert.ok(!has('Clear filter'))
})
