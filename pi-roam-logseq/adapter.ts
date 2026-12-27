import { createInterface } from 'node:readline'
import { AdapterServer, type RoamClient } from './adapter-server.ts'
import { randomUUID } from 'node:crypto'
import {
  BACKGROUND_CONTEXT as context,
  createHost,
  LINK_PROTOCOL,
  type PiRoamPrincipal,
  TOKEN_PROTOCOL,
  webSocketLink,
  Workspace,
} from '@earendil-works/pi-roam/v1'
import type { SessionId, WorkspaceId } from '@earendil-works/pi-roam/v1'
import { AgentConversation, ROOT_MAIN } from '@earendil-works/pi-roam/v1/sessions'
import type { ConversationKey } from '@earendil-works/pi-roam/v1/harness'
import { entriesOfView, liveOf, parseSignInLink, transcriptEntries } from './adapter-core.ts'
import type { Entry, Session } from './adapter-core.ts'

type Host = ReturnType<typeof createHost<PiRoamPrincipal>>
type Update = (entries: Entry[]) => void
type Fail = (error: Error) => void

async function redeemSignIn(input: string): Promise<{ token: string; webSocket: string }> {
  const target = parseSignInLink(input)
  const response = await fetch(`${target.origin}${target.path}`, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ token: target.token }),
  })
  if (!response.ok) throw new Error('sign-in link was rejected')
  const answer: unknown = await response.json().catch(() => undefined)
  const token = typeof answer === 'object' && answer !== null && 'token' in answer ? answer.token : undefined
  if (typeof token !== 'string' || token === '') throw new Error('sign-in answer carried no token')
  return { token, webSocket: target.webSocket }
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function mainOf(summary: unknown): string {
  return object(summary) && typeof summary.main === 'string' ? summary.main : ROOT_MAIN
}

export class ChordRoamClient implements RoamClient {
  private closed = false
  private readonly sessions = new Map<string, { title: string; subtitle?: string; main: string }>()

  private readonly host: Host
  constructor(host: Host) {
    this.host = host
  }

  static async connect(input: string): Promise<ChordRoamClient> {
    const { token, webSocket } = await redeemSignIn(input)
    const socket = new WebSocket(webSocket, [LINK_PROTOCOL, `${TOKEN_PROTOCOL}${token}`])
    const host = createHost<PiRoamPrincipal>({
      readyTimeout: 30_000,
      onError: () => {},
    })
    host.connect(
      webSocketLink(socket as unknown as Parameters<typeof webSocketLink>[0]),
      { principal: { kind: 'server' } },
      context,
    )
    socket.addEventListener(
      'close',
      () => {
        void host.close(context).catch(() => {})
      },
      { once: true },
    )
    await host.load([], context)
    return new ChordRoamClient(host)
  }

  async listSessions(): Promise<Session[]> {
    this.assertOpen()
    this.sessions.clear()
    const found: Session[] = []
    const visited = new Set<string>()
    const walk = async (workspace: string, path: readonly string[]): Promise<void> => {
      if (visited.has(workspace)) return
      visited.add(workspace)
      const ref = await this.host.get(Workspace, { workspace: workspace as WorkspaceId }, context, {
        follow: ['children'],
        readyTimeout: 10_000,
      })
      try {
        const rows = ref.children.value.rows
        for (const row of rows) {
          if (row.presence.kind !== 'present') continue
          const title = row.name
          if (row.kind === 'pi.sessions.session') {
            const main = mainOf(row.presence.summary)
            const subtitle = path.length === 0 ? undefined : path.join(' / ')
            this.sessions.set(row.workspace, { title, ...(subtitle === undefined ? {} : { subtitle }), main })
            found.push({
              id: row.workspace,
              title,
              ...(subtitle === undefined ? {} : { subtitle }),
              updatedAt: row.presence.touchedAt,
              status: row.presence.attention === 'none' ? 'Idle' : row.presence.attention,
            })
          } else if (!row.leaf) {
            await walk(row.workspace, [...path, title])
          }
        }
      } finally {
        ref.release()
      }
    }
    await walk('', [])
    return found
  }

  private assertOpen(): void {
    if (this.closed) throw new Error('client is closed')
  }

