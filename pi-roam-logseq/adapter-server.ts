import type { Entry, Session } from './adapter-core.ts'

export interface RoamClient {
  listSessions(): Promise<Session[]>
  subscribe(id: string, update: (entries: Entry[]) => void, fail: (error: Error) => void): Promise<() => void>
  send(id: string, text: string): Promise<void>
  interrupt(id: string): Promise<void>
  close(): void
}

type Write = (line: string) => void

/** The newline-delimited JSON stdio server in front of one authenticated Pi Roam client. */
export class AdapterServer {
  private client: RoamClient | undefined
  private readonly subscriptions = new Map<string, () => void>()

  private readonly write: Write
  private readonly connectClient: (input: string) => Promise<RoamClient>
  constructor(write: Write, connectClient: (input: string) => Promise<RoamClient>) {
    this.write = write
    this.connectClient = connectClient
  }

  async line(text: string): Promise<void> {
    let message: Record<string, unknown>
    try {
      const parsed: unknown = JSON.parse(text)
      if (typeof parsed !== 'object' || parsed === null) return
      message = parsed as Record<string, unknown>
    } catch {
      return
    }
    try {
      if (!this.client && message.type === 'auth' && typeof message.link === 'string') {
        this.client = await this.connectClient(message.link)
        this.write(JSON.stringify({ type: 'ready' }))
        return
      }
      const client = this.client
      const id = message.id
      const session = message.session
      if (client === undefined || typeof id !== 'number' || typeof message.op !== 'string') return
      if (message.op === 'listSessions') {
        this.result(id, await client.listSessions())
      } else if (message.op === 'subscribe' && typeof session === 'string') {
        this.subscriptions.get(session)?.()
        const unsubscribe = await client.subscribe(
          session,
          (entries) => this.write(JSON.stringify({ type: 'transcript', subscription: id, session, entries })),
          () =>
            this.write(
              JSON.stringify({
                type: 'subscriptionError',
                subscription: id,
                session,
                message: 'Subscription failed',
              }),
            ),
        )
        this.subscriptions.set(session, unsubscribe)
        this.result(id, null)
      } else if (message.op === 'unsubscribe' && typeof session === 'string') {
        this.subscriptions.get(session)?.()
        this.subscriptions.delete(session)
        this.result(id, null)
      } else if (message.op === 'send' && typeof session === 'string' && typeof message.text === 'string') {
        await client.send(session, message.text)
        this.result(id, null)
      } else if (message.op === 'interrupt' && typeof session === 'string') {
        await client.interrupt(session)
        this.result(id, null)
      }
    } catch {
      const id = message.id
      if (typeof id === 'number') this.write(JSON.stringify({ type: 'error', id, message: 'Request failed' }))
      else this.write(JSON.stringify({ type: 'fatal', message: 'Sign-in failed' }))
    }
  }

  close(): void {
    for (const unsubscribe of this.subscriptions.values()) unsubscribe()
    this.subscriptions.clear()
    this.client?.close()
  }

  private result(id: number, value: unknown): void {
    this.write(JSON.stringify({ type: 'result', id, value }))
  }
}
