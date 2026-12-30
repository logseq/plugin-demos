import test from 'node:test'
import assert from 'node:assert/strict'
import { openPlugin } from '../shared/test-host.mjs'

test('greet, reset and preview a block without losing the name', async () => {
  const app = await openPlugin(import.meta.url)
  assert.equal(app.surfaces.get('main').kind, 'pane')
  const text = () => app.nodes().map(n => n.content).join(' ')
  await app.fire(app.nodes().find(n => n.onChange).onChange, { value: ' Jo ' })
  await app.press('Press me')
  assert.match(text(), /Hello, Jo.*1 press/)
  await app.command('hello-panel-reset')
  assert.match(text(), /0 presses/)
  await app.press('Embed current block')
  assert.match(text(), /Select a block/)
  app.host.getCurrentBlock = async () => ({ uuid: '00000000-0000-4000-8000-000000000123' })
  await app.press('Embed current block')
  assert.ok(app.nodes().some(n => n.uuid === '00000000-0000-4000-8000-000000000123'))
  await app.press('Remove preview')
  assert.ok(!app.nodes().some(n => n.uuid))
  assert.match(text(), /Hello, Jo/)
})
