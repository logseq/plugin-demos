import { execFile } from 'node:child_process'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { createServer } from 'node:http'
import { setTimeout as delay } from 'node:timers/promises'
import { promisify } from 'node:util'

const run = promisify(execFile)
const key = process.env.HERDR_BRIDGE_KEY
if (!key || !/^[a-f0-9]{64}$/.test(key))
  throw Error('Expected a fresh 32-byte hex HERDR_BRIDGE_KEY')
delete process.env.HERDR_BRIDGE_KEY

async function hc(...args) {
  const timeout = args[0] === 'send' ? 190000 : 5000
  const { stdout } = await run('hc', ['--json', ...args], { timeout })
  return JSON.parse(stdout)
}

const leads = new Map()
async function terminal(address) {
  const t = await hc('get', address)
  if (
    t.address !== address ||
    t.state !== 'live' ||
    !Number.isSafeInteger(t.created_ms)
  )
    throw Error('Expected a live terminal')
  return t
}

for (const address of process.argv.slice(2)) {
  if (
    !/^(?:[a-z0-9][a-z0-9_.-]{0,31}\/)?t[1-9][0-9bcdfghjkmnpqrstvwxyz]*$/.test(
      address,
    )
  )
    throw Error('Expected an address like t1 or vm1/t2')
  const t = await terminal(address)
  if (t.parent) throw Error('Only root terminals can be Leads')
  leads.set(address, t.created_ms)
}

async function checkLead(address, created) {
  if (!leads.has(address) || leads.get(address) !== created)
    throw Error('Unknown Lead')
  const t = await terminal(address)
  if (t.parent || t.created_ms !== created) throw Error('Lead changed')
}

async function snapshot() {
  // terminal.list includes creation times, which the CLI's compact ls omits.
  const request = run('hc', ['connect'], {
    timeout: 6000,
    maxBuffer: 8 * 1024 * 1024,
  })
  request.child.stdin.on('error', () => request.child.kill())
  request.child.stdin.end(
    '{"jsonrpc":"2.0","id":1,"method":"terminal.list","params":{}}\n',
  )
  const { stdout } = await request
  const { terminals } = JSON.parse(stdout).result
  return terminals
    .filter((t) => t.state === 'live')
    .map((t) => ({
      address: t.address,
      created: t.created_ms,
      parent: t.parent,
      name: t.name || t.status?.app || t.argv[0].split('/').pop(),
      role: t.template,
      status: t.status?.state || 'running',
      lead:
        !t.parent &&
        leads.has(t.address) &&
        leads.get(t.address) === t.created_ms,
    }))
}

// Serialize turns on each Lead while the outline continues to refresh.
const turns = new Map()
const accepted = new Set()
const replies = new Map()
async function answer({ address, created, message }) {
  await checkLead(address, created)
  const before = await hc('read', address, '--lines', '40')
  await checkLead(address, created)
  const result = await hc(
    'send',
    '--wait',
    '--timeout',
    '180',
    address,
    '--',
    message,
  )
  await checkLead(address, created)
  const after = await hc('read', address, '--lines', '40')
  if (result.wait?.reason === 'timeout')
    return 'Still working. Check the Lead for progress.'
  const lines = after.text.split('\n')
  const previous = before.text.split('\n')
  let overlap = Math.min(previous.length, lines.length)
  while (
    overlap &&
    previous.slice(-overlap).join('\n') !== lines.slice(0, overlap).join('\n')
  )
    overlap--
  const output = lines.slice(overlap).join('\n').trim()
  return Array.from(output).slice(-2000).join('') || 'Sent. No new output.'
}

async function enqueue(item) {
  const { id, address, created, message } = item
  if (accepted.has(id)) return
  if (
    typeof id !== 'string' ||
    typeof message !== 'string' ||
    !message.trim() ||
    /[\x00-\x09\x0b-\x1f\x7f]/.test(message)
  )
    throw Error('Invalid message')
  await checkLead(address, created)
  if (accepted.has(id)) return
  accepted.add(id)
  const previous = turns.get(address) || Promise.resolve()
  turns.set(
    address,
    previous
      .then(() => answer(item))
      .catch(() => 'Delivery unconfirmed. Check the Lead before retrying.')
      .then((text) => {
        replies.set(id, text)
      }),
  )
}

// QuickJS currently exposes inline tags only. Use the CLI to add class
// membership to the exact blocks in the already running desktop graph.
async function tagAgents(repo, uuids) {
  const root = process.env.LOGSEQ_ROOT_DIR
  const args = ['--output', 'json']
  if (root) args.push('--root-dir', root)
  const { stdout } = await run('logseq', ['server', 'list', ...args], {
    timeout: 10000,
  })
  const server = JSON.parse(stdout).data.servers.find(
    (s) => s.repo === repo && s.status === 'ready',
  )
  if (!server || server.host !== '127.0.0.1' || !Number.isInteger(server.port))
    throw Error('Open the target graph in Logseq first')
  const env = {
    ...process.env,
    LOGSEQ_CLI_BASE_URL: 'http://127.0.0.1:' + server.port,
  }
  async function upsert(...options) {
    const result = await run(
      'logseq',
      ['upsert', ...options, '--graph', server.graph, ...args],
      { env, timeout: 15000 },
    )
    if (JSON.parse(result.stdout).status !== 'ok') throw Error('Tagging failed')
  }
  await upsert('tag', '--name', 'Agent')
  for (const uuid of uuids) {
    if (!/^68657264-[0-9a-f-]{27}$/.test(uuid)) throw Error('Invalid block')
    await upsert('block', '--uuid', uuid, '--update-tags', '["Agent"]')
  }
}

function sign(text) {
  return createHmac('sha256', Buffer.from(key, 'hex'))
    .update(text)
    .digest('hex')
}

let lastRequest = 0
const server = createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  if (
    req.headers.host !== '127.0.0.1:17371' ||
    req.headers.origin ||
    req.method !== 'POST' ||
    req.url !== '/sync'
  )
    return res.writeHead(403).end()
  try {
    let body = ''
    req.setEncoding('utf8')
    for await (const chunk of req) {
      body += chunk
      if (body.length > 64000) return res.writeHead(413).end()
    }
    const signature = req.headers['x-herdr-signature']
    if (
      !/^[a-f0-9]{64}$/.test(signature) ||
      !timingSafeEqual(Buffer.from(signature), Buffer.from(sign(body)))
    )
      return res.writeHead(403).end()
    const { time, message, ack, graph, tags } = JSON.parse(body)
    if (
      !Number.isSafeInteger(time) ||
      Math.abs(Date.now() - time) > 30000 ||
      time <= lastRequest
    )
      return res.writeHead(409).end()
    lastRequest = time
    if (tags?.length) {
      try {
        await tagAgents(graph, tags)
      } catch {
        return res.writeHead(503).end()
      }
    }
    if (ack) replies.delete(ack)
    if (message) await enqueue(message)
    const payload = JSON.stringify({
      rows: await snapshot(),
      reply: replies.entries().next().value,
    })
    res.write(
      JSON.stringify({ payload, proof: sign(signature + payload) }) + '\n',
    )
    await delay(900)
    res.end()
  } catch {
    res.writeHead(502).end()
  }
})
server.listen(17371, '127.0.0.1', () =>
  console.log('Herdr Agents listening on 127.0.0.1:17371'),
)
