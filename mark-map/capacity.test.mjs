import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('browse all branches of a wide map within the native UI budget', async () => {
  const blocks = Array.from({ length: 80 }, (_, i) => ({
    title: 'Topic ' + i, uuid: '12345678-abcd-4123-bbcd-' + String(i).padStart(12, '0'),
  }))
  const app = await openPlugin(import.meta.url, { getCurrentPageBlocksTree: async () => blocks })
  await app.command('mark-map-palette')
  const seen = new Set()
  for (let i = 0; i < 10; i++) {
    for (const node of app.nodes()) if (node.content?.startsWith('Topic ')) seen.add(node.content)
    if (!app.nodes().some(node => node.label === 'Next branches')) break
    await app.press('Next branches')
  }
  assert.equal(seen.size, 80)
  await app.press('Previous branches')
  await app.press('Map controls')
  assert.ok(app.nodes().some(node => node.label === 'Save as SVG'))
})
