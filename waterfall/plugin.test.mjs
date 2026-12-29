import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from './test-host.mjs'

test('bundled pane registers its provider and updates the existing notes', async () => {
  const { cards, press, project } = await open(true)
  assert.equal(cards().layout, 'shortest')
  assert.equal(cards().children.length, 12)
  assert.deepEqual(project({ method: 'widths', input: { width: 436, count: 2 } }), [212, 212])
  await press('Use single column')
  assert.equal(cards().layout, undefined)
  await press('Use waterfall')
  assert.equal(cards().layout, 'shortest')
  const first = () => cards().children[0].children[2].content
  const original = first()
  await press('Expand first note')
  assert.ok(first().length > original.length)
  await press('Shorten first note')
  assert.equal(first(), original)
})
