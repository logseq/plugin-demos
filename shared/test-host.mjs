import { after } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

// Match Plugin_protocol.validate_value on the complete setUiTree request.
// A rejected tree closes the plugin in QuickJS, even if the view looks valid.
function checkTreeBudget(key, tree) {
  let bytes = 0, nodes = 0
  function visit(value, depth) {
    assert.ok(depth <= 16, 'UI message exceeds native depth')
    nodes++
    bytes += 16
    if (typeof value === 'string') {
      const size = Buffer.byteLength(value)
      assert.ok(size <= 32768, 'UI string exceeds native limit')
      bytes += size
    } else if (Array.isArray(value)) {
      for (const child of value) visit(child, depth + 1)
    } else if (value && typeof value === 'object') {
      for (const [name, child] of Object.entries(value)) {
        bytes += Buffer.byteLength(name)
        visit(child, depth + 1)
      }
    }
  }
  visit([key, tree], 0)
  assert.ok(nodes <= 4096 && bytes <= 65536, `UI message exceeds native limit (${nodes} nodes, ${bytes} bytes)`)
}

// Exercise the shipped entry point and SDK serialization with in-memory graph reads.
// Tests supply host operations for any side effects they expect.
export async function openPlugin(testUrl, overrides = {}) {
  const manifest = JSON.parse(await readFile(new URL('./manifest.json', testUrl)))
  const entry = new URL(manifest.main, testUrl)
  // The SDK owns globalThis.logseq. Run each bundle in its own node:test file.
  const { run } = await import(entry)
  const grantedCapabilities = manifest.capabilities.map(name => name.replaceAll('-', '_'))
  const surfaces = new Map(), trees = new Map(), visible = new Map(), commands = new Map()
  const callbacks = new Map(), events = new Map()
  let nextSlot = 0
  // Report at teardown even if a plugin catches rendering errors.
  let budgetError
  after(() => { if (budgetError) throw budgetError })
  const settings = {}
  const register = async ({ key }, handler) => { commands.set(key, handler) }
  const host = {
    getPluginInfo: async () => ({
      id: manifest.id, runtime: 'quickjs', grantedCapabilities,
      workspace: { version: 1, granted: grantedCapabilities.includes('editor_command'),
        operations: ['UI.pane', 'UI.surfaceActions'] },
    }),
    allocateCallback: async handler => {
      callbacks.set(++nextSlot, handler)
      return { slot: nextSlot }
    },
    releaseCallbacks: async slots => slots.forEach(slot => callbacks.delete(slot)),
    registerSurface: async descriptor => { surfaces.set(descriptor.key, descriptor) },
    setUiTree: async (key, tree) => {
      try { checkTreeBudget(key, tree) } catch (error) { budgetError ??= error }
      trees.set(key, tree)
    },
    setSurfaceVisible: async (key, value) => { visible.set(key, value) },
    subscribeEvent: async (name, handler) => { events.set(name, handler) },
    registerChrome: register,
    registerEditorCommand: register,
    useSettingsSchema: async schema => {
      for (const item of schema) if ('default' in item) settings[item.key] = item.default
    },
    getSettings: async () => ({ ...settings }),
    updateSetting: async (key, value) => { settings[key] = value },
    getHostInfo: async () => ({ preferences: { themeMode: 'light' }, viewport: { width: 1200, height: 800 } }),
    getCurrentPage: async () => null,
    getCurrentBlock: async () => null,
    getCurrentPageBlocksTree: async () => [],
    getSelectedBlocks: async () => [],
    getAllPages: async () => [],
    datascriptQuery: async () => [],
    querySimple: async () => [],
    ...overrides,
  }
  await run(host)
  function nodes(key = 'main') {
    const result = []
    function visit(value) {
      if (!value || typeof value !== 'object') return
      if (value.type) result.push(value)
      Object.values(value).forEach(visit)
    }
    visit(trees.get(key))
    return result
  }
  function fire(event, args = null, key = 'main') {
    const slot = surfaces.get(key)?.actionSlot
    return slot ? callbacks.get(slot)(host, { key, action: event.slot, args })
      : callbacks.get(event.slot)(host, args)
  }
  return {
    host, settings, visible, surfaces, commands, nodes, fire,
    tree: (key = 'main') => trees.get(key),
    emit: (name, payload) => events.get(name)(host, payload),
    command: (key, payload) => commands.get(key)(host, payload),
    press(label, key = 'main') {
      const button = nodes(key).find(node => node.label === label && node.onPress)
      assert.ok(button, 'Missing button ' + label + ' in ' + key)
      return fire(button.onPress, null, key)
    },
  }
}
