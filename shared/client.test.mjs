import { test } from 'node:test'
import assert from 'node:assert/strict'
import { run } from '../pi-roam-logseq/main.mjs'

test('packed Pi pane keeps drafts separate and drops stale or hidden transcript events', async () => {
  const key = ':1'
  const trees = new Map()
  let dispatch, event
  const sent = [],
    closed = []
  const host = {
    getHostInfo: async () => ({ preferences: { themeMode: 'dark' } }),
    getPluginInfo: async () => ({
      id: 'pi-roam-logseq',
      runtime: 'quickjs',
      grantedCapabilities: ['editor_command', 'local_services'],
      workspace: { version: 1, granted: true, operations: ['UI.paneFactory.v2', 'UI.paneFactory.v3'] },
    }),
    allocateCallback: async (callback) => {
      dispatch = (args) => callback(host, args)
      return { slot: 1 }
    },
    registerSurface: async (descriptor) => assert.equal(descriptor.key, 'sessions'),
    setUiTree: async (id, tree) => {
      const depth = (n) => (n && typeof n === 'object' ? 1 + Math.max(0, ...Object.values(n).map(depth)) : 0)
      assert.ok(depth(tree) <= 15)
      assert.ok(Buffer.byteLength(JSON.stringify(tree)) < 64000)
      trees.set(id, tree)
    },
    subscribeEvent: async (name, listener) => {
      if (name === 'theme') return
      assert.equal(name, 'channel')
      event = (data) => listener(host, { channelId: 1, ...data })
    },
    processSpawn: async (name, argv) => {
      assert.equal(name, 'pi-roam-client')
      assert.deepEqual(argv, [])
      return { channelId: 1 }
    },
    channelWrite: async (id, binary, text) => {
      assert.equal(binary, false)
      sent.push(JSON.parse(text))
    },
    channelClose: async (id) => {
      closed.push(id)
    },
  }
  await run(host)
  const nodes = (item) => [item, ...(item.child ? [item.child] : (item.children ?? [])).flatMap(nodes)]
  const find = (label) => nodes(trees.get(key)).find((n) => n.label === label || n.type === label)
  const press = (label) => dispatch({ key, action: find(label).onPress.slot })
  const type = (value) => dispatch({ key, action: find('text-input').onChange.slot, args: { value } })
  const select = (id) => press(id === 'a' ? 'Alpha' : 'Beta')
  const output = (message) => event({ type: 'stdout', data: JSON.stringify(message) + '\n' })
  const reply = (value) => output({ type: 'result', id: sent.at(-1).id, value })
  const transcript = (
    session,
    text,
    subscription = sent.findLast((m) => m.op === 'subscribe' && m.session === session).id,
  ) => output({ type: 'transcript', subscription, session, entries: [{ id: 'a', role: 'assistant', text }] })
  const tree = () => JSON.stringify(trees.get(key))
  await dispatch({ key, opened: true })
  await type('http://127.0.0.1:8799/_pi-roam/sign-in/owner/#test-link')
  await press('Connect')
  assert.doesNotMatch(tree(), /test-link/)
  assert.equal(sent[0].type, 'auth')
  await output({ type: 'ready' })
  assert.equal(sent[1].op, 'listSessions')
  await reply([
    { id: 'a', title: 'Alpha' },
    { id: 'b', title: 'Beta' },
  ])
  assert.equal(sent.at(-1).op, 'subscribe')
  await reply()
  await transcript('a', '你好😀')
  assert.match(tree(), /你好😀/)
  const original = sent.at(-1).id
  await press('Options')
  assert.equal(nodes(trees.get(key)).filter((n) => n.label === 'Disconnect').length, 1)
  await press('Options')
  assert.equal(find('text-input').multiline, true)
  const endToken = () => nodes(trees.get(key)).find((n) => n.anchor === 'end').resetToken
  const initial = endToken()
  await transcript('a', 'More output')
  assert.equal(endToken(), initial)
  await press('Latest')
  assert.ok(endToken() > initial)
  await type('draft A')
  await select('b')
  assert.match(tree(), /Draft/)
  const search = value => dispatch({ key, action: find('search-field').onChange.slot, args: { value } })
  await search('  aLpHa  ')
  assert.ok(find('Alpha'))
  assert.equal(find('Beta'), undefined)
  await search('missing')
  assert.ok(find('Clear search'))
  await press('Clear search')
  assert.ok(find('Beta'))
  await transcript('a', 'late reply')
  assert.doesNotMatch(tree(), /late reply|draft A/)
  await select('a')
  await transcript('a', 'old subscription', original)
  assert.doesNotMatch(tree(), /old subscription/)
  assert.equal(find('text-input').value, 'draft A')
  await press('Send')
  const write = sent.at(-1)
  assert.equal(write.text, 'draft A')
  await output({ type: 'error', id: write.id, message: 'uncertain' })
  assert.match(tree(), /Delivery unconfirmed/)
  await dispatch({ key, opened: true, visible: false })
  assert.equal(sent.at(-1).op, 'unsubscribe')
  await dispatch({ key, opened: true, visible: true })
  assert.equal(sent.at(-1).op, 'subscribe')
  assert.equal(sent.filter((m) => m.op === 'send').length, 1)
  await transcript('a', 'abc😀'.repeat(2000))
  await press('Earlier')
  assert.ok(find('Newer'))
  await transcript('a', 'fresh short response')
  assert.match(tree(), /fresh short response/)
  assert.ok(find('Newer'))
  assert.match(tree(), /abc😀/)
  assert.match(tree(), /New output/)
  await press('Jump to latest')
  assert.doesNotMatch(tree(), /New output/)
  assert.equal(find('Newer'), undefined)
  assert.doesNotMatch(tree(), /abc😀/)
  await type('first\nsecond')
  await press('Stop')
  assert.equal(find('text-input').value, 'first\nsecond')
  assert.match(tree(), /fresh short response/)
  await press('Cancel')
  assert.equal(find('text-input').value, 'first\nsecond')
  await dispatch({ key, action: find('text-input').onSubmit.slot })
  assert.equal(sent.at(-1).text, 'first\nsecond')
  await reply()
  assert.equal(find('text-input').value, '')
  await press('Stop')
  await press('Interrupt now')
  assert.equal(sent.at(-1).op, 'interrupt')
  await reply()
  await dispatch({ key, action: 0, args: { width: 302, height: 490, focused: true } })
  await press('Sessions')
  assert.ok(find('Beta'))
  await press('Back')
  assert.ok(find('text-input'))
  await dispatch({ key, opened: false })
  assert.deepEqual(closed, [1])
})
