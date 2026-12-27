import { spawn } from 'node:child_process'

// A validation and its action must use the same Core connection. Never
// reconnect midway through a command if the service exits.
export async function withCore(run) {
  const child = spawn('hc', ['connect'], {
    stdio: ['pipe', 'pipe', 'ignore'], timeout: 6500, killSignal: 'SIGKILL',
  })
  const stop = () => child.kill('SIGKILL')
  child.on('error', () => child.stdout.destroy())
  child.stdin.on('error', stop)
  const chunks = child.stdout[Symbol.asyncIterator]()
  let sequence = 0
  async function request(method, params) {
    const id = ++sequence
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params, id }) + '\n')
    const buffers = []
    let length = 0
    while (true) {
      const { done, value } = await chunks.next()
      if (done || (length += value.length) > 8 * 1024 * 1024) throw Error('unavailable')
      buffers.push(value)
      if (value.includes(10)) break
    }
    const reply = JSON.parse(Buffer.concat(buffers).toString('utf8'))
    if (reply.jsonrpc !== '2.0' || reply.id !== id) throw Error('unavailable')
    if (['not_found', 'finished'].includes(reply.error?.data?.kind)) throw Error('stale')
    if (reply.error || !reply.result) throw Error('unavailable')
    return reply.result
  }
  try {
    return await run(request)
  } finally {
    child.stdin.end()
    stop()
  }
}