  private async conversation(id: string) {
    const session = this.sessions.get(id)
    if (!session) throw new Error('Unknown session')
    const { main } = session
    return this.host.get(
      AgentConversation,
      { session: id as SessionId, conversation: main as ConversationKey },
      context,
      { readyTimeout: 30_000 },
    )
  }

  async subscribe(id: string, update: Update, fail: Fail): Promise<() => void> {
    this.assertOpen()
    const ref = await this.conversation(id)
    try {
      const entries = new Map<number, unknown>()
      let maxEntry: NonNullable<Parameters<NonNullable<typeof ref.entries>>[0]['maxEntry']> | undefined
      for (;;) {
        const page = await ref.entries!(
          {
            limit: 100,
            order: 'descending',
            ...(maxEntry === undefined ? {} : { maxEntry }),
          },
          context,
        )
        for (const item of page.items) {
          if (object(item) && typeof item.id === 'number') entries.set(item.id, item)
        }
        if (entries.size >= 200 || !page.more || page.items.length === 0) break
        const oldest = Math.min(...entries.keys())
        if (!Number.isFinite(oldest) || oldest <= 1 || (maxEntry !== undefined && oldest > maxEntry)) break
        maxEntry = (oldest - 1) as typeof maxEntry
      }
      let live: unknown
      const publish = () => {
        const committed = [...entries.entries()].sort((a, b) => a[0] - b[0]).map(([, entry]) => entry)
        for (const removed of committed.splice(0, Math.max(0, committed.length - 200))) {
          if (object(removed) && typeof removed.id === 'number') entries.delete(removed.id)
        }
        const recent = transcriptEntries(committed, live)
        let budget = 48 * 1024
        const result: Entry[] = []
        for (let i = recent.length - 1; i >= 0 && budget > 0; i--) {
          const row = recent[i]
          const text =
            row.text.length <= budget
              ? row.text
              : '…' +
                Array.from(row.text.slice(-budget))
                  .join('')
                  .replace(/^[\uDC00-\uDFFF]/, '')
          result.unshift({ ...row, text })
          budget -= text.length + 128
        }
        update(result)
      }
      if (!ref.view) throw new Error('Missing transcript view')
      const watch = await ref.view.watch(context)
      let pending: NodeJS.Timeout | undefined
      let open = true
      const flush = () => {
        pending = undefined
        if (!open) return
        if (process.stdout.writableNeedDrain) {
          pending = setTimeout(flush, 100)
          return
        }
        publish()
      }
      const take = (view: unknown) => {
        for (const entry of entriesOfView(view)) {
          if (object(entry) && typeof entry.id === 'number') entries.set(entry.id, entry)
        }
        live = liveOf(view)
      }
      take(watch.value)
      publish()
      watch.start(async (call) => {
        if (!open || call.kind !== 'value') return
        take(call.value)
        // Keep all committed entries but send only the newest live snapshot per interval.
        pending ??= setTimeout(flush, 100)
      })
      void watch.closed.then((end) => {
        if (end.kind !== 'stopped' && end.kind !== 'aborted') fail(new Error('transcript ended'))
      })
      return () => {
        if (!open) return
        open = false
        clearTimeout(pending)
        void watch.stop().catch(() => {})
        ref.release()
      }
    } catch (error) {
      ref.release()
      throw error
    }
  }

  async send(id: string, text: string): Promise<void> {
    this.assertOpen()
    if (text.trim() === '') throw new Error('message is empty')
    const ref = await this.conversation(id)
    try {
      await ref.submit!({ parts: [text], whenBusy: 'steer', requestId: randomUUID() }, context)
    } finally {
      ref.release()
    }
  }

  async interrupt(id: string): Promise<void> {
    this.assertOpen()
    const ref = await this.conversation(id)
    try {
      await ref.abort!(context)
    } finally {
      ref.release()
    }
  }

  close(): void {
    if (this.closed) return
    this.closed = true
    void this.host.close(context).catch(() => {})
  }
}

export async function runStdio(): Promise<void> {
  const server = new AdapterServer(
    (line) => process.stdout.write(line + '\n'),
    (link) => ChordRoamClient.connect(link),
  )
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity })
  try {
    for await (const line of lines) {
      if (line) await server.line(line)
    }
  } finally {
    server.close()
  }
}
