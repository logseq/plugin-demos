import assert from 'node:assert/strict'
import test from 'node:test'
import { graphFixture } from '../shared/graph-fixture.mjs'
import { openPlugin } from '../shared/test-host.mjs'

test('timeline fits a narrow window and excludes future pages from navigation', async () => {
  const app = await openPlugin(import.meta.url, {
    getHostInfo: async () => ({ viewport: { width: 375, height: 640 } }),
    datascriptQuery: graphFixture(() => [
      { uuid: 'one', title: 'Old', createdAt: 1561920000000 },
      { uuid: 'two', title: 'Recent', createdAt: 1761920000000 },
    ], [[1, 2]]),
  })
  await app.command('temporal-universe')
  const rail = app.nodes().find(node => node.key === 'time-rail')
  assert.ok(rail.commands[1].x < 375)
  const canvas = () => app.nodes().find(node => node.type === 'canvas')
  for (const type of ['down', 'up']) await app.fire(canvas().onPointer, { ...rail.commands[0], type })
  await app.press('Details')
  assert.ok(!app.nodes().some(node => node.content?.includes('Recent') || node.label === 'Open page'))
  await app.press('Now')
  assert.ok(app.nodes().some(node => node.label === 'Open page'))
  await app.press('Hide details')
  assert.ok(!app.nodes().some(node => node.label === 'Open page'))
})
