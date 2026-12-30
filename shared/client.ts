import { logseq, ui } from '@logseq/libs'
import type { ButtonVariant, PaneInstance, StateRef, UiTree } from '@logseq/libs'
import { Agents, type Entry, type Provider, type Registration, type Session } from './agents'

const short = (text: string, limit: number) => {
  const points = Array.from(text)
  return points.length > limit ? points.slice(0, limit - 1).join('') + '…' : text
}
const button = (label: string, action: () => void, variant: ButtonVariant = 'ghost', key = label) =>
  ui.button({ label, onPress: action, variant, actionKey: key })
const row = (...nodes: UiTree[]) => ui.row({ gap: 6, main: 'space-between', cross: 'center', flexWrap: true }, nodes)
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

const icon = (label: string, icon: string, onPress: () => void) =>
  ui.button({ label, icon, onPress, variant: 'ghost', actionKey: label })

function sessionName(s: Session, limit: number, terminal: boolean) {
  const name = s.title.trim().replace(/\s+/g, ' ')
  const points = Array.from(terminal ? name.split(' · ').pop() || name : name)
  const suffix = terminal ? ' #' + s.id.replace(/^block:/, '').slice(-5) : ''
  const room = Math.max(4, limit - suffix.length)
  return (points.length <= room ? points.join('') : '…' + points.slice(1 - room).join('')) + suffix
}

function timeLabel(ms: number) {
  const d = new Date(ms)
  return d.toDateString() === new Date().toDateString()
    ? [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':')
    : d.getMonth() + 1 + '/' + d.getDate()
}

function pane(instance: PaneInstance, providers: Registration[], dark: StateRef<boolean>) {
  const source = logseq.state(providers[0])
  const views = providers.map((p) => client(p, providers, dark, switchTo))
  let shown = true
  const active = () => views[providers.indexOf(source.value)]
  function switchTo(next: Registration) {
    if (source.value === next || active().busy()) return
    active().show(false)
    source.value = next
    active().show(shown)
  }
  instance.onViewChange((view) => {
    if (view.size) for (const client of views) client.resize(view.size.width, view.size.height)
    shown = view.visible
    active().show(shown)
  })
  instance.onClose(() => views.forEach((v) => v.close()))
  return () => {
    const current = active()
    const other = views.find(view => view !== current && view.hasDraft())
    return current.render(other?.name)
  }
}

