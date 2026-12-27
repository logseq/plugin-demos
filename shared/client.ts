import { logseq, ui } from '@logseq/libs'
import type { ButtonVariant, PaneInstance, StateRef, UiTree } from '@logseq/libs'
import { Agents, type Entry, type Provider, type Registration, type Session } from './agents'

const short = (text: string, limit: number) => {
  const points = Array.from(text)
  return points.length > limit ? points.slice(0, limit - 1).join('') + '…' : text
}
const button = (label: string, action: () => void, variant: ButtonVariant = 'ghost', key = label) =>
  ui.button({ label, onPress: action, variant, actionKey: key })
const row = (...nodes: UiTree[]) => ui.row({ gap: 6, main: 'space-between', cross: 'center' }, nodes)
const title = (content: string) => ui.text({ content, size: 15, weight: 600 })

// Keep each view below the native message budget. Page by Unicode scalar so
// long lines remain readable from either end, including terminal output.
function history(entries: Entry[], page: number) {
  let skip = page * 3000
  const rows: Entry[] = []
  let remaining = 3000
  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = entries[i]
    const chars = Array.from(entry.text)
    const cost = Math.max(160, chars.length)
    if (skip >= cost) {
      skip -= cost
      continue
    }
    const end = Math.max(0, chars.length - skip)
    const start = Math.max(0, end - remaining)
    if (end > start) rows.unshift({ ...entry, text: chars.slice(start, end).join('') })
    remaining -= cost - skip
    skip = 0
    if (remaining <= 0) return { rows, more: i > 0 || start > 0 }
  }
  return { rows, more: false }
}

