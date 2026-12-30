import { logseq, ui, type UiTree } from '@logseq/libs'

/* A block-oriented notebook bridge. The portable runtime deliberately has no
   subprocess or WebAssembly API, so execution is delegated to an explicit
   loopback service instead of pretending that partial in-plugin interpreters
   are full Python/Clojure/OCaml runtimes. */

type Language = 'python' | 'clojure' | 'ocaml'

type Execution = {
  ok?: boolean
  error?: string
  stdout?: string
  stderr?: string
  exitCode?: number
  durationMs?: number
  stdoutTruncated?: boolean
  stderrTruncated?: boolean
}

const TEXT = '#e2e8f0'
const MUTED = '#94a3b8'
const SURFACE = '#0f172a'
const BORDER = '#334155'

const examples: Record<Language, string> = {
  python: 'total = sum(range(1, 11))\nprint(f"sum 1..10 = {total}")\nprint({"language": "python", "rows": 3})',
  clojure: '(println "Hello from Clojure")\n(reduce + (range 1 11))',
  ocaml: 'print_endline "Hello from OCaml";;\nList.fold_left (+) 0 [1; 2; 3; 4];;',
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function clip(value: string, length: number): string {
  const chars = Array.from(value)
  return chars.length > length ? `${chars.slice(0, length - 1).join('')}…` : value
}

function utf8Bytes(value: string): number {
  let total = 0
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0
    total += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4
  }
  return total
}

function preferenceTheme(payload: Record<string, unknown>): 'light' | 'dark' | null {
  const preferences = payload?.preferences as Record<string, unknown> | undefined
  const mode = preferences?.themeMode ?? payload?.themeMode ?? payload?.mode
  return mode === 'dark' || mode === 'light' ? mode : null
}

