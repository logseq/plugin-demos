import { logseq, ui } from '@logseq/libs'
import type { PaneInstance } from '@logseq/libs'
import { Connection, utf8 } from './transport'
import type { Action, Target, Listing, Screen } from './transport'
import { Chat, identity } from './chat'
import { workspace, pairingPage } from './view'

const errors: Record<string, string> = {
  auth: 'Pairing failed. Paste the current bridge key.',
  connection: 'Connection lost. Check the bridge.',
  stale: 'Session ended. Select another conversation.',
  unavailable: 'Core unavailable. Check hc server status.',
  readonly: 'Input is disabled for this session.',
  unconfirmed: 'Delivery unknown. Check output before sending again.',
  busy: 'Another action is in progress.',
  invalid: 'The bridge rejected this request.',
}

const dark = logseq.state(false)
async function theme() {
  const info = await logseq.App.getHostInfo()
  dark.value = (info.preferences as { themeMode?: string })?.themeMode === 'dark'
}

function createPane(instance: PaneInstance) {
  const pairing = logseq.state('')
  const page = logseq.state<Listing | null>(null)
  const history = logseq.state<Screen | null>(null)
  const search = logseq.state('')
  const notice = logseq.state('')
  const phase = logseq.state<'pair' | 'loading' | 'live' | 'history' | 'offline' | 'sending'>('pair')
  const size = logseq.state({ width: 580, height: 590 })
  const menu = logseq.state<'sessions' | 'options' | 'interrupt' | 'launch' | null>(null)
  const chats = new Map<string, Chat>()
  let client: Connection | undefined
  let visible = true
  let offset = 0
  let target: Target | undefined

  function disconnect(reason = '') {
    client?.close()
    client = undefined
    pairing.value = search.value = ''
    page.value = history.value = menu.value = null
    chats.clear()
    phase.value = 'pair'
    notice.value = reason
    target = undefined
    offset = 0
  }

  function chat(t: Target) {
    const key = identity(t)
    let item = chats.get(key)
    if (!item) {
      if (chats.size >= 32) chats.delete(chats.keys().next().value!)
      item = new Chat()
    }
    chats.delete(key)
    chats.set(key, item)
    return item
  }

  function offline(error: string) {
    if (error === 'auth') return disconnect(errors.auth)
    phase.value = 'offline'
    menu.value = null
    notice.value = errors[error] ?? errors.connection
  }

  function poll(follow = false): Promise<void> | undefined {
    if (!client || !visible) return
    return client.request({ op: 'sync', offset, ...target }, follow, reply => {
      if ('error' in reply) return offline(reply.error)
      const result = reply.result
      if (!('rows' in result)) return offline('connection')
      offset = result.offset
      if (!result.selected && page.value?.selected) menu.value = null
      if (result.selected && result.screen) {
        const { address, created } = result.selected
        target = { address, created }
        chat(target).update(result.screen)
      }
      if (JSON.stringify(page.value) !== JSON.stringify(result)) page.value = result
      phase.value = 'live'
      return poll(true)
    })
  }

  function select(t?: Target, start = 0) {
    if (phase.value === 'sending') return
    target = t && { address: t.address, created: t.created }
    offset = start
    menu.value = history.value = null
    search.value = notice.value = ''
    phase.value = visible ? 'loading' : 'live'
    return poll()
  }

  function connect() {
    const key = pairing.value.trim()
    pairing.value = ''
    if (!/^[0-9a-f]{64}$/.test(key)) {
      notice.value = 'Paste the 64-character key printed by the bridge.'
      return
    }
    client = new Connection(key, logseq.Network.fetchStream)
    return select()
  }

  function showHistory() {
    if (!client || !target || phase.value !== 'live') return
    menu.value = null
    phase.value = 'loading'
    return client.request({ op: 'read', ...target, lines: 100 }, false, reply => {
      if ('error' in reply) return offline(reply.error)
      if (!('text' in reply.result)) return offline('connection')
      history.value = reply.result
      phase.value = 'history'
    })
  }

  function perform(action: Action) {
    if (!client || !visible || (phase.value !== 'live' && phase.value !== 'history')) return
    if (phase.value === 'history' && action.op === 'send') return
    if (action.op !== 'launch' && (!target || identity(action) !== identity(target) || !page.value?.selected?.writable)) return
    if (action.op === 'send') {
      if (!action.text.trim()) return
      if (/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(action.text) || utf8(action.text).length > 2048) {
        notice.value = 'Use one line of plain text up to 2,048 UTF-8 bytes.'
        return
      }
    }
    history.value = null
    phase.value = 'sending'
    menu.value = null
    notice.value = ''
    return client.request(action, false, reply => {
      if ('error' in reply) {
        return offline(['invalid', 'busy', 'readonly', 'stale'].includes(reply.error) ? reply.error : 'unconfirmed')
      }
      phase.value = 'live'
      if (action.op === 'launch' && 'address' in reply.result) return select(reply.result)
      if (action.op === 'send' && 'ok' in reply.result) chat(action).sent(action.text)
      else if (action.op === 'interrupt' && 'outcome' in reply.result)
        notice.value = 'Interrupt · ' + reply.result.outcome
      else return offline('unconfirmed')
      return poll()
    })
  }

  instance.onClose(() => { visible = false; client?.close(); client = undefined; chats.clear() })
  instance.onViewChange(view => {
    if (view.size) size.value = { width: Math.floor(view.size.width), height: Math.floor(view.size.height) }
    if (visible === view.visible) return
    visible = view.visible
    if (phase.value !== 'live') return
    if (!visible) client?.cancel()
    else void poll()
  })

  return () => {
    const state = phase.value
    const frame = { ...size.value, dark: dark.value }
    if (!page.value && state !== 'offline') return pairingPage(frame, pairing, connect, state === 'loading', notice.value)
    const selected = page.value?.selected
    const current = selected && chat(selected)
    return workspace(frame, {
      page: page.value, chat: current, phase: state, menu: menu.value, notice: notice.value,
      history: history.value, search, select, showHistory, disconnect: () => disconnect(),
      toggle: value => { menu.value = value === menu.value ? null : value },
      retry: () => select(target, offset),
      launch: () => perform({ op: 'launch' }),
      interrupt: () => selected && perform({ op: 'interrupt', address: selected.address, created: selected.created }),
      send: () => selected && current && perform({ op: 'send', address: selected.address, created: selected.created, text: current.draft.value }),
      copy: async text => {
        try { await logseq.UI.writeClipboardText(text); notice.value = 'Copied' }
        catch { notice.value = 'Could not copy output.' }
      },
    })
  }
}

void logseq.ready(async () => {
  await theme()
  await logseq.App.onThemeModeChanged(theme)
  await logseq.UI.paneFactory({ key: 'terminals', title: 'Herdr' }, createPane)
})
