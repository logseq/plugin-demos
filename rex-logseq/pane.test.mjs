import { test } from 'node:test'
import assert from 'node:assert/strict'
import { run } from './main.mjs'

test('Rex targets the selected terminal, serializes captures and releases hidden channels', async () => {
  const key = ':1'
  let dispatch, event, tree
  const commands = [],
    processes = [],
    closed = []
  const host = {
    getHostInfo: async () => ({ preferences: { themeMode: 'light' } }),
    getPluginInfo: async () => ({
      id: 'rex-logseq',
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
          ? { sessions: [{ session_id: 'session:one', label: 'Test' }] }
          : {
              blocks: [
                { block_id: 'block:hidden', creator_name: 'com.superlogical.terminal', placement: 'hidden' },
                { block_id: 'block:two', creator_name: 'com.superlogical.terminal', placement: 'placed' },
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
  await dispatch({ opened: true, visible: true })
  await settle()
  for (let tick = 0; tick < 9; tick++) await event(-1, 'tick')
  await settle()
  assert.ok(find('Reconnect'))
  assert.ok(closed.includes(4) && closed.includes(5))
  await dispatch({ opened: false })
})
