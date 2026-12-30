import type { Entry, Provider, Session } from '../shared/agents'
import { logseq } from '@logseq/libs'

type Spawned = {
  write(data: string): Promise<void>
  close(): Promise<void>
}

type Handlers = {
  onStdout?: (chunk: string) => void
  onStderr?: (chunk: string) => void
  onExit?: (code: number) => void
  onError?: (error: Error) => void
}

type Spawn = (command: string, args: string[], handlers: Handlers) => Promise<Spawned>

type WireRequest =
  | { id: number; op: 'listSessions' }
  | { id: number; op: 'subscribe'; session: string }
  | { id: number; op: 'unsubscribe'; session: string }
  | { id: number; op: 'send'; session: string; text: string }
  | { id: number; op: 'interrupt'; session: string }

type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never

type WireEvent =
  | { type: 'ready' }
  | { type: 'result'; id: number; value?: unknown }
  | { type: 'error'; id: number; message: string }
  | { type: 'transcript'; subscription: number; session: string; entries: Entry[] }
  | { type: 'subscriptionError'; subscription: number; session: string; message: string }
  | { type: 'fatal'; message: string }

const encoder = (text: string): string => `${text}\n`

function lineJson(line: string): WireEvent | undefined {
  try {
    const value = JSON.parse(line) as WireEvent
    return value && typeof value === 'object' && typeof value.type === 'string' ? value : undefined
  } catch {
    return undefined
  }
}

function clean(error: unknown): Error {
  const message = error instanceof Error ? error.message : String(error)
  return new Error(message.replace(/[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{8,}/g, '<redacted>'))
}

async function spawnProcess(spawn: Spawn, handlers: Handlers): Promise<Spawned> {
  return spawn('pi-roam-client', [], handlers)
}

export async function connect(input: string, spawn: Spawn = logseq.Process.spawn): Promise<Provider> {
  let next = 1
  let buffer = ''
  let closed = false
  let process: Spawned | undefined
  const pending = new Map<number, { resolve(value: unknown): void; reject(error: Error): void }>()
  const subscriptions = new Map<
    string,
    { id: number; update(entries: Entry[]): void; fail(error: Error): void }
  >()
  let readyResolve!: () => void
  let readyReject!: (error: Error) => void
  const ready = new Promise<void>((resolve, reject) => {
    readyResolve = resolve
    readyReject = reject
  })
  void ready.catch(() => {})
  let authenticated = false

  const failAll = (error: Error) => {
    const safe = clean(error)
    if (!authenticated) readyReject(safe)
    for (const item of pending.values()) item.reject(safe)
    pending.clear()
    for (const item of subscriptions.values()) item.fail(safe)
    subscriptions.clear()
  }

  const event = (message: WireEvent) => {
    if (message.type === 'result' || message.type === 'error') {
      const item = pending.get(message.id)
      if (!item) return
      pending.delete(message.id)
      if (message.type === 'result') item.resolve(message.value)
      else item.reject(new Error(message.message))
      return
    }
    if (message.type === 'transcript') {
      const watcher = subscriptions.get(message.session)
      if (watcher?.id === message.subscription) watcher.update(message.entries)
      return
    }
    if (message.type === 'subscriptionError') {
      const watcher = subscriptions.get(message.session)
      if (watcher?.id === message.subscription) watcher.fail(new Error(message.message))
      return
    }
    if (message.type === 'ready') {
      authenticated = true
      readyResolve()
      return
    }
    if (message.type === 'fatal') {
      const error = new Error(message.message)
      if (!authenticated) readyReject(error)
      failAll(error)
    }
  }

  const handlers: Handlers = {
    onStdout: (chunk) => {
      if (closed) return
      buffer += chunk
      if (buffer.length > 1024 * 1024) {
        failAll(new Error('Pi Roam response too large'))
        return
      }
      for (;;) {
        const end = buffer.indexOf('\n')
        if (end < 0) return
        const line = buffer.slice(0, end)
        buffer = buffer.slice(end + 1)
        if (line.trim() !== '') {
          const message = lineJson(line)
          if (!message) return failAll(new Error('Invalid Pi Roam response'))
          event(message)
        }
      }
    },
    onStderr: () => {},
    onExit: (code) => {
      if (!closed) failAll(new Error(`pi-roam-client exited with code ${code}`))
    },
    onError: (error) => {
      if (!closed) failAll(error)
    },
  }

  process = await spawnProcess(spawn, handlers)

  const write = async (message: WireRequest | { type: 'auth'; link: string }) => {
    if (!process) throw new Error('pi-roam-client is closed')
    await process.write(encoder(JSON.stringify(message)))
  }

  const request = <T>(message: WithoutId<WireRequest>): Promise<T> => {
    const id = next++
    let resolveItem!: (value: T) => void
    let rejectItem!: (error: Error) => void
    const result = new Promise<T>((resolve, reject) => {
      resolveItem = resolve
      rejectItem = reject
    })
    pending.set(id, {
      resolve: (value) => resolveItem(value as T),
      reject: (error) => rejectItem(error),
    })
    void write({ ...message, id } as WireRequest).catch((error) => {
      pending.delete(id)
      rejectItem(clean(error))
    })
    return result
  }

  try {
    await write({ type: 'auth', link: input })
  } catch (error) {
    await process.close().catch(() => {})
    throw clean(error)
  }

  return {
    listSessions: async () => {
      await ready
      return request<Session[]>({ op: 'listSessions' })
    },
    subscribe(id, update, fail) {
      if (closed) {
        fail(new Error('provider is closed'))
        return () => {}
      }
      subscriptions.set(id, { id: next, update, fail })
      void request<undefined>({ op: 'subscribe', session: id }).catch((error) => fail(clean(error)))
      return () => {
        subscriptions.delete(id)
        if (!closed) void request<undefined>({ op: 'unsubscribe', session: id }).catch(() => {})
      }
    },
    send: (id, text) => request<void>({ op: 'send', session: id, text }),
    interrupt: (id) => request<void>({ op: 'interrupt', session: id }),
    close() {
      if (closed) return
      closed = true
      if (!authenticated) readyReject(new Error('Closed'))
      subscriptions.clear()
      for (const item of pending.values()) item.reject(new Error('provider is closed'))
      pending.clear()
      const current = process
      process = undefined
      if (current) void current.close().catch(() => {})
    },
  }
}
