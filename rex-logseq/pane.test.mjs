import { test } from 'node:test'
import assert from 'node:assert/strict'
const id = process.env.SESSION_BUNDLE || 'rex-logseq'
const { run } = await import(id === 'rex-logseq' ? './main.mjs' : '../logseq-agents/main.mjs')

test(id + ' targets the selected terminal and releases hidden channels', async () => {
  const key = ':1'
  let dispatch, event, tree
  const commands = [],
    processes = [],
    closed = []
  const host = {
    getHostInfo: async () => ({ preferences: { themeMode: 'light' } }),
    getPluginInfo: async () => ({
      id,
      runtime: 'quickjs',
      grantedCapabilities: ['editor_command', 'local_services'],
      workspace: { version: 1, granted: true, operations: ['UI.paneFactory.v2', 'UI.paneFactory.v3'] },
    }),
    allocateCallback: async (callback) => {
      dispatch = (args) => callback(host, { key, ...args })
      return { slot: 1 }
    },
    registerSurface: async (descriptor) => assert.equal(descriptor.key, 'sessions'),
    setUiTree: async (_, value) => {
      tree = value
    },
    subscribeEvent: async (name, listener) => {
      if (name === 'channel')
        event = (channelId, type, data, code) => listener(host, { channelId, type, data, code })
    },
    processExec: async (name, args) => {
      assert.equal(name, 'rex')
      commands.push(args)
      const result =
        args[0] === 'ls'
          ? { sessions: [{ session_id: 'session:one', label: 'Workspace · Logseq · Integration' }] }
          : {
              blocks: [
                {
                  block_id: 'block:hidden',
                  creator_name: 'com.superlogical.terminal',
                  placement: 'hidden',
                },
                ...['two', 'three'].map((name) => ({
                  block_id: 'block:' + name,
                  creator_name: 'com.superlogical.terminal',
                  placement: 'placed',
                  label: 'shell',
                })),
              ],
            }
      return { code: 0, stdout: JSON.stringify(result), stderr: '' }
    },
    processSpawn: async (name, args) => {
      assert.equal(name, args[0] === 'capture' ? 'rex-capture' : 'rex')
      return { channelId: processes.push(args) }
    },
    channelTimer: async (ms) => {
      assert.equal(ms, 1500)
      return { channelId: -1 }
    },
    channelClose: async (id) => {
      closed.push(id)
    },
  }
  await run(host)
  const nodes = (item) => [item, ...(item.child ? [item.child] : (item.children ?? [])).flatMap(nodes)]
  const find = (label) => nodes(tree).find((n) => n.label === label || n.type === label)
  const press = (label) => dispatch({ action: find(label).onPress.slot })
  const settle = () => new Promise((resolve) => setImmediate(resolve))
  await dispatch({ opened: true })
  await press('Connect')
  await settle()
  assert.deepEqual(commands, [
    ['ls', '--json'],
    ['block', 'ls', '-s', 'session:one', '--json'],
  ])
  assert.deepEqual(processes, [
    ['capture', '-b', 'block:two', '--trim', '--unwrap'],
    ['events', '-s', 'session:one', '--json'],
  ])
  await event(-1, 'tick')
  assert.equal(processes.length, 2)
  await event(1, 'stdout', 'Hello 😀')
  await event(1, 'exit', '', 0)
  assert.match(JSON.stringify(tree), /Hello 😀/)
  await event(-1, 'tick')
  assert.equal(processes.length, 3)
  await dispatch({ action: find('text-input').onChange.slot, args: { value: '-print 你好' } })
  await press('Send')
  await settle()
  assert.deepEqual(commands.slice(2), [
    ['send', '-b', 'block:two', '--', '-print 你好'],
    ['send-key', '-b', 'block:two', 'enter'],
  ])
  assert.ok(find('Integration #two'))
  assert.ok(find('Integration #three'))
  assert.equal(find('shell #three'), undefined)
  await dispatch({ action: find('text-input').onChange.slot, args: { value: 'one\ntwo' } })
  await press('Send')
  assert.ok(find('Run lines'))
  assert.match(JSON.stringify(tree), /Run 2 lines in Integration #two/)
  const staleConfirm = find('Run lines').onPress.slot
  await dispatch({ action: find('text-input').onChange.slot, args: { value: 'edited' } })
  await dispatch({ action: staleConfirm })
  assert.equal(commands.length, 4)
  await dispatch({ action: find('text-input').onChange.slot, args: { value: 'one\ntwo' } })
  await press('Send')
  assert.equal(commands.length, 4)
  await press('Cancel')
  await press('Stop')
  assert.match(JSON.stringify(tree), /Ctrl\+C to Integration #two/)
  assert.equal(find('text-input').value, 'one\ntwo')
  await press('Cancel')
  await press('Send')
  await press('Run lines')
  await settle()
  assert.deepEqual(commands.slice(4), [
    ['send', '-b', 'block:two', '--', 'one'],
    ['send-key', '-b', 'block:two', 'enter'],
    ['send', '-b', 'block:two', '--', 'two'],
    ['send-key', '-b', 'block:two', 'enter'],
  ])
  await press('Stop')
  await press('Interrupt now')
  await settle()
  assert.deepEqual(commands.at(-1), ['send-key', '-b', 'block:two', 'ctrl+c'])
  await dispatch({ opened: true, visible: false })
  await settle()
  assert.deepEqual(closed.sort(), [-1, 2, 3])
  await event(3, 'stdout', 'late')
  await event(3, 'exit', '', 0)
  assert.doesNotMatch(JSON.stringify(tree), /late/)
  if (id === 'logseq-agents') {
    await dispatch({ opened: true, visible: true })
    await settle()
    await dispatch({ action: find('text-input').onChange.slot, args: { value: 'draft for terminal' } })
    await press('Pi Roam')
    assert.equal(find('text-input').value, '')
    assert.ok(find('Connect'))
    assert.match(JSON.stringify(tree), /Rex draft in this pane/)
    await press('Rex')
    await settle()
    assert.equal(find('text-input').value, 'draft for terminal')
    assert.equal(commands.filter((c) => c[0] === 'ls').length, 1)
    await press('Hide sessions')
    assert.ok(find('Sessions'))
    assert.equal(find('text-input').value, 'draft for terminal')
    await dispatch({ opened: false })
    return
  }
  await dispatch({ opened: true, visible: true })
  await settle()
  for (let tick = 0; tick < 9; tick++) await event(-1, 'tick')
  await settle()
  assert.ok(find('Reconnect'))
  assert.ok(closed.includes(4) && closed.includes(5))
  await dispatch({ opened: false })
})
