import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('browse beyond 200 tags, filter and recover after a failed usage lookup', async () => {
  const rows = Array.from({ length: 205 }, (_, i) => ['topic' + String(i).padStart(3, '0'), 'id' + i])
  let fail = true
  const app = await openPlugin(import.meta.url, {
    datascriptQuery: async query => {
      if (query.includes('?t ?euuid')) return rows
      if (query.includes('?etitle ?euuid')) {
        if (fail) throw new Error('Unavailable')
        return [['Annual report', '01']]
      }
      return []
    },
  })
  const has = label => app.nodes().some(node => node.label === label)
  assert.ok(has('#topic000'))
  for (let i = 0; i < 10 && !has('#topic204'); i++) await app.press('Next tags')
  assert.ok(has('#topic204'))
  await app.press('Previous tags')
  assert.ok(!has('#topic204'))
  await app.fire(app.nodes().find(node => node.onChange).onChange, { value: '  #TOPIC002 ' })
  assert.ok(has('#topic002'))
  assert.ok(!has('#topic000'))
  await app.press('#topic002')
  assert.ok(has('Retry'))
  fail = false
  await app.press('Retry')
  assert.ok(has('Annual report'))
  await app.emit('graph', {})
  assert.ok(has('Annual report'))
})
