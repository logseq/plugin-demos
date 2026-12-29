import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from './test-host.mjs'

test('older pane hosts receive an ordinary column and can still expand notes', async () => {
  const { cards, press, project } = await open(false)
  assert.equal(project, undefined)
  assert.equal('layout' in cards(), false)
  await press('Expand first note')
  assert.equal(cards().children.length, 12)
  assert.equal('layout' in cards(), false)
})
