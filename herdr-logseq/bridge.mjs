import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { createServer } from 'node:http'
import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'
import { createCore } from './core.mjs'

const port = 17372
const host = '127.0.0.1'
const allowedErrors = new Set(['invalid', 'readonly', 'stale', 'unavailable', 'unconfirmed'])

export function createBridge(dispatch, key) {
  const sign = text => createHmac('sha256', key).update(text).digest('hex')
  const seen = new Map()
  const pending = new Set()
  const server = createServer({ requestTimeout: 8000, headersTimeout: 5000 }, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Content-Type', 'application/json')
    const reject = code => res.writeHead(code).end()
    if (req.method !== 'POST' || req.url !== '/v1' || req.headers.origin !== undefined ||
        req.headers.host !== host + ':' + server.address()?.port) return reject(403)
    const signature = req.headers['x-herdr-signature']
    if (typeof signature !== 'string' || !/^[a-f0-9]{64}$/.test(signature)) return reject(403)

    let body = ''
    try {
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (Buffer.byteLength(body) > 8192) return reject(413)
      }
    } catch { return reject(400) }
    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(sign(body)))) return reject(403)
    let envelope
    try { envelope = JSON.parse(body) } catch { return reject(400) }
    const now = Date.now()
    const { time, request, follow } = envelope ?? {}
    if (!Number.isSafeInteger(time) || Math.abs(time - now) > 30000 ||
        !request || typeof request.op !== 'string') return reject(400)
    for (const [id, expires] of seen) if (expires < now) seen.delete(id)
    if (seen.has(signature)) return reject(409)
    if (seen.size >= 2048) return reject(429)
    seen.set(signature, time + 30000)

    const reply = data => {
      const payload = JSON.stringify(data)
      res.end(JSON.stringify({ payload, proof: sign(signature + payload) }))
    }
    const reading = ['sync', 'list', 'read'].includes(request.op)
    const target = request.op === 'launch' ? 'launch' : request.address
    if (!reading && pending.has(target)) return reply({ error: 'busy' })
    if (!reading) pending.add(target)
    try {
      // Pace background refreshes here. QuickJS has no timers.
      if (follow && reading) await delay(1500)
      if (res.destroyed) return
      const result = await dispatch(request)
      reply({ result })
    } catch (err) {
      reply({ error: allowedErrors.has(err?.message) ? err.message : 'unavailable' })
    } finally {
      if (!reading) pending.delete(target)
    }
  })
  server.maxConnections = 32
  server.setTimeout(12000, socket => socket.destroy())
  return server
}

async function main(args) {
  const writable = []
  let launch = null
  while (args.length) {
    const arg = args.shift()
    if (arg === '--write' && args.length && !args[0].startsWith('-')) writable.push(args.shift())
    else if (arg === '--launch' && args.length) { launch = args; break }
    else throw Error('Usage: node bridge.mjs [--write t1]... [--launch PROGRAM ARG...]')
  }
  const dispatch = await createCore({ writable, launch })
  const key = randomBytes(32)
  const server = createBridge(dispatch, key)
  server.on('error', err => {
    console.error('Cannot listen on ' + host + ':' + port + ' (' + err.code + ').')
    process.exitCode = 1
  })
  server.listen(port, host, () => {
    console.log('Herdr on ' + host + ':' + port + ' · reads all visible terminals')
    console.log('Input: ' + (writable.join(', ') || 'none') +
      (launch ? ' and terminals started here' : ''))
    console.log('Paste this private key into the Herdr pane in Logseq:')
    console.log(key.toString('hex'))
  })
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      server.close()
      server.closeAllConnections()
    })
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(err => {
    console.error(err.message.startsWith('Usage:') ? err.message :
      'Could not reach Herdr Core or validate --write. Check hc --json ls.')
    process.exitCode = 1
  })
}
