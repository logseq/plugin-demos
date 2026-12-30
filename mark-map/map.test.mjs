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
})
