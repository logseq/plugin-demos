import test from 'node:test'
import assert from 'node:assert/strict'
import { openPlugin } from '../shared/test-host.mjs'

test('retry an empty page, navigate large decks and dismiss overlays without advancing', async () => {
  const app = await openPlugin(import.meta.url)
  const key = key => app.emit('key', { key })
  const text = () => app.nodes().map(n => n.content).join(' ')
  await app.command('slide-palette')
  assert.match(text(), /Add a visible block/)
  app.host.getCurrentPageBlocksTree = async () =>
    Array.from({ length: 530 }, (_, i) => ({ title: 'Topic ' + i, children: [{ title: 'Body ' + i }] }))
  await app.press('Try again')
  await app.press('Overview')
  await app.press('Next group')
  await app.press('Open slide 13: Topic 11')
  assert.match(text(), /Topic 11.*Body 11/)
  for (const button of ['Blackout', '?']) {
    await app.press(button)
    await key('ArrowRight')
    await key('Escape')
    assert.match(text(), /13 \/ 531/)
  }
  await key('End')
  assert.match(text(), /Topic 529/)
  await app.press('Overview')
  assert.match(text(), /529–531 of 531/)
  await key('Escape')
  assert.match(text(), /531 \/ 531/)
})
