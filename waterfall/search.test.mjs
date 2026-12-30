import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from './test-host.mjs'

test('finds times and note content, with a one-step return from empty results', async () => {
  const { cards, search, clear, project } = await open(true)
  await search('  VIOLIN  ')
  assert.equal(cards().children.length, 1)
  assert.equal(cards().children[0].children[1].content, 'First crossing')
  await search('17:00')
  assert.equal(cards().children[0].children[1].content, 'Homeward')
  await search('missing')
  await clear()
  assert.equal(cards().children.length, 12)
  assert.equal(cards().layout, project ? 'shortest' : undefined)
})
