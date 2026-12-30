import assert from 'node:assert/strict'
import test from 'node:test'
import { run } from './main.mjs'

test('the live guide can be hidden and restored without losing its custom color', async () => {
  const settings = { width: 3, color: ' #ab3467 ', customColor: true }
  let config, change
  const host = {
    getPluginInfo: async () => ({ id: 'bullet-threading', runtime: 'quickjs', grantedCapabilities: ['editor_command'] }),
    getSettings: async () => settings,
    useSettingsSchema: async () => {},
    setBulletThreading: async value => { config = value },
    subscribeEvent: async (key, fn) => { if (key === 'settings') change = () => fn(host, {}) },
  }
  await run(host)
  assert.deepEqual(config, { enabled: true, width: 3, color: '#ab3467' })
  settings.enabled = false
  await change()
  assert.equal(config.enabled, false)
  settings.enabled = true
  await change()
  assert.deepEqual(config, { enabled: true, width: 3, color: '#ab3467' })
  settings.color = ' '
  settings.width = 1000
  await change()
  assert.deepEqual(config, { enabled: true, width: 8 })
  settings.customColor = false
  settings.width = -2
  await change()
  assert.deepEqual(config, { enabled: true, width: 1 })
})
