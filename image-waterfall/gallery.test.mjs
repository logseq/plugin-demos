import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('narrow galleries fit portraits and recover scans with no visible rows', async () => {
  const app = await openPlugin(import.meta.url, {
    getHostInfo: async () => ({ viewport: { width: 375, height: 640 } }),
    datascriptQuery: async query => {
      if (query.includes('(min 96')) return query.includes('> ?e 96') ? [[[97], 1]] : [[Array.from({ length: 96 }, (_, i) => i + 1), 97]]
      return query.includes('?pageTitle') && ++batch === 2
        ? [[97, 'img', 'png', 200, 1800, 'Places', 'Beach', '', 'page-1', 1]] : []
    },
  })
  let batch = 0
  await app.command('image-waterfall')
  const card = app.nodes().find(node => node.label?.startsWith('Beach'))
  assert.ok(card)
  await app.press(card.label)
  assert.ok(app.nodes().some(node => node.label === 'Close image details'))
  assert.ok(app.nodes().every(node => !node.width || node.width <= 345))
  const preview = app.nodes().filter(node => node.type === 'image').at(-1)
  assert.ok(preview.height <= 350)
  assert.ok(Math.abs(preview.width * 9 - preview.height) <= 5)
  await app.emit('key', { key: 'Escape' })
  assert.ok(!app.nodes().some(node => node.label === 'Close image details'))
})
