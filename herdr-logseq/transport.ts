import { hmac } from '@noble/hashes/hmac'
import { sha256 } from '@noble/hashes/sha256'
import { bytesToHex, hexToBytes } from '@noble/hashes/utils'
import type { NetworkRequest, NetworkStreamHandlers, NetworkStreamHandle } from '@logseq/libs'

export type Target = { address: string; created: number }
export type Terminal = Target & {
  name: string
  parent: string | null
  status: string
  writable: boolean
}
export type Listing = { selected: Terminal | null; screen: Screen | null; offset: number; rows: Terminal[]; total: number; canLaunch: boolean }
export type Screen = { text: string; complete: boolean }
export type Query = ({ op: 'sync'; offset: number } & Partial<Target>) | ({ op: 'read'; lines: 0 | 100 } & Target)
export type Action = { op: 'launch' } | ({ op: 'send'; text: string } & Target) | ({ op: 'interrupt' } & Target)
type Reply = { error: string } | { result: Listing | Screen | Target | { ok: true } | { outcome: string } }
type FetchStream = (request: NetworkRequest, handlers: NetworkStreamHandlers) => Promise<NetworkStreamHandle>

// QuickJS does not provide TextEncoder.
export function utf8(text: string): Uint8Array {
  const raw = encodeURIComponent(text).replace(/%([0-9A-F]{2})/g, (_, code) =>
    String.fromCharCode(parseInt(code, 16)))
  return Uint8Array.from(raw, c => c.charCodeAt(0))
}

let sequence = 0
export class Connection {
  private readonly key: Uint8Array
  private stream?: NetworkStreamHandle
  private generation = 0

  constructor(key: string, private readonly fetchStream: FetchStream) {
    this.key = hexToBytes(key)
  }

  private sign(text: string) {
    return bytesToHex(hmac(sha256, this.key, utf8(text)))
  }

  cancel() {
    this.generation++
    const stream = this.stream
    this.stream = undefined
    if (stream) void stream.cancel().catch(() => {})
  }

  close() {
    this.cancel()
    this.key.fill(0)
  }

  async request(request: Query | Action, follow: boolean, receive: (reply: Reply) => void | Promise<void>) {
    this.cancel()
    const generation = this.generation
    const body = JSON.stringify({ time: Date.now(), sequence: ++sequence, request, follow })
    const signature = this.sign(body)
    let status = 0
    let data = ''
    const finish = (reply: Reply) => {
      if (generation !== this.generation) return
      this.generation++
      this.stream = undefined
      return receive(reply)
    }
    const failure = () => finish({ error: 'connection' })
    const decode = (): Reply => {
      if (status === 403) return { error: 'auth' }
      if (status !== 200) return { error: 'connection' }
      try {
        const { payload, proof } = JSON.parse(data)
        if (typeof payload !== 'string' || this.sign(signature + payload) !== proof)
          return { error: 'auth' }
        const reply = JSON.parse(payload)
        if (reply?.result || typeof reply?.error === 'string') return reply
      } catch { return { error: 'connection' } }
      return { error: 'connection' }
    }
    try {
      const handle = await this.fetchStream({
        url: 'http://127.0.0.1:17372/v1', method: 'POST', body,
        headers: { 'x-herdr-signature': signature },
      }, {
        onResponse: info => { status = info.status },
        onChunk: chunk => {
          if (data.length + chunk.length > 32768) {
            const stream = this.stream
            if (generation === this.generation && stream) void stream.cancel().catch(() => {})
            return failure()
          }
          data += chunk
        },
        onError: failure,
        onDone: ({ truncated }) => truncated ? failure() : finish(decode()),
      })
      if (generation === this.generation) this.stream = handle
      else await handle.cancel()
    } catch { return failure() }
  }
}
