import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('page through a gallery without growing the rendered tree', async () => {
  const ids = Array.from({ length: 51 }, (_, i) => i + 1)
  const app = await openPlugin(import.meta.url, {
    datascriptQuery: async query => query.includes('(min ') ? [[ids, ids.length]]
      : ids.map(i => [i, 'img' + i, 'png', 300, 400, 'Places', 'Beach ' + i, '', 'page-1', i]),
  })
  await app.command('image-waterfall')
  const images = () => app.nodes().filter(node => node.type === 'image')
  assert.equal(images().length, 24)
  await app.press('Next images')
  assert.equal(images().length, 24)
  await app.press('Next images')
  assert.equal(images().length, 3)
  await app.press('Previous images')
  assert.equal(images().length, 24)
})
