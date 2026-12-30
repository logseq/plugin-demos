import { test } from 'node:test'
import assert from 'node:assert/strict'
import { openPlugin } from '../shared/test-host.mjs'

test('selection stays local until submit, partial answers are flagged and retries preserve edits', async () => {
  let stream, reads = 0
  let selected = [{ title: 'Chosen note' }]
  const requests = []
  const app = await openPlugin(import.meta.url, {
    getSelectedBlocks: async () => {
      if (!selected) throw Error('Selection unavailable')
      return selected
    },
    getCurrentPage: async () => ({ title: 'Secret page' }),
    getCurrentPageBlocksTree: async () => { reads++; return [{ title: 'Secret' }] },
    subscribeEvent: async (_, fn) => { stream = data => fn(app.host, { streamId: requests.length, ...data }) },
    networkFetchStream: async request => ({ streamId: requests.push(request) }),
  })
  const find = key => app.nodes().find(n => n.type === key || n.label === key)
  const press = app.press
  const type = value => app.fire(find('text-input').onChange, { value })
  const view = () => JSON.stringify(app.tree())
  assert.equal(find('scroll').anchor, 'end')
  assert.equal(find('text-input').multiline, true)
  assert.equal(requests.length, 0)
  selected = []
  await type('My question')
  await press('Send')
  assert.match(view(), /API key/)
  assert.equal(find('text-input').value, 'My question')
  app.settings.apiKey = 'secret-key'
  await press('Send')
  const body = requests[0].body
  assert.match(body, /Chosen note/)
  assert.doesNotMatch(body, /Secret/)
  assert.equal(body.split('My question').length, 2)
  const inputSlot = find('text-input').onChange.slot
  await type('Next draft')
  await stream({ type: 'response', status: 200 })
  await stream({ type: 'chunk', chunk: 'data: {"choices":[{"delta":{"content":"Partial"}}]}\n' })
  await stream({ type: 'done', truncated: true })
  assert.match(view(), /Partial/)
  assert.match(view(), /truncated/i)
  assert.equal(find('text-input').onChange.slot, inputSlot)
  assert.equal(find('text-input').value, 'Next draft')
  await press('Clear chat')
  assert.doesNotMatch(view(), /Partial/)
  assert.equal(find('text-input').value, 'Next draft')
  selected = null
  await press('Refresh context')
  await press('Send')
  assert.equal(reads, 0)
  assert.equal(requests.length, 1)
  assert.match(view(), /unavailable/i)
  selected = []
  await press('Refresh context')
  await press('Send')
  assert.match(requests[1].body, /Secret/)
  assert.doesNotMatch(requests[1].body, /My question/)
  await stream({ type: 'response', status: 200 })
  await stream({ type: 'chunk', chunk: 'data: {"choices":[{"delta":{"content":"Good"}}]}\n' })
  await stream({ type: 'chunk', chunk: 'data: [DONE]' })
  await stream({ type: 'done' })
  assert.match(view(), /Good/)
  assert.equal(find('text-input').value, '')
})
