import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import { createCore } from './core.mjs'

test('real hc reads, sends Unicode, launches a fixed program and interrupts it', {
  skip: process.env.HERDR_LIVE_TEST !== '1', timeout: 30000,
}, async t => {
  // node --test isolates this file in its own process. Never inherit a session.
  const dir = mkdtempSync('/tmp/hc-')
  const env = { PATH: process.env.PATH, USER: process.env.USER, HOME: dir,
    HC_SESSION: 'test' + randomUUID().slice(0, 8) }
  for (const name of ['RUNTIME_DIR', 'DATA_HOME', 'STATE_HOME', 'CONFIG_HOME', 'CACHE_HOME']) {
    env['XDG_' + name] = join(dir, name)
    mkdirSync(join(dir, name), { mode: 0o700 })
  }
  process.env = env
  const hc = (...args) => execFileSync('hc', ['--json', ...args], { cwd: dir, encoding: 'utf8', timeout: 6000 })
  const status = JSON.parse(hc('server', 'status'))
  assert.equal(status.live, 0)
  assert.equal(status.finished, 0)
  t.after(() => {
    const current = JSON.parse(hc('server', 'status'))
    assert.equal(current.core.id, status.core.id)
    hc('server', 'stop')
    rmSync(dir, { recursive: true, force: true })
  })
  const run = await createCore({ launch: ['/bin/cat'] })
  const target = await run({ op: 'launch' })
  const rows = await run({ op: 'list', offset: 0 })
  assert.equal(rows.rows.length, 1)
  assert.equal(rows.rows[0].address, target.address)
  assert.equal(rows.rows[0].writable, true)
  const read = await createCore()
  const text = 'Herdr · 你好 🌱'
  await assert.rejects(read({ op: 'send', ...target, text }), /readonly/)
  await assert.rejects(run({ op: 'send', ...target, created: target.created + 1, text }), /stale|readonly/)
  const selected = await createCore({ writable: [target.address] })
  assert.deepEqual(await selected({ op: 'send', ...target, text }), { ok: true })
  let output
  for (let i = 0; i < 20; i++) {
    output = await read({ op: 'read', ...target, lines: 0 })
    if (output.text.includes(text)) break
    await delay(100)
  }
  assert.ok(output.text.includes(text))
  assert.equal(output.writable, false)
  await selected({ op: 'interrupt', ...target })
  await assert.rejects(run({ op: 'read', ...target, lines: 0 }), /stale/)
})
