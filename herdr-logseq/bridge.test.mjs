import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createHmac, randomBytes } from 'node:crypto'
import { test } from 'node:test'
import { createBridge } from './bridge.mjs'

async function setup(t, dispatch) {
  const key = randomBytes(32)
  const server = createBridge(dispatch, key)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => { server.close(); server.closeAllConnections() })
  const url = 'http://127.0.0.1:' + server.address().port + '/v1'
  const sign = text => createHmac('sha256', key).update(text).digest('hex')
  let sequence = 0
  function frame(request, time = Date.now()) {
    const body = JSON.stringify({ time, sequence: ++sequence, request })
    return { body, method: 'POST', headers: { 'x-herdr-signature': sign(body) } }
  }
  async function call(request) {
    const options = frame(request)
    const response = await fetch(url, options)
    assert.equal(response.status, 200)
    const { payload, proof } = await response.json()
    assert.equal(proof, sign(options.headers['x-herdr-signature'] + payload))
    return JSON.parse(payload)
  }
  return { url, frame, call }
}

test('only signed, fresh, bounded local POSTs reach the adapter once', async t => {
  const calls = []
  const { frame, url, call } = await setup(t, async r => { calls.push(r); return { text: '你好 🌿' } })
  const query = { op: 'list', offset: 0 }
  const signed = frame(query)
  const status = async options => (await fetch(url, options)).status
  assert.equal(await status({}), 403)
  assert.equal(await status({ ...signed, headers: {} }), 403)
  assert.equal(await status({ ...signed, headers: { ...signed.headers, origin: 'https://example.org' } }), 403)
  assert.equal(await status({ ...signed, body: signed.body + ' ' }), 403)
  assert.equal(await status(frame(query, Date.now() - 60000)), 400)
  assert.equal(await status(frame({ op: 'send', text: '中'.repeat(3000) })), 413)
  assert.equal(await status(signed), 200)
  assert.equal(await status(signed), 409)
  assert.deepEqual(await call(query), { result: { text: '你好 🌿' } })
  assert.deepEqual(calls, [query, query])
})

test('serialize input per target and keep adapter diagnostics private', async t => {
  let release, entered
  const gate = new Promise(resolve => { release = resolve })
  const started = new Promise(resolve => { entered = resolve })
  const { call } = await setup(t, async request => {
    if (request.op === 'read') throw Error('private terminal content')
    entered()
    await gate
    return { ok: true }
  })
  const first = call({ op: 'send', address: 't1' })
  await started
  assert.deepEqual(await call({ op: 'interrupt', address: 't1' }), { error: 'busy' })
  assert.deepEqual(await call({ op: 'read', address: 't1' }), { error: 'unavailable' })
  release()
  assert.deepEqual(await first, { result: { ok: true } })
})