function client(
  source: Registration,
  providers: Registration[],
  dark: StateRef<boolean>,
  switchTo: (p: Registration) => void,
) {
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
  const menu = logseq.state<'list' | 'stop' | 'options' | 'lines' | null>(null)
  const collapsed = logseq.state(false)
  const endToken = logseq.state(0)
  const listPage = logseq.state(0)
  const previews = new Map<string, { text: string; seen: number }>()
  let reading: Entry[] | undefined
  function latest() {
    page.value = 0
    reading = undefined
    endToken.value++
  }
  const drafts = new Map<string, StateRef<string>>()
  let provider: Provider | undefined
  let unsubscribe: (() => void) | undefined
  let generation = 0,
    selection = 0
  let visible = source === providers[0]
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
    previews.clear()
    reading = undefined
    listPage.value = 0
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
        : source.kind === 'terminal'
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
          const last = rows[rows.length - 1]
          const text = last?.text.trimEnd().split('\n').pop()?.trim()
          if (text) previews.set(session.id, { text: short(text, 64), seen: Date.now() })
          else previews.delete(session.id)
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
    if (sending.value || !provider || !visible) return
    target.value = session
    entries.value = []
    notice.value = ''
    menu.value = null
    latest()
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
      const client = provider ?? (await source.connect(input))
      if (token !== generation) {
        client.close()
        return
      }
      provider = client
      const items = await client.listSessions()
      if (token !== generation) return
      const ids = new Set(items.map((s) => s.id))
      for (const id of drafts.keys())
        if (!ids.has(id)) {
          drafts.delete(id)
          previews.delete(id)
        }
      listPage.value = 0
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
    if (source.kind === 'chat' && !input && !provider) {
      notice.value = 'Paste a local Pi Roam sign-in link.'
      return
    }
    // Provider replies arrive in later host invocations. Do not hold this
    // invocation open while waiting for a subscription or RPC response.
    void load(input)
  }

  function act(session: Session, interrupt: boolean, confirmed = false) {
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
    if (!interrupt && (!text.trim() || menu.value === 'stop')) return
    if (!interrupt && source.kind === 'terminal') {
      if (/[\x00-\x09\x0b-\x1f\x7f-\x9f]/.test(text) || text.split('\n').length > 16) {
        notice.value = 'Use up to 16 terminal lines without control characters.'
        return
      }
      if (text.includes('\n') && !confirmed) {
        menu.value = 'lines'
        return
      }
    }
    menu.value = null
    notice.value = ''
    sending.value = true
    const action = interrupt ? client.interrupt(session.id) : client.send(session.id, text)
    void action
      .then(
        () => {
          if (provider !== client) return
          if (!interrupt && draft.value === text) draft.value = ''
          if (!interrupt) latest()
        },
        () => {
          if (provider === client) notice.value = 'Delivery unconfirmed. Check output before retrying.'
        },
      )
      .finally(() => {
        if (provider === client) sending.value = false
      })
  }

  function show(next: boolean) {
    if (visible === next || closed) return
    visible = next
    if (!visible) {
      stopFollowing()
      menu.value = null
      link.value = ''
    } else if (target.value && phase.value === 'online') follow(target.value)
  }
  function render(otherDraft?: string) {
    const w = Math.max(240, Math.min(4096, frame.value.width))
    const h = Math.max(320, Math.min(4096, frame.value.height))
    const rail = w >= 560 && !collapsed.value ? Math.min(252, Math.round(w * 0.34)) : 0
    const width = w - rail
    const color = dark.value
      ? { rail: '#202329', bg: '#191c21', muted: '#b0bbc6', bubble: '#194c50', accent: '#71d8c9' }
      : { rail: '#f2f5f6', bg: '#ffffff', muted: '#576671', bubble: '#dcf4ef', accent: '#086c61' }
    const note = (content: string, accent = false) =>
      ui.text({ content, color: accent ? color.accent : color.muted, size: 12, lineHeight: 17 })
    const sourceButtons = () =>
      providers.map((p) => button(p.name, () => switchTo(p), p === source ? 'secondary' : 'ghost'))
    const current = target.value
    const terminal = source.kind === 'terminal'
    if (phase.value !== 'online') {
      const loading = phase.value === 'connecting'
      return ui.column({ height: h, main: 'center', cross: 'center', background: color.bg }, [
        ui.column({ gap: 14, padding: 14, width: Math.min(396, w - 16) }, [
          ...(providers.length > 1 ? [row(...sourceButtons())] : []),
          ui.text({ content: source.name, size: 23, weight: 600 }),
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
          note(notice.value || (otherDraft ? otherDraft + ' draft in this pane' : ''), Boolean(otherDraft && !notice.value)),
        ]),
      ])
    }
    const query = filter.value.trim().toLowerCase()
    const matching = sessions.value.filter((s) =>
      [s.title, s.subtitle, s.id].join(' ').toLowerCase().includes(query),
    )

    const list = (size: number) => {
      const offset = listPage.value * 12
      const limit = Math.floor((size - 35) / 8)
      const items = matching.slice(offset, offset + 12)
      return ui.column({ width: size, height: h, background: color.rail, gap: 8, padding: 10 }, [
        row(
          ...(providers.length > 1 ? sourceButtons() : [title(source.name)]),
          icon('Refresh', 'refresh', connect),
        ),
        ui.searchField({
          value: filter,
          placeholder: 'Find a session',
          onChange: (e) => {
            filter.value = e.value
            listPage.value = 0
          },
        }),
        ui.viewport(
          ui.column({ gap: 4 }, [
            ...items.map((s) => {
              const active = s.id === current?.id
              const preview = previews.get(s.id)
              const when = s.updatedAt || preview?.seen
              const hasDraft = !active && Boolean(drafts.get(s.id)?.value.trim())
              const status = active ? 'Live' : hasDraft ? 'Draft' : s.status || (preview ? 'Viewed' : 'Available')
              const label = sessionName(s, limit, terminal)
              return ui.button({
                label,
                actionKey: 'session-' + s.id,
                variant: 'ghost',
                onPress: () => select(s),
                children: [
                  ui.column(
                    {
                      padding: 8,
                      gap: 3,
                      width: size - 22,
                      cornerRadius: 8,
                      background: active ? color.bubble : color.rail,
                    },
                    [
                      ui.text({ content: label, size: 13, weight: 600 }),
                      note(
                        short(
                          preview?.text ||
                            (terminal
                              ? s.title.split(' · ').slice(0, -1).join(' · ') || s.subtitle || 'Open terminal'
                              : s.subtitle || 'Open conversation'),
                          limit + 1,
                        ),
                      ),
                      note(status + (when ? ' · ' + timeLabel(when) : ''), active || hasDraft),
                    ],
                  ),
                ],
              })
            }),
            ...(!items.length && query
              ? [
                  note('No matching sessions'),
                  button('Clear search', () => { filter.value = ''; listPage.value = 0 }, 'outline'),
                ]
              : []),
            ...(!sessions.value.length && !query ? [note('Start a session, then refresh.')] : []),
            ...(matching.length > 12
              ? [
                  note(`${offset + 1}–${offset + items.length} of ${matching.length}`),
                  row(
                    ...(offset
                      ? [
                          button('Previous', () => {
                            listPage.value--
                          }),
                        ]
                      : []),
                    ...(offset + 12 < matching.length
                      ? [
                          button('Next', () => {
                            listPage.value++
                          }),
                        ]
                      : []),
                  ),
                ]
              : []),
          ]),
          { anchor: 'start', resetToken: listPage.value },
        ),
        row(
          button('Disconnect', disconnect),
          ...(!rail
            ? [
                button('Back', () => {
                  menu.value = null
                }),
              ]
            : []),
        ),
      ])
    }
    if (!rail && menu.value === 'list') return list(w)
    const compact = width < 350
    const label = current
      ? sessionName(current, Math.floor((width - (compact ? 128 : 197)) / 9), terminal)
      : source.name
    const header = row(
      icon(
        rail ? 'Hide sessions' : 'Sessions',
        rail ? 'layout-sidebar-left-collapse' : 'layout-sidebar-left-expand',
        () => {
          menu.value = !rail && w < 560 ? 'list' : null
          collapsed.value = Boolean(rail)
        },
      ),
      title(label),
      ...(current
        ? [
            ...(!compact ? [icon('Latest', 'arrow-down', latest)] : []),
            icon('Stop', 'player-stop', () => {
              menu.value = 'stop'
            }),
          ]
        : []),
      icon('Options', 'dots', () => {
        menu.value = menu.value === 'options' ? null : 'options'
      }),
    )
    const body: UiTree[] = [header]
    if (menu.value === 'options') {
      if (!rail && providers.length > 1) body.push(row(...sourceButtons()))
      body.push(
        ...(compact && current
          ? [
              button('Latest', () => {
                menu.value = null
                latest()
              }),
            ]
          : []),
        row(button('Refresh sessions', connect), ...(!rail ? [button('Disconnect', disconnect)] : [])),
      )
    }
    if (!current) {
      body.push(
        title(sessions.value.length ? 'Select a session' : 'No active sessions'),
        note(notice.value || 'Start a session in ' + source.name + ', then refresh.'),
        button('Refresh', connect, 'primary', 'reload'),
      )
    } else {
      const draft = drafts.get(current.id)!
      const live = entries.value
      const { rows, more } = history(reading ?? live, page.value)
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
      if (!transcript.length) transcript.push(note('Waiting for output…'))
      if (more)
        transcript.unshift(
          button('Earlier', () => {
            reading ??= entries.value
            page.value++
            endToken.value++
          }),
        )
      if (page.value)
        transcript.push(
          note(reading !== live ? 'New output · History paused' : 'History paused', reading !== live),
          row(
            button('Newer', () => {
              if (page.value === 1) latest()
              else {
                page.value--
                endToken.value++
              }
            }),
            button('Jump to latest', latest),
          ),
        )
      body.push(
        ui.viewport(ui.column({ width: width - 36, gap: 10 }, transcript), {
          anchor: 'end',
          resetToken: endToken.value,
        }),
      )
      const interrupt = menu.value === 'stop'
      if (interrupt || menu.value === 'lines') {
        body.push(
          ui.column({ padding: 8, background: color.rail, cornerRadius: 8 }, [
            note(
              (interrupt
                ? terminal
                  ? 'Send Ctrl+C to '
                  : 'Interrupt '
                : 'Run ' + draft.value.split('\n').length + ' lines in ') +
                sessionName(current, Math.floor((width - 150) / 8), terminal) +
                '?',
            ),
            row(
              button('Cancel', () => {
                menu.value = null
              }),
              button(
                interrupt ? 'Interrupt now' : 'Run lines',
                () => act(current, interrupt, true),
                'destructive',
                (interrupt ? 'stop-' : 'lines-') + current.id,
              ),
            ),
          ]),
        )
      }
      const send = () => act(current, false)
      body.push(
        row(
          ui.column({ width: Math.max(90, width - 90) }, [
            ui.input({
              value: draft,
              multiline: true,
              placeholder: terminal ? 'Send terminal input' : 'Message Pi',
              onChange: (e) => {
                if (menu.value === 'lines') menu.value = null
                notice.value = ''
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
            : notice.value ||
                (terminal ? 'Enter runs input' : 'Enter sends') + ' · Shift+Enter for a new line' +
                (otherDraft ? ' · ' + otherDraft + ' draft in this pane' : ''),
        ),
      )
    }
    return ui.row({ width: w, height: h }, [
      ...(rail ? [list(rail)] : []),
      ui.column({ width, height: h, padding: 12, gap: 8, background: color.bg }, body),
    ])
  }
  return {
    name: source.name,
    hasDraft: () => Array.from(drafts.values()).some(draft => draft.value.trim()),
    render,
    show,
    busy: () => sending.value || phase.value === 'connecting',
    resize: (width: number, height: number) => {
      frame.value = { width: Math.floor(width), height: Math.floor(height) }
    },
    close: () => {
      closed = true
      disconnect()
    },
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
