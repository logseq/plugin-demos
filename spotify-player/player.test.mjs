import test from 'node:test'
import assert from 'node:assert/strict'
import { openPlugin } from '../shared/test-host.mjs'

test('show setup and search feedback, clear stale results and keep confirmed volume on failure', async () => {
  let requests = 0
  const app = await openPlugin(import.meta.url, {
    networkFetch: async ({ url }) => {
      requests++
      const reply = (body, status = 200) => ({ status, headers: {}, body: JSON.stringify(body) })
      if (url.includes('/volume')) return reply({}, 403)
      if (url.includes('/search')) return reply({ tracks: { items: url.includes('q=test') ? [
        { name: 'Test result', uri: 'spotify:track:test' },
      ] : [] } })
      return reply({ device: { name: 'Desk', volume_percent: 30 }, item: { name: 'Test track' } })
    },
  })
  const text = () => app.nodes().map(n => n.content).join(' ')
  await app.command('spotify-player-open')
  assert.equal(requests, 0)
  assert.match(text(), /plugin settings/)
  app.settings.accessToken = 'fixture'
  await app.press('Refresh')
  assert.match(text(), /Test track/)
  const input = () => app.nodes().find(n => n.type === 'text-input')
  await app.fire(input().onChange, { value: 'test' })
  await app.fire(input().onSubmit)
  assert.match(text(), /Test result/)
  await app.fire(input().onChange, { value: 'different' })
  assert.doesNotMatch(text(), /Test result/)
  await app.press('Search')
  assert.match(text(), /No matching tracks/)
  await app.fire(app.nodes().find(n => n.label === 'Volume').onChange, { value: 0.85 })
  assert.match(text(), /rejected/)
  assert.match(text(), /30%/)
})
