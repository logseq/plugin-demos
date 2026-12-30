import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('preview the first ten ordered entries from a 700-block journal', async () => {
  const now = new Date()
  const day = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + 15
  const rows = Array.from({ length: 700 }, (_, i) => [String(i).padStart(4, '0'), i + 1, 'Block ' + i])
  const app = await openPlugin(import.meta.url, {
    datascriptQuery: async query => {
      if (query.includes('?uuid ?day')) return [['journal', day]]
      if (query.includes(':block/order')) {
        const count = Number(query.match(/\(min (\d+) /)?.[1])
        if (!count || count > 10) throw Error('Resource_limit')
        return [[rows.slice(0, count)]]
      }
      return []
    },
  })
  await app.command('calendar-agenda-open')
  await app.press('15')
  const shown = app.nodes().filter(node => node.content?.startsWith('Block ')).map(node => node.content)
  assert.deepEqual(shown, rows.slice(0, 10).map(row => row[2]))
})
