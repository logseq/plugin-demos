import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('recover from page read errors, fit to the host and export long Unicode titles', async () => {
  let fail = true, saved, focused = null
  const app = await openPlugin(import.meta.url, {
    getHostInfo: async () => ({ viewport: { width: 400, height: 700 } }),
    getCurrentBlock: async () => focused,
    getBlockTree: async uuid => ({ uuid, title: 'Focused block', children: [{ title: 'Nested block' }] }),
    getCurrentPageBlocksTree: async () => {
      if (fail) throw new Error('Unavailable')
      return [{ content: '🌴'.repeat(60) + '/Harbour' }]
    },
    exportSurfaceSvg: async (_key, file) => { saved = file },
    exportSurfacePng: async () => { throw new Error('Unavailable') },
  })
  await app.command('mark-map-palette')
  assert.equal(app.visible.get('main'), true)
  fail = false
  await app.press('Retry')
  const canvas = () => app.nodes().find(node => node.type === 'canvas')
  assert.ok(canvas().offsetX < 200)
  assert.ok(canvas().offsetY > 240)
  await app.press('Map controls')
  await app.press('Save as SVG')
  assert.ok(saved.endsWith('.svg'))
  assert.ok(Buffer.byteLength(saved) <= 120)
  assert.ok(saved.isWellFormed() && saved.startsWith('🌴'))
  await app.press('Map controls')
  await app.press('Save as PNG')
  assert.ok(app.nodes().some(node => node.content?.includes('Could not export PNG')))
  await app.press('Dismiss')
  focused = { uuid: '00000000-0000-0000-0000-000000000101' }
  await app.command('mark-map-open')
  assert.ok(app.nodes().some(node => node.content === 'Nested block'))
  assert.ok(!app.nodes().some(node => node.content?.includes('Could not export PNG')))
  // Native measurements are in world coordinates, even at non-unit zoom.
  focused = null
  app.host.getHostInfo = async () => ({ viewport: { width: 1200, height: 800 } })
  app.host.getCurrentPage = async () => ({ title: 'Weekend plans' })
  app.host.getCurrentPageBlocksTree = async () => [{ title: 'City walk' }, { title: 'Hill trail' }]
  await app.command('mark-map-open')
  const labels = () => canvas().children.filter(node => node.key?.startsWith('node-'))
  assert.equal(canvas().scale, 2)
  assert.equal(labels().length, 3)
  const measurements = Object.fromEntries(labels().map(({ key }) => [key, { width: 128, height: 24 }]))
  await app.fire(canvas().onMeasure, { measurements })
  const [root, first, second] = labels()
  assert.equal(first.x - root.x, 128 + 16 + 80)
  assert.ok(Math.abs(first.y - second.y) >= 24)
  await app.fire(canvas().onViewport, { offsetX: 48, offsetY: 90, scale: 0.75 })
  await app.fire(canvas().onMeasure, { measurements: { [first.key]: { width: 160, height: 28 } } })
  assert.equal(canvas().scale, 0.75)
  assert.equal(canvas().offsetX, 48)
  const items = canvas().children
  assert.ok(items.findIndex(item => item.child?.label === 'Toggle collapse') >
    items.findLastIndex(item => item.type === 'path'))
  await app.press('Toggle collapse')
  assert.equal(labels().length, 1)
  await app.press('Toggle collapse')
  assert.equal(labels().length, 3)

  // A block keeps its UUID when its title changes between opens.
  app.host.getHostInfo = async () => ({ viewport: { width: 600, height: 400 } })
  focused = { uuid: '00000000-0000-0000-0000-000000000102' }
  let title = 'Dock'
  app.host.getBlockTree = async uuid => ({ uuid, title, children: [] })
  const reopen = async width => {
    await app.command('mark-map-open')
    const key = labels()[0].key
    await app.fire(canvas().onMeasure, { measurements: { [key]: { width, height: 20 } } })
    return key
  }
  const key = await reopen(32)
  title = 'A longer label for the same harbour'
  assert.equal(await reopen(320), key)
  assert.ok(canvas().offsetX + (labels()[0].x + 320) * canvas().scale <= 600)
})
