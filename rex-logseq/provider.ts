import { logseq } from '@logseq/libs'
import type { Provider, Session } from '../shared/agents'

type Target = { session: string; block: string }
const identity = /^(session|block):[a-zA-Z0-9-]+$/

async function command(args: string[]) {
  const reply = await logseq.Process.exec('rex', args)
  if (reply.code !== 0) throw new Error('Rex command failed')
  return reply.stdout
}

export async function connect(): Promise<Provider> {
  let closed = false
  let targets = new Map<string, Target>()
  let stop: (() => void) | undefined
  let refresh: (() => void) | undefined

  function target(id: string) {
    const item = targets.get(id)
    if (closed || !item) throw new Error('This terminal is no longer available')
    return item
  }

  return {
    async listSessions() {
      const { sessions } = JSON.parse(await command(['ls', '--json']))
      if (!Array.isArray(sessions) || sessions.length > 128)
        throw new Error('Invalid or oversized Rex session list')
      const items: Session[] = []
      const next = new Map<string, Target>()
      for (const { session_id: session, label } of sessions) {
        if (closed) throw new Error('Disconnected')
        if (!identity.test(session) || !session.startsWith('session:')) throw new Error('Invalid session ID')
        const { blocks } = JSON.parse(await command(['block', 'ls', '-s', session, '--json']))
        if (!Array.isArray(blocks)) throw new Error('Invalid block list')
        const terminals = blocks.filter(
          (b) => b.creator_name === 'com.superlogical.terminal' && b.placement === 'placed',
        )
        for (const { block_id: block, label: pane } of terminals) {
          if (!identity.test(block) || !block.startsWith('block:')) throw new Error('Invalid block ID')
          next.set(block, { session, block })
          const name = label || session.slice(-8)
          items.push({
            id: block,
            title: terminals.length === 1 ? name : name + ' · ' + (pane || 'Terminal'),
            subtitle: block,
          })
        }
      }
      targets = next
      return items
    },
    subscribe(id, update, fail) {
      stop?.()
      const { session, block } = target(id)
      let active = true
      let previous: string | undefined
      let pending = false
      let waitingTicks = 0
      let capture: Awaited<ReturnType<typeof logseq.Process.spawn>> | undefined
      let events: typeof capture
      let cancel: (() => Promise<void>) | undefined
      const release = () => {
        if (!active) return
        active = false
        refresh = undefined
        void cancel?.().catch(() => {})
        void capture?.close().catch(() => {})
        void events?.close().catch(() => {})
      }
      const offline = () => {
        if (!active) return
        release()
        fail(new Error('Rex terminal disconnected'))
      }
      function read() {
        if (!active || pending) return
        pending = true
        waitingTicks = 0
        let output = ''
        void logseq.Process.spawn('rex-capture', ['capture', '-b', block, '--trim', '--unwrap'], {
          onStdout(chunk) {
            output += chunk
          },
          onError: offline,
          onExit(code) {
            capture = undefined
            pending = false
            if (!active) return
            if (code !== 0) return offline()
            if (previous === output) return
            previous = output
            update(output ? [{ id: block, role: 'terminal', text: output }] : [])
          },
        }).then((handle) => {
          if (active) capture = handle
          else void handle.close().catch(() => {})
        }, offline)
      }
      refresh = read
      stop = release
      read()
      void logseq.App.onInterval(1500, () => {
        // Allow the CLI its ten-second request timeout, then release a stuck process.
        if (pending && ++waitingTicks >= 8) offline()
        else read()
      }).then((dispose) => {
        if (active) cancel = dispose
        else void dispose().catch(() => {})
      }, offline)
      void logseq.Process.spawn('rex', ['events', '-s', session, '--json'], {
        onStdout: read,
        onError: offline,
        onExit: offline,
      }).then((handle) => {
        if (active) events = handle
        else void handle.close().catch(() => {})
      }, offline)
      return release
    },
    async send(id, text) {
      const { block } = target(id)
      const lines = text.split('\n')
      if (!text.trim() || lines.length > 16 || lines.some((line) => /[\x00-\x1f\x7f-\x9f]/.test(line)))
        throw new Error('Invalid terminal input')
      // Use the existing single-line grant. Never retry a partial sequence.
      for (const line of lines) {
        target(id)
        if (line) await command(['send', '-b', block, '--', line])
        target(id)
        await command(['send-key', '-b', block, 'enter'])
      }
      refresh?.()
    },
    async interrupt(id) {
      await command(['send-key', '-b', target(id).block, 'ctrl+c'])
      refresh?.()
    },
    close() {
      closed = true
      stop?.()
      targets.clear()
    },
  }
}
