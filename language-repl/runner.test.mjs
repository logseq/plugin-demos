import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('example follows the selected language and results cannot be appended to a different source', async () => {
  const writes = []
  const app = await openPlugin(import.meta.url, {
    getCurrentBlock: async () => ({ uuid: 'source', content: '```python\nprint(3)\n```' }),
    networkFetch: async () => ({ status: 200, headers: {}, body: JSON.stringify({ ok: true, stdout: '3' }) }),
    insertBlock: async (uuid, content) => { writes.push([uuid, content]) },
  })
  app.settings.executorToken = 'test-only'
  await app.press('Insert example')
  await app.press('Use OCaml')
  assert.ok(app.nodes().some(n => n.content?.startsWith('print_endline')))
  await app.press('Load current block')
  await app.press('Run source')
  await app.press('Append result block')
  assert.equal(writes[0][0], 'source')
  assert.match(writes[0][1], /python result/)
  await app.press('Use Clojure')
  assert.ok(!app.nodes().some(n => n.label === 'Append result block'))
  assert.ok(app.nodes().some(n => n.content === 'print(3)'))
})
