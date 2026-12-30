import assert from 'node:assert/strict'
import { run } from './main.mjs'

export async function open(supported) {
  let pane, tree, project
  const callbacks = []
  const host = {
    getPluginInfo: async () => ({
      id: 'waterfall', runtime: 'quickjs', grantedCapabilities: ['editor_command'],
      workspace: { version: 1, granted: true, operations: [
        'UI.pane', 'UI.surfaceActions', ...(supported ? ['UI.registerLayout'] : []),
      ] },
    }),
    allocateCallback: async fn => ({ slot: callbacks.push(event => fn(host, event)) }),
    registerWorkspaceProvider: async (kind, key, fn) => {
      assert.ok(supported)
      assert.equal(kind, 'ui.layout')
      assert.equal(key, 'shortest')
      project = fn
    },
    registerSurface: async descriptor => { pane = descriptor },
    setUiTree: async (key, value) => {
      assert.equal(key, 'notes')
      tree = value
    },
  }
  await run(host)
  assert.equal(pane.title, 'Waterfall')
  assert.equal(typeof project === 'function', supported && 'registerLayout' in globalThis.logseq.UI)
  return {
    project,
    cards: () => tree.child.children[2],
    search(value) {
      const field = tree.child.children[0].children[1]
      return callbacks[pane.actionSlot - 1]({ key: pane.key, action: field.onChange.slot, args: { value } })
    },
    clear() {
      const button = tree.child.children[2].children.find(item => item.label === 'Clear search')
      return callbacks[pane.actionSlot - 1]({ key: pane.key, action: button.onPress.slot, args: null })
    },
    press(label) {
      const button = tree.child.children[1].children.find(item => item.label === label)
      return callbacks[pane.actionSlot - 1]({ key: pane.key, action: button.onPress.slot, args: null })
    },
  }
}
