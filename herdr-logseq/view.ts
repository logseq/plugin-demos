import { ui } from '@logseq/libs'
import type { ButtonVariant, StateRef, UiTree } from '@logseq/libs'
import { utf8 } from './transport'
import type { Listing, Screen, Target } from './transport'
import { identity, type Chat, type Message } from './chat'

type Frame = { width: number; height: number; dark: boolean }
type Menu = 'sessions' | 'options' | 'interrupt' | 'launch' | null
type Action = () => unknown
type Model = {
  page: Listing | null
  chat?: Chat | null
  phase: string
  notice: string
  menu: Menu
  search: StateRef<string>
  history: Screen | null
  toggle: (menu: Menu) => void
  select: (target?: Target, offset?: number) => unknown
  send: Action
  launch: Action
  interrupt: Action
  retry: Action
  disconnect: Action
  showHistory: Action
  copy: (text: string) => unknown
}

function palette(dark: boolean) {
  return dark
    ? { rail: '#202329', surface: '#191c21', muted: '#adb7c5', line: '#353b44', bubble: '#194c50', accent: '#71d8c9' }
    : { rail: '#f2f5f6', surface: '#ffffff', muted: '#60707d', line: '#e2e8ea', bubble: '#dcf4ef', accent: '#086c61' }
}
type Colors = ReturnType<typeof palette>
const small = (content: string, color: string) => ui.text({ content, color, size: 12, lineHeight: 17 })
const title = (content: string) => ui.text({ content, size: 15, weight: 600 })
const btn = (label: string, onPress: Action, variant: ButtonVariant = 'ghost', icon?: string, actionKey = label) =>
  ui.button({ label, variant, onPress, actionKey, ...(icon ? { icon } : {}) })
const bar = (...nodes: UiTree[]) => ui.row({ gap: 6, main: 'space-between', cross: 'center', flexWrap: true }, nodes)
const short = (text: string, max: number) => {
  const chars = Array.from(text)
  return chars.length > max ? chars.slice(0, max - 1).join('') + '…' : text
}

export function pairingPage(frame: Frame, key: StateRef<string>, connect: Action, loading: boolean, notice: string) {
  const c = palette(frame.dark)
  return ui.column({ height: Math.min(4096, Math.max(300, frame.height)), main: 'center', cross: 'center', background: c.surface }, [
    ui.column({ gap: 14, width: Math.min(380, Math.max(210, frame.width - 40)), padding: 16 }, [
      small('Herdr Core · Local bridge', c.accent),
      ui.text({ content: 'Connect your sessions', size: 23, weight: 600 }),
      ui.text({ content: 'Run the bridge from plugin-demos, then paste the key here.', size: 14, lineHeight: 21 }),
      ui.column({ padding: 12, background: c.rail, cornerRadius: 8 }, [
        ui.text({ content: 'node herdr-logseq/bridge.mjs', mono: true, size: 12 }),
      ]),
      ...(loading ? [title('Connecting…')] : [
        ui.input({ value: key, placeholder: 'Paste bridge key', onChange: e => { key.value = e.value }, onSubmit: connect }),
        btn('Connect', connect, 'primary'),
      ]),
      small(notice || 'Keep the key private. Disconnect to clear it.', c.muted),
    ]),
  ])
}

function sessions(m: Model, c: Colors, width: number, height: number) {
  const { rows, total, offset, selected, canLaunch } = m.page!
  return ui.column({ width, height, background: c.rail, padding: 10, gap: 8 }, [
    bar(title('Sessions'), ...(canLaunch && ['live', 'history'].includes(m.phase) ? [btn('New session', () => m.toggle('launch'), 'ghost', 'plus')] : [])),
    ui.tabList({
      items: rows.map(t => ({
        id: identity(t), label: rows.some(other => other !== t && short(other.name, 16) === short(t.name, 16)) ? short(t.name, 9) + ' · ' + t.address : short(t.name, 16),
        icon: t.status === 'working' ? 'loader' : t.status === 'blocked' ? 'alert-circle' : 'message-circle',
      })),
      ...(selected ? { selected: identity(selected) } : {}),
      emptyLabel: 'No live sessions',
      onSelect: id => {
        const item = rows.find(t => identity(t) === id)
        if (item) return m.select(item)
      },
    }),
    ...(total > 8 ? [bar(
      ...(offset ? [btn('Previous', () => m.select(undefined, offset - 8), 'ghost', 'chevron-left')] : []),
      small((1 + offset / 8) + ' / ' + Math.ceil(total / 8), c.muted),
      ...(offset + 8 < total ? [btn('Next', () => m.select(undefined, offset + 8), 'ghost', 'chevron-right')] : []),
    )] : []),
  ])
}

function bubble(message: Message, width: number, c: Colors) {
  const { sent, time, text } = message
  return ui.column({ cross: sent ? 'end' : 'start', gap: 5 }, [
    small((sent ? 'You' : 'Terminal output') + '  ·  ' + time, sent ? c.accent : c.muted),
    ui.column({ maxWidth: width - 32, background: sent ? c.bubble : c.rail, padding: 12, cornerRadius: 13 }, [
      ui.text({ content: text, size: sent ? 15 : 13, lineHeight: 20, mono: !sent }),
    ]),
  ])
}