function pane(instance: PaneInstance, providers: Registration[], dark: StateRef<boolean>) {
  const source = logseq.state(providers[0])
  const frame = logseq.state({ width: 720, height: 560 })
  const link = logseq.state('')
  const filter = logseq.state('')
  const sessions = logseq.state<Session[]>([])
  const target = logseq.state<Session | null>(null)
  const entries = logseq.state<Entry[]>([])
  const page = logseq.state(0)
  const phase = logseq.state<'start' | 'connecting' | 'online' | 'offline'>('start')
  const notice = logseq.state('')
  const sending = logseq.state(false)
  const menu = logseq.state<'list' | 'stop' | 'options' | null>(null)
  const drafts = new Map<string, StateRef<string>>()
  let provider: Provider | undefined
  let unsubscribe: (() => void) | undefined
  let generation = 0,
    selection = 0
  let visible = true
  let closed = false

  function stopFollowing() {
    ++selection
    unsubscribe?.()
    unsubscribe = undefined
  }

  function disconnect() {
    ++generation
    stopFollowing()
    provider?.close()
    provider = undefined
    drafts.clear()
    menu.value = null
    sessions.value = []
    target.value = null
    entries.value = []
    link.value = filter.value = notice.value = ''
    sending.value = false
    phase.value = 'start'
  }

  function offline(error: unknown) {
    disconnect()
    phase.value = 'offline'
    notice.value =
      error instanceof Error && error.message.includes('Permission_denied')
        ? 'Access denied. Check local-services.json and the bundle digest.'
        : source.value.kind === 'terminal'
          ? 'Check the Rex server and CLI access.'
          : 'Check the local Pi and client access. Reconnect with a fresh sign-in link.'
  }

  function follow(session: Session) {
    const current = provider
    if (!current || !visible || closed) return
    stopFollowing()
    const token = selection
    try {
      const release = current.subscribe(
        session.id,
        (rows) => {
          if (selection !== token || closed) return
          if (page.value && !history(rows, page.value).rows.length) page.value = 0
          entries.value = rows
        },
        (error) => {
          if (selection === token && !closed) offline(error)
        },
      )
      if (token === selection) unsubscribe = release
      else release()
    } catch (error) {
      offline(error)
    }
  }

  function select(session: Session) {
    if (sending.value || !provider) return
    target.value = session
    entries.value = []
    notice.value = ''
    menu.value = null
    page.value = 0
    if (!drafts.has(session.id)) drafts.set(session.id, logseq.state(''))
    follow(session)
  }

  async function load(input: string) {
    const token = ++generation
    const saved = target.value
    phase.value = 'connecting'
    menu.value = null
    notice.value = ''
    stopFollowing()
    try {
      const client = provider ?? (await source.value.connect(input))
      if (token !== generation) {
        client.close()
        return
      }
      provider = client
      const items = await client.listSessions()
      if (token !== generation) return
      sessions.value = items
      phase.value = 'online'
      const active = saved ? items.find((s) => s.id === saved.id) : items[0]
      if (active) select(active)
      else {
        target.value = null
        entries.value = []
        if (saved) notice.value = 'Session ended. Select another session.'
      }
    } catch (error) {
      if (token === generation) offline(error)
    }
  }

  function connect() {
    if (phase.value === 'connecting' || sending.value) return
    const input = link.value.trim()
    link.value = ''
    if (source.value.kind === 'chat' && !input && !provider) {
      notice.value = 'Paste a local Pi Roam sign-in link.'
      return
    }
    // Provider replies arrive in later host invocations. Do not hold this
    // invocation open while waiting for a subscription or RPC response.
    void load(input)
  }

  function act(session: Session, interrupt: boolean) {
    const client = provider
    const draft = drafts.get(session.id)
    if (
      !client ||
      !draft ||
      sending.value ||
      phase.value !== 'online' ||
      !visible ||
      session.id !== target.value?.id
    )
      return
    const text = draft.value
    if (!interrupt && !text.trim()) return
    menu.value = null
    notice.value = ''
    sending.value = true
    const action = interrupt ? client.interrupt(session.id) : client.send(session.id, text)
    void action
      .then(
        () => {
          if (provider !== client) return
          if (!interrupt && draft.value === text) draft.value = ''
          page.value = 0
        },
        () => {
          if (provider === client) notice.value = 'Delivery unconfirmed. Check output before retrying.'
        },
      )
      .finally(() => {
        if (provider === client) sending.value = false
      })
  }

  instance.onViewChange((view) => {
    if (view.size) frame.value = { width: Math.floor(view.size.width), height: Math.floor(view.size.height) }
    if (visible === view.visible) return
    visible = view.visible
    if (!visible) stopFollowing()
    else if (target.value && phase.value === 'online') follow(target.value)
  })
  instance.onClose(() => {
    closed = true
    disconnect()
  })

  return () => {
    const w = Math.max(240, Math.min(4096, frame.value.width))
    const h = Math.max(320, Math.min(4096, frame.value.height))
    const rail = w >= 560 ? Math.min(232, Math.round(w * 0.31)) : 0
    const width = w - rail
    const color = dark.value
      ? { rail: '#202329', bg: '#191c21', muted: '#b0bbc6', bubble: '#194c50', accent: '#71d8c9' }
      : { rail: '#f2f5f6', bg: '#ffffff', muted: '#576671', bubble: '#dcf4ef', accent: '#086c61' }
    const note = (content: string, accent = false) =>
      ui.text({ content, color: accent ? color.accent : color.muted, size: 12, lineHeight: 17 })
    const sourceButtons = () =>
      providers.map((p) =>
        button(
          p.name,
          () => {
            if (p.id !== source.value.id) {
              disconnect()
              source.value = p
            }
          },
          p === source.value ? 'secondary' : 'ghost',
        ),
      )
    const current = target.value
    const terminal = source.value.kind === 'terminal'
    if (phase.value !== 'online') {
      const loading = phase.value === 'connecting'
      return ui.column({ height: h, main: 'center', cross: 'center', background: color.bg }, [
        ui.column({ gap: 14, padding: 14, width: Math.min(396, w - 16) }, [
          ...(providers.length > 1 ? [row(...sourceButtons())] : []),
          ui.text({ content: source.value.name, size: 23, weight: 600 }),
          note(
            terminal
              ? 'View local terminal sessions. Sending input can run commands.'
              : 'Run pi-roam start and paste its local owner link. The link is used once.',
          ),
          ...(loading
            ? [title('Connecting…'), button('Cancel', disconnect)]
            : [
                ...(!terminal
                  ? [
                      ui.input({
                        value: link,
                        placeholder: 'Local sign-in link',
                        onChange: (e) => {
                          link.value = e.value
                        },
                        onSubmit: connect,
                      }),
                    ]
                  : []),
                button(phase.value === 'offline' ? 'Reconnect' : 'Connect', connect, 'primary'),
              ]),
          ...(notice.value ? [note(notice.value)] : []),
        ]),
      ])
    }
    const matching = sessions.value.filter((s) =>
      (s.title + ' ' + (s.subtitle ?? '')).toLowerCase().includes(filter.value.toLowerCase()),
    )
    const list = (size: number) =>
      ui.column({ width: size, height: h, background: color.rail, gap: 10, padding: 10 }, [
        row(title(source.value.name), button('Refresh', connect)),
        ui.searchField({
          value: filter,
          placeholder: 'Find a session',
          onChange: (e) => {
            filter.value = e.value
          },
        }),
        ui.column({ height: Math.max(80, h - 164) }, [
          ui.scroll(
            ui.column([
              ui.tabList({
                items: matching.slice(0, 64).map((s) => ({
                  id: s.id,
                  label: short(s.title, 22),
                  icon: terminal ? 'terminal' : 'message-circle',
                })),
                ...(current && matching.slice(0, 64).includes(current) ? { selected: current.id } : {}),
                emptyLabel: 'No sessions found',
                onSelect: (id) => {
                  const item = matching.find((s) => s.id === id)
                  if (item) select(item)
                },
              }),
              ...(matching.length > 64 ? [note('Filter to find more sessions.')] : []),
            ]),
          ),
        ]),
        button(rail ? 'Disconnect' : 'Back', () => {
          if (rail) disconnect()
          else menu.value = null
        }),
      ])
    if (!rail && menu.value === 'list') return list(w)
    const header = row(
      ...(!rail
        ? [
            button('Sessions', () => {
              menu.value = 'list'
            }),
          ]
        : []),
      title(short(current?.title ?? source.value.name, Math.max(6, Math.floor((width - 180) / 9)))),
      button('Options', () => {
        menu.value = menu.value ? null : 'options'
      }),
    )
    let body: UiTree[]
    if (menu.value === 'options') {
      body = [button('Refresh sessions', connect), ...(!rail ? [button('Disconnect', disconnect)] : [])]
    } else if (!current) {
      body = [
        title(sessions.value.length ? 'Select a session' : 'No active sessions'),
        note(notice.value || 'Start a session in ' + source.value.name + ', then refresh.'),
        button('Refresh sessions', connect),
      ]
    } else if (menu.value === 'stop') {
      body = [
        title('Interrupt ' + short(current.title, 24) + '?'),
        row(
          button('Cancel', () => {
            menu.value = null
          }),
          button('Interrupt now', () => act(current, true), 'destructive'),
        ),
      ]
    } else {
      const draft = drafts.get(current.id)!
      const { rows, more } = history(entries.value, page.value)
      const transcript = rows.map((entry) => {
        if (entry.role === 'terminal')
          return ui.text({ content: entry.text, size: 13, mono: true, lineHeight: 18 })
        const mine = entry.role === 'user'
        return ui.column(
          { gap: 4, padding: 10, background: mine ? color.bubble : color.rail, cornerRadius: 10 },
          [
            note(mine ? 'You' : entry.role === 'assistant' ? 'Pi' : entry.role, true),
            ui.text({ content: entry.text, mono: entry.role === 'tool', size: 14, lineHeight: 21 }),
          ],
        )
      })
      const send = () => act(current, false)
      body = [
        row(
          ...(more
            ? [
                button('Earlier', () => {
                  page.value++
                }),
              ]
            : []),
          ...(page.value
            ? [
                button('Newer', () => {
                  page.value--
                }),
              ]
            : [note(terminal ? 'Terminal output' : 'Conversation', true)]),
          button('Stop', () => {
            menu.value = 'stop'
          }),
        ),
        ui.column({ height: Math.max(70, h - 210) }, [
          ui.scroll(
            ui.column(
              { gap: 10, width: width - 36 },
              transcript.length ? transcript : [note('Waiting for output…')],
            ),
          ),
        ]),
        row(
          ui.column({ width: Math.max(90, width - 112) }, [
            ui.input({
              value: draft,
              placeholder: terminal ? 'Send terminal input' : 'Message Pi',
              onChange: (e) => {
                draft.value = e.value
              },
              onSubmit: send,
            }),
          ]),
          button('Send', send, 'primary', 'send-' + current.id),
        ),
        note(
          sending.value
            ? 'Sending…'
            : notice.value || (terminal ? 'Enter runs input in the selected terminal.' : 'Enter to send'),
        ),
      ]
    }
    return ui.row({ width: w, height: h }, [
      ...(rail ? [list(rail)] : []),
      ui.column({ width, height: h, padding: 12, gap: 10, background: color.bg }, [header, ...body]),
    ])
  }
}

export function registerClient(name: string, providers: Registration[]) {
  const agents = new Agents()
  providers.forEach((provider) => agents.registerProvider(provider))
  const dark = logseq.state(false)
  async function theme() {
    const host = await logseq.App.getHostInfo()
    dark.value = (host.preferences as { themeMode?: string })?.themeMode === 'dark'
  }
  void logseq.ready(async () => {
    await theme()
    await logseq.App.onThemeModeChanged(theme)
    await logseq.UI.paneFactory({ key: 'sessions', title: name }, (instance) =>
      pane(instance, agents.list(), dark),
    )
  })
}
