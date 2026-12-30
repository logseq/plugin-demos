import assert from 'node:assert/strict'
import test from 'node:test'
import { graphFixture } from '../shared/graph-fixture.mjs'
import { openPlugin } from '../shared/test-host.mjs'

test('dense graphs stay within the native canvas message limit', async () => {
  const pages = Array.from({ length: 10000 }, (_, i) => ({
    uuid: '12345678-abcd-4123-bbcd-' + String(i).padStart(12, '0'), journalDay: 20260401, title: 'Fieldbook ' + i, createdAt: 1561920000000 + i * 86400000,
  }))
  const edges = pages.flatMap((_, i) => [1, 2, 3].map(step => [i + 1, (i + step) % 100 + 1]))
  const app = await openPlugin(import.meta.url, {
    getPageBlocksTree: async () => [],
    datascriptQuery: graphFixture(() => pages, edges),
  })
  await app.command('knowledge-cosmos')
  assert.ok(app.nodes().filter(n => n.key?.startsWith('landmark-')).length > 10)
})
