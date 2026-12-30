import { withCore } from './rpc.mjs'

const fail = code => { throw new Error(code) }
const PAGE_SIZE = 8
const addressPattern = /^(?:[a-z0-9][a-z0-9_.-]{0,31}\/)?t[1-9][0-9bcdfghjkmnpqrstvwxyz]*$/
const isAddress = value => typeof value === 'string' && value.length <= 96 && addressPattern.test(value)
const controls = /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/gu
const label = text => Array.from(text.replace(controls, '')).slice(0, 48).join('')

function tail(text) {
  const bytes = Buffer.from(text.replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/gu, ''))
  let offset = Math.max(0, bytes.length - 6000)
  while ((bytes[offset] & 0xc0) === 0x80) offset++
  return { text: bytes.toString('utf8', offset), clipped: offset > 0 }
}

export async function createCore({ writable = [], launch = null, rpc } = {}) {
  if (launch !== null && (!Array.isArray(launch) || !launch.length || !launch[0] ||
      launch.some(arg => typeof arg !== 'string' || arg.includes('\0')))) fail('invalid')
  const session = rpc ? run => run(rpc) : withCore
  const grants = new Map()
  const program = launch && [...launch]
  const allowed = t => grants.has(t.address) && grants.get(t.address) === t.created_ms
  const status = t => label(t.status?.state || 'live')
  async function call(rpc, method, params, write = false) {
    try {
      return await rpc('terminal.' + method, params)
    } catch (error) {
      if (error.message === 'stale') fail('stale')
      fail(write ? 'unconfirmed' : 'unavailable')
    }
  }
  function identity(t) {
    if (!isAddress(t.address) || !Number.isSafeInteger(t.created_ms) || t.state !== 'live') fail('stale')
    return { address: t.address, created: t.created_ms }
  }
  async function get(rpc, address) {
    if (!isAddress(address)) fail('invalid')
    const t = await call(rpc, 'get', { terminal: address })
    if (identity(t).address !== address) fail('stale')
    return t
  }
  for (const address of writable) {
    const t = await session(client => get(client, address))
    grants.set(address, t.created_ms)
  }

  async function read(client, address, lines) {
    const result = await call(client, 'read', { terminal: address, lines })
    if (typeof result.text !== 'string' || typeof result.complete !== 'boolean') fail('unavailable')
    const output = tail(result.text)
    return { text: output.text, complete: result.complete && !output.clipped }
  }

  return request => session(async rpc => {
    if (!request || typeof request !== 'object') fail('invalid')
    const { op, address, created, offset, text, lines } = request
    if (op === 'list' || op === 'sync') {
      if (!Number.isSafeInteger(offset) || offset < 0 || offset % PAGE_SIZE) fail('invalid')
      const { terminals } = await call(rpc, 'list', {})
      if (!Array.isArray(terminals)) fail('unavailable')
      const live = terminals.filter(t => t.state === 'live' && isAddress(t.address))
      live.sort((a, b) => a.created_ms - b.created_ms || a.address.localeCompare(b.address))
      const index = live.findIndex(t => t.address === address && t.created_ms === created)
      const start = index >= 0 ? index - index % PAGE_SIZE : offset < live.length ? offset : 0
      const rows = live.slice(start, start + PAGE_SIZE).map(t => ({
        ...identity(t), name: label(t.name || t.status?.app || t.argv[0]?.split(/[\\/]/).pop() || t.address),
        parent: t.parent ? label(t.parent) : null, status: status(t), writable: allowed(t),
      }))
      const page = { offset: start, rows, total: live.length, canLaunch: program !== null }
      if (op === 'list') return page
      const selected = address === undefined ? rows[0] : rows.find(row => row.address === address && row.created === created)
      if (!selected) return { ...page, selected: null, screen: null }
      return { ...page, selected, screen: await read(rpc, selected.address, 0) }
    }
    if (op === 'launch') {
      if (!program) fail('readonly')
      const t = await call(rpc, 'run', { argv: program, no_parent: true }, true)
      if (!t || !isAddress(t.address) || !Number.isSafeInteger(t.created_ms) || t.state !== 'live') fail('unconfirmed')
      const target = identity(t)
      grants.set(target.address, target.created)
      return target
    }
    if (!['read', 'send', 'interrupt'].includes(op) || !Number.isSafeInteger(created)) fail('invalid')
    const t = await get(rpc, address)
    if (t.created_ms !== created) fail('stale')
    if (op === 'read') {
      if (lines !== 0 && lines !== 100) fail('invalid')
      return { ...await read(rpc, address, lines), writable: allowed(t), status: status(t) }
    }
    if (!allowed(t)) fail('readonly')
    if (op === 'send') {
      if (typeof text !== 'string' || !text.trim() || !text.isWellFormed() ||
          text.replace(controls, '') !== text || Buffer.byteLength(text) > 2048) fail('invalid')
      const receipt = await call(rpc, 'send', { terminal: address, text }, true)
      if (!Number.isSafeInteger(receipt?.turn)) fail('unconfirmed')
      return { ok: true }
    }
    const { outcome } = await call(rpc, 'interrupt', { terminal: address, timeout: 2 }, true)
    if (!['stopped', 'exited', 'still_working', 'unknown'].includes(outcome)) fail('unconfirmed')
    return { outcome }
  })
}
