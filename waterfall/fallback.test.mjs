import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from './test-host.mjs'

test('hosts without measured layouts wrap cards and support a full-width column', async () => {
  const { cards, press, project } = await open(false)
  assert.equal(project, undefined)
  assert.equal('layout' in cards(), false)
  assert.equal(cards().flexWrap, true)
  await press('Use single column')
  assert.equal(cards().type, 'column')
  await press('Expand first note')
  assert.equal(cards().children.length, 12)
  assert.equal('layout' in cards(), false)
})
