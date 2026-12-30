import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac, randomBytes } from 'node:crypto'
import { run } from './main.mjs'

test('packed panes isolate keys, cancel hidden reads and never replay uncertain input', async () => {
  const trees = new Map()
  const requests = []
  const cancelled = []
  let dispatch, event
  const host = {
    getHostInfo: async () => ({ preferences: { themeMode: 'light' } }),
    getPluginInfo: async () => ({
      id: 'herdr-logseq', runtime: 'quickjs', grantedCapabilities: ['editor_command', 'network'],
      workspace: { version: 1, granted: true, operations: ['UI.paneFactory.v2', 'UI.paneFactory.v3'] },
    }),
    allocateCallback: async callback => {
      dispatch = args => callback(host, args)
      return { slot: 1 }
    },
    registerSurface: async descriptor => assert.equal(descriptor.key, 'terminals'),
    setUiTree: async (key, tree) => {
      const depth = n => n && typeof n === 'object' ? 1 + Math.max(0, ...Object.values(n).map(depth)) : 0
      assert.ok(depth(tree) <= 15, 'tree fits native bridge depth')
      trees.set(key, tree)
    },
    subscribeEvent: async (name, listener) => {
      if (name === 'theme') return
      assert.equal(name, 'network')
      event = data => listener(host, data)
    },
    networkFetchStream: async request => ({ streamId: requests.push(request) }),
    networkCancelStream: async id => { cancelled.push(id) },
  }
  await run(host)
  const key = ':1'
  const secret = randomBytes(32)
  const sign = text => createHmac('sha256', secret).update(text).digest('hex')
  const nodes = item => [item, ...(item.child ? [item.child] : item.children ?? []).flatMap(nodes)]
  const find = label => nodes(trees.get(key)).find(n => n.label === label || n.type === label)
  const press = label => dispatch({ key, action: find(label).onPress.slot })
  const type = value => dispatch({ key, action: find('text-input').onChange.slot, args: { value } })
  const current = () => JSON.parse(requests.at(-1).body).request
  async function respond(result, bad = false) {
    const { headers, body } = requests.at(-1)
    assert.equal(headers['x-herdr-signature'], sign(body))
    assert.ok(!body.includes(secret.toString('hex')))
    const streamId = requests.length
    const payload = JSON.stringify({ result })
    const proof = bad ? 'invalid' : sign(sign(body) + payload)
    const raw = JSON.stringify({ payload, proof })
    await event({ streamId, type: 'response', status: 200 })
    for (const chunk of [raw.slice(0, 20), raw.slice(20)]) await event({ streamId, type: 'chunk', chunk })
    await event({ streamId, type: 'done' })
  }

  await dispatch({ key, opened: true })
  await dispatch({ key: ':2', opened: true })
  await type('bad key')
  await press('Connect')
  assert.equal(requests.length, 0)
  await type(secret.toString('hex'))
  await press('Connect')
  const target = { address: 't1', created: 123 }
  const row = { ...target, writable: true, name: 'Shell', status: 'live', parent: null }
  const screen = { text: 'Hello 中🧑‍💻', complete: true, writable: true, status: 'live' }
  const other = { ...row, address: 't2', created: 456, name: 'Build' }
  const sync = (selected = row, output = screen) => respond({
    rows: [row, other], total: 2, offset: 0, canLaunch: true, selected, screen: output,
  })
  const select = id => dispatch({ key, action: find('tab-list').onSelect.slot, args: { id } })
  await sync()
  assert.ok(!JSON.stringify(trees.get(':2')).includes('Shell'))
  assert.match(JSON.stringify(trees.get(key)), /Hello 中🧑‍💻/)
  const long = 'First output line\n' + 'long terminal line\n'.repeat(100) + 'Last output line'
  await sync(row, { ...screen, text: long })
  assert.equal(find('scroll').anchor, 'end')
  assert.match(JSON.stringify(trees.get(key)), /First output line/)
  assert.match(JSON.stringify(trees.get(key)), /Last output line/)
  const hidden = requests.length
  await dispatch({ key, opened: true, visible: false })
  assert.equal(cancelled.at(-1), hidden)
  await event({ streamId: hidden, type: 'error' })
  await dispatch({ key, opened: true, visible: true })
  await sync()
  await type('中文 🌍')
  const fields = () => nodes(trees.get(key)).map(n => [n.type, n.onChange?.slot])
  const beforeClip = fields()
  await sync(row, { ...screen, complete: false })
  assert.deepEqual(fields(), beforeClip)
  await select('t2/456')
  await sync(other)
  assert.equal(find('text-input').value, '')
  await type('a second draft')
  await select('t1/123')
  await sync()
  assert.equal(find('text-input').value, '中文 🌍')
  await press('Session options')
  await press('Terminal history')
  await respond({ ...screen, text: 'first\nsecond' })
  await dispatch({ key, action: find('search-field').onChange.slot, args: { value: 'SECOND' } })
  assert.match(JSON.stringify(trees.get(key)), /second/)
  assert.doesNotMatch(JSON.stringify(trees.get(key)), /first/)
  await dispatch({ key, action: find('search-field').onChange.slot, args: { value: 'missing' } })
  assert.match(JSON.stringify(trees.get(key)), /No matching lines/)
  await press('Clear filter')
  assert.match(JSON.stringify(trees.get(key)), /first/)
  await press('Back to chat')
  await sync()
  assert.equal(find('text-input').value, '中文 🌍')
  await dispatch({ key, action: find('text-input').onSubmit.slot })
  assert.deepEqual(current(), { op: 'send', ...target, text: '中文 🌍' })
  await respond({ ok: true })
  await sync(row, { text: screen.text + '\n中文 🌍\nReply', complete: true })
  assert.equal(find('text-input').value, '')
  assert.equal(JSON.stringify(trees.get(key)).split('中文 🌍').length, 2)
  assert.match(JSON.stringify(trees.get(key)), /Reply/)
  await type('next')
  await press('Send')
  assert.equal(current().text, 'next')
  await press('Send')
  await event({ streamId: requests.length, type: 'error' })
  assert.match(JSON.stringify(trees.get(key)), /Delivery unknown/)
  await press('Reconnect')
  assert.equal(current().op, 'sync')
  await sync({ ...row, writable: false })
  assert.equal(find('Send'), undefined)
  assert.equal(find('text-input'), undefined)
  assert.equal(requests.filter(r => JSON.parse(r.body).request.op === 'send').length, 2)
  await press('New session')
  await press('Start')
  await dispatch({ key, opened: true, visible: false })
  await respond({ address: 't3', created: 789 })
  await dispatch({ key, opened: true, visible: true })
  assert.deepEqual(current(), { op: 'sync', offset: 0, address: 't3', created: 789 })
  await respond(screen, true)
  assert.ok(find('Connect'))
  assert.doesNotMatch(JSON.stringify(trees.get(key)), /Hello|中文|Shell/)
  await dispatch({ key, opened: false })
})