function extraction(content: string): { code: string; language: Language | null } {
  const lines = content.split(/\r?\n/)
  for (let start = 0; start < lines.length; start++) {
    const opener = lines[start].match(/^[ \t]{0,3}(`{3,})([A-Za-z0-9_-]+)?[ \t]*$/)
    if (!opener) continue
    const closing = new RegExp('^[ \\t]{0,3}`{' + opener[1].length + ',}[ \\t]*$')
    for (let end = start + 1; end < lines.length; end++) {
      if (!closing.test(lines[end])) continue
      const label = (opener[2] || '').toLowerCase()
      const language = label === 'python' || label === 'py'
        ? 'python'
        : label === 'clojure' || label === 'clj' || label === 'cljs'
          ? 'clojure'
          : label === 'ocaml' || label === 'ml'
            ? 'ocaml'
            : null
      return { code: lines.slice(start + 1, end).join('\n').trim(), language }
    }
  }
  return { code: content.trim(), language: null }
}

function formatExecution(result: Execution): string {
  const parts: string[] = []
  if (text(result.error)) parts.push(`error\n${text(result.error)}`)
  if (text(result.stdout)) parts.push(`stdout\n${text(result.stdout)}`)
  if (text(result.stderr)) parts.push(`stderr\n${text(result.stderr)}`)
  if (result.stdoutTruncated || result.stderrTruncated) parts.push('output truncated by executor to fit the portable bridge')
  if (!parts.length) parts.push('(no output)')
  if (typeof result.exitCode === 'number') parts.push(`exit code ${result.exitCode}`)
  return clip(parts.join('\n\n'), 1800)
}

void logseq.ready(async () => {
  await logseq.useSettingsSchema([
    {
      key: 'executorUrl',
      type: 'string',
      title: 'Local executor URL',
      default: 'http://127.0.0.1:8789',
      description: 'Loopback executor service URL. Start executor_server.py before running code.',
    },
    {
      key: 'executorToken',
      type: 'string',
      title: 'Executor shared token',
      default: '',
      description: 'Shared token required by executor_server.py. Start the executor with LANGUAGE_REPL_TOKEN and copy the same value here.',
    },
  ])

  const source = logseq.state('')
  const sourceLabel = logseq.state('No source loaded')
  const sourceUuid = logseq.state('')
  let example = false
  const language = logseq.state<Language>('python')
  const output = logseq.state('')
  const outputOk = logseq.state(false)
  const resultLanguage = logseq.state<Language | null>(null)
  const hasOutput = logseq.state(false)
  const running = logseq.state(false)
  const status = logseq.state('Load the current block or insert an example, then run it.')
  const themeMode = logseq.state<'light' | 'dark'>('light')

  function ink(): string {
    return themeMode.value === 'dark' ? TEXT : '#0f172a'
  }

  function soft(): string {
    return themeMode.value === 'dark' ? MUTED : '#475569'
  }

  function line(): string {
    return themeMode.value === 'dark' ? BORDER : '#cbd5e1'
  }

  function danger(): string {
    return themeMode.value === 'dark' ? '#fca5a5' : '#dc2626'
  }

  function cardSurface(): string {
    return themeMode.value === 'dark' ? SURFACE : '#f8fafc'
  }

  function codeSurface(): string {
    return themeMode.value === 'dark' ? '#020617' : '#eef2f7'
  }

  function codeInk(): string {
    return themeMode.value === 'dark' ? TEXT : '#1e293b'
  }

  function labeledButton(label: string, onPress: () => void, variant: 'primary' | 'outline' | 'ghost' = 'outline', accessibilityLabel = label): UiTree {
    return ui.button({
      label: accessibilityLabel,
      variant,
      onPress,
      children: [
        ui.row({ paddingHorizontal: 12, paddingVertical: 8, main: 'center', cross: 'center' }, [
          ui.text({ content: label, size: 13, weight: variant === 'primary' ? 650 : 550 }),
        ]),
      ],
    })
  }

  async function executorConfig(): Promise<{ base: string; token: string }> {
    const settings = await logseq.Settings.all()
    return {
      base: (text(settings.executorUrl).trim() || 'http://127.0.0.1:8789').replace(/\/+$/, ''),
      token: text(settings.executorToken).trim(),
    }
  }

  function clearResultState(): void {
    output.value = ''
    outputOk.value = false
    hasOutput.value = false
    resultLanguage.value = null
  }

  function findCodeBlock(blocks: any[]): any | null {
    for (const block of blocks ?? []) {
      const parsed = extraction(text(block?.content ?? block?.title))
      if (parsed.language) return block
      const child = findCodeBlock(block?.children ?? [])
      if (child) return child
    }
    return null
  }

  async function loadCurrentBlock(): Promise<void> {
    if (running.value) return
    try {
      let block = await logseq.Editor.getCurrentBlock() as any
      let fallbackUsed = false
      if (!text(block?.content ?? block?.title).trim()) {
        const tree = await logseq.Editor.getCurrentPageBlocksTree() as any[]
        block = findCodeBlock(tree)
        fallbackUsed = true
      }
      const content = text(block?.content ?? block?.title).trim()
      if (!content) {
        status.value = 'No focused or page code block was found. Add a fenced code block to the page, then reload.'
        return
      }
      const parsed = extraction(content)
      if (!parsed.code) {
        status.value = 'The selected block does not contain runnable code.'
        return
      }
      clearResultState()
      example = false
      source.value = parsed.code
      sourceUuid.value = text(block?.uuid)
      if (parsed.language) language.value = parsed.language
      sourceLabel.value = `${fallbackUsed ? 'Page code block' : 'Current block'}${parsed.language ? ` · detected ${parsed.language}` : ' · plain text'}`
      status.value = 'Source loaded. Choose a language and run it.'
    } catch (error) {
      status.value = error instanceof Error ? error.message : String(error)
    }
  }

  function loadExample(): void {
    if (running.value) return
    example = true
    source.value = examples[language.value]
    sourceUuid.value = ''
    sourceLabel.value = `${language.value[0].toUpperCase()}${language.value.slice(1)} example`
    clearResultState()
    status.value = 'Example loaded. Run it or choose another language.'
  }

  async function run(): Promise<void> {
    if (running.value) return
    if (!source.value.trim()) {
      status.value = 'There is no source to run.'
      return
    }
    const runLanguage = language.value
    if (utf8Bytes(source.value) > 8 * 1024) {
      status.value = 'Source exceeds the executor snippet limit of 8 KiB. Split it into smaller snippets.'
      return
    }
    const requestBody = JSON.stringify({ language: runLanguage, code: source.value })
    if (utf8Bytes(requestBody) > 24 * 1024) {
      status.value = 'Source is too large for the portable network bridge. Split it into smaller snippets.'
      return
    }
    running.value = true
    clearResultState()
    status.value = `Running ${runLanguage}…`
    try {
      const { base, token } = await executorConfig()
      if (!token) {
        status.value = 'Set the shared token in plugin settings before running code.'
        return
      }
      const response = await logseq.Network.fetch({
        url: `${base}/execute`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Language-REPL-Token': token },
        body: requestBody,
      })
      let payload: Execution = {}
      try {
        payload = response.body ? JSON.parse(response.body) : {}
      } catch {
        payload = { ok: false, error: 'The executor returned invalid JSON.' }
      }
      if (response.status < 200 || response.status >= 300) {
        payload = { ok: false, error: text(payload.error) || `Executor request failed with status ${response.status}.` }
      }
      output.value = formatExecution(payload)
      outputOk.value = payload.ok === true
      hasOutput.value = true
      resultLanguage.value = runLanguage
      status.value = payload.ok
        ? `${runLanguage} finished in ${payload.durationMs ?? 0} ms.`
        : text(payload.error) || `${runLanguage} execution failed.`
    } catch (error) {
      clearResultState()
      status.value = `Executor unavailable or token rejected. Start executor_server.py with LANGUAGE_REPL_TOKEN and configure the same token. ${error instanceof Error ? error.message : String(error)}`
    } finally {
      running.value = false
    }
  }

  async function appendOutput(): Promise<void> {
    if (!hasOutput.value || !outputOk.value || !sourceUuid.value) {
      status.value = 'Only a successful result loaded from a graph block can be appended.'
      return
    }
    try {
      const content = `REPL ${resultLanguage.value ?? language.value} result\n\`\`\`text\n${output.value}\n\`\`\``
      await logseq.Editor.insertBlock(sourceUuid.value, content, { sibling: true })
      status.value = 'Result appended below the source block.'
    } catch (error) {
      status.value = error instanceof Error ? error.message : String(error)
    }
  }

  function languageButton(kind: Language, label: string): UiTree {
    return labeledButton(label, () => {
      if (language.value === kind || running.value) return
      language.value = kind
      if (example) return loadExample()
      clearResultState()
      status.value = `${label} selected.`
    }, language.value === kind ? 'primary' : 'outline', `Use ${label}`)
  }

  function sourceCard(): UiTree {
    return ui.column({ gap: 10, padding: 14, background: cardSurface(), borderColor: line(), borderWidth: 1, cornerRadius: 16 }, [
      ui.row({ main: 'space-between', cross: 'center', flexWrap: true }, [
        ui.text({ content: 'Source', size: 14, weight: 650, color: soft() }),
        ui.text({ content: sourceLabel.value, size: 11, color: soft() }),
      ]),
      ui.column({ height: 126, padding: 12, background: codeSurface(), borderColor: line(), borderWidth: 1, cornerRadius: 12 }, [
        ui.scroll(ui.text({ content: source.value || 'No code loaded.', size: 12, color: source.value ? codeInk() : soft(), mono: true, lineHeight: 17 })),
      ]),
      ui.row({ gap: 8, cross: 'center', flexWrap: true }, [
        labeledButton('Load block', () => void loadCurrentBlock(), 'outline', 'Load current block'),
        labeledButton('Example', loadExample, 'outline', 'Insert example'),
        labeledButton('Clear output', () => {
          clearResultState()
          status.value = 'Output cleared.'
        }, 'outline', 'Clear output'),
      ]),
    ])
  }

  function outputCard(): UiTree {
    const dark = themeMode.value === 'dark'
    const statusColor = running.value
      ? dark ? '#93c5fd' : '#1d4ed8'
      : hasOutput.value
        ? outputOk.value
          ? dark ? '#86efac' : '#15803d'
          : danger()
        : soft()
    return ui.column({ gap: 10, padding: 14, background: cardSurface(), borderColor: line(), borderWidth: 1, cornerRadius: 16 }, [
      ui.row({ main: 'space-between', cross: 'center', flexWrap: true }, [
        ui.text({ content: 'Output', size: 14, weight: 650, color: soft() }),
        ui.text({ content: running.value ? 'running' : hasOutput.value ? outputOk.value ? 'success' : 'error' : 'idle', size: 11, weight: 700, color: statusColor }),
      ]),
      ui.column({ height: 148, padding: 12, background: codeSurface(), borderColor: line(), borderWidth: 1, cornerRadius: 12 }, [
        ui.scroll(ui.text({ content: output.value || 'Run a snippet to see stdout, errors, exit status, and elapsed time here.', size: 12, color: output.value ? codeInk() : soft(), mono: true, lineHeight: 17 })),
      ]),
      ...(hasOutput.value && outputOk.value && sourceUuid.value
        ? [labeledButton('Append result block', () => void appendOutput())]
        : []),
    ])
  }

  try {
    const info = await logseq.App.getHostInfo()
    const mode = preferenceTheme(info)
    if (mode) themeMode.value = mode
  } catch {
    /* Hosts without theme projection keep the light defaults. */
  }
  void logseq.App.onThemeModeChanged((payload: Record<string, unknown>) => {
    const mode = preferenceTheme(payload)
    if (mode) themeMode.value = mode
  })

  await logseq.UI.popup({ key: 'main', title: 'Language REPL', width: 0.56, height: 0.84, chrome: 'framed' }, () => {
    return ui.scroll(ui.column({ gap: 12, padding: 4 }, [
      ui.text({ content: status.value, size: 12, color: status.value.includes('unavailable') || status.value.includes('failed') ? danger() : soft(), lineHeight: 17 }),
      sourceCard(),
      ui.row({ main: 'space-between', cross: 'center', flexWrap: true }, [
        ui.row({ gap: 8, cross: 'center', flexWrap: true }, [
          languageButton('python', 'Python'),
          languageButton('clojure', 'Clojure'),
          languageButton('ocaml', 'OCaml'),
        ]),
        labeledButton(running.value ? 'Running…' : 'Run cell', () => void run(), 'primary', 'Run source'),
      ]),
      outputCard(),
      ui.text({
        content: 'Only run code you trust. The local executor runs it on this computer.',
        size: 11,
        color: soft(),
        lineHeight: 16,
      }),
    ]))
  })

  async function open(): Promise<void> {
    await logseq.UI.setPopupVisible('main', true)
    if (!source.value) void loadCurrentBlock()
  }

  await logseq.App.registerToolbarItem(
    { key: 'language-repl', label: 'Open language REPL', icon: 'terminal' },
    open
  )
  await logseq.App.registerCommandPalette(
    { key: 'language-repl-open', label: 'Language REPL: open runner' },
    open
  )
})