// Keep complete turns in the scrollable region and reserve room for the
// session list and controls in the 64 KiB tree. Each screen is at most 6 KiB.
function recent(messages: Message[], width: number, c: Colors) {
  const result = []
  let remaining = 30000
  for (let i = messages.length - 1; i >= 0; i--) {
    const item = messages[i]
    remaining -= utf8(JSON.stringify(item.text)).length
    if (remaining < 0) break
    result.unshift(bubble(item, width, c))
  }
  return result
}

function content(m: Model, c: Colors, width: number): UiTree[] {
  const t = m.page?.selected
  if (m.phase === 'offline')
    return [title(m.notice), bar(btn('Reconnect', m.retry, 'primary'), btn('Disconnect', m.disconnect))]
  if (m.menu === 'launch' || m.menu === 'interrupt') {
    const launch = m.menu === 'launch'
    return [title(launch ? 'Start the configured program?' : 'Interrupt ' + t?.name + '?'),
      bar(btn('Cancel', () => m.toggle(null)), launch ? btn('Start', m.launch, 'primary') : btn('Interrupt now', m.interrupt, 'destructive'))]
  }
  if (m.menu === 'options') {
    return [
      ...(t ? [m.history ? btn('Back to chat', m.retry, 'secondary') : btn('Terminal history', m.showHistory, 'secondary'),
        btn('Copy terminal output', () => m.copy(m.page!.screen!.text)),
        ...(t.writable ? [btn('Interrupt', () => m.toggle('interrupt'), 'outline')] : [])] : []),
      btn('Disconnect', m.disconnect),
      small(m.notice, c.muted),
    ]
  }
  if (m.phase === 'loading') return [small('Connecting…', c.muted)]
  if (!t || !m.chat) return [title(m.page?.total ? 'Select a session' : 'No live sessions'),
    small('Start a program with hc run --bg to see it here.', c.muted)]
  if (m.history) {
    const filter = m.search.value.toLowerCase()
    const lines = m.history.text.split('\n').filter(line => line.toLowerCase().includes(filter))
    const matches = lines.length + (lines.length === 1 ? ' line' : ' lines')
    return [
      ui.searchField({ value: m.search, placeholder: 'Filter terminal history', onChange: e => { m.search.value = e.value } }),
      bar(small((m.history.complete ? 'History paused' : 'Partial history') + ' · ' + matches, c.muted),
        btn('Back to chat', m.retry, 'outline')),
      ui.viewport(ui.column({ gap: 8 }, [
        ...(filter ? [btn('Clear filter', () => { m.search.value = '' })] : []),
        ui.text({ content: lines.join('\n') || (filter ? 'No matching lines' : 'No terminal output yet'), mono: true, size: 13 }),
      ]), { anchor: 'start', resetToken: 0 }),
    ]
  }
  const messages = m.chat.messages.value
  const draft = m.chat.draft
  const target = identity(t)
  return [
    ui.viewport(ui.column({ gap: 16 }, messages.length
      ? recent(messages, width, c)
      : [small('Waiting for output from ' + t.name + '…', c.muted)]),
      { anchor: 'end', resetToken: m.chat.sentCount }),
    ...(t.writable ? [
      ui.row({ gap: 8, cross: 'center' }, [
        ui.column({ width: Math.max(80, width - 87) }, [ui.input({
          value: draft, placeholder: 'Message ' + short(t.name, 18),
          onChange: e => { draft.value = e.value }, onSubmit: m.send,
        })]),
        btn('Send', m.send, 'primary', 'arrow-up', 'send-' + target),
      ]),
      small(m.phase === 'sending' ? 'Sending…' : m.notice || 'Enter sends to ' + t.address + '. Shells execute commands.', c.muted),
    ] : [small('Read only  ·  Restart the bridge with --write ' + t.address + ' to reply.', c.muted)]),
  ]
}

export function workspace(frame: Frame, m: Model) {
  const c = palette(frame.dark)
  const w = Math.min(4096, Math.max(230, frame.width))
  const h = Math.min(4096, Math.max(330, frame.height))
  const rail = w >= 510 && m.page ? Math.min(226, Math.round(w * 0.31)) : 0
  const width = w - rail
  const t = m.page?.selected
  if (!rail && m.menu === 'sessions' && m.page)
    return ui.scroll(ui.column([btn('Back to chat', () => m.toggle(null)), sessions(m, c, w, h - 50)]))
  const header = bar(
    ...(!rail && m.page ? [btn('Sessions', () => m.toggle('sessions'), 'ghost', 'menu-2')] : []),
    ui.column({ gap: 3 }, [
      title(t ? short(t.name, Math.max(8, Math.floor((width - 140) / 10))) : 'Herdr Core'),
      small(m.phase === 'offline' ? 'Offline' : t ? t.address + '  ·  ' + t.status + (t.writable ? '' : '  ·  Read only') : 'Local', c.accent),
    ]),
    btn('Session options', () => m.toggle('options'), 'ghost', m.menu === 'options' ? 'x' : 'dots'),
  )
  const main = ui.column({ width, height: h, background: c.surface }, [
    ui.column({ paddingHorizontal: 16, height: 64, main: 'center' }, [header]),
    ui.divider(),
    ui.column({ paddingHorizontal: 16, paddingVertical: 12, gap: 8, height: h - 65 }, content(m, c, width)),
  ])
  return ui.row({ cross: 'start' }, [...(rail ? [sessions(m, c, rail, h)] : []), main])
}
