import assert from 'node:assert/strict'
import test from 'node:test'
import { graphFixture } from '../shared/graph-fixture.mjs'
import { openPlugin } from '../shared/test-host.mjs'

test('the guide fits a narrow window and clears a previous selection after a rescan', async () => {
  let pages = [{ uuid: 'first', title: 'Fieldbook' }]
  const app = await openPlugin(import.meta.url, {
    getHostInfo: async () => ({ viewport: { width: 375, height: 640 } }),
    getPageBlocksTree: async () => [{ content: 'Wind from the east.' }],
    datascriptQuery: graphFixture(() => pages, []),
  })
  await app.command('knowledge-cosmos')
  const rail = app.nodes().find(node => node.key === 'history-rail')
  assert.ok(rail.commands[1].x < 375)
  await app.press('Guide')
  assert.ok(app.nodes().some(node => node.content?.includes('Wind from the east')))
  pages = []
  await app.press('Scan')
  assert.ok(!app.nodes().some(node => node.content?.includes('Wind from the east') || node.label === 'Open page'))
  await app.press('Hide guide')
  assert.ok(app.nodes().some(node => node.label === 'Guide'))
})
