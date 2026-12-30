import { createHash } from 'node:crypto'
import {
  accessSync,
  constants,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const { values, positionals } = parseArgs({
  options: {
    approve: { type: 'boolean' },
    rex: { type: 'string' },
  },
  allowPositionals: true,
})
const [id] = positionals
if (positionals.length !== 1 || !['rex-logseq', 'pi-roam-logseq', 'logseq-agents'].includes(id))
  throw Error('Choose rex-logseq, pi-roam-logseq or logseq-agents.')
const repo = fileURLToPath(new URL('../', import.meta.url))
const home = join(homedir(), '.logseq')
const policy = join(home, 'local-services.json')
const manifest = readFileSync(join(repo, id, 'manifest.json'))
const bundle = readFileSync(join(repo, id, 'main.mjs'))
const digest = (data) => createHash('sha256').update(data).digest('hex')
const commands = {}
let helper
if (id !== 'pi-roam-logseq') {
  const path = values.rex ?? '/Applications/Rex.app/Contents/Helpers/Rex Server.rex/Contents/MacOS/rex'
  if (!isAbsolute(path)) throw Error('Set --rex to the absolute path of the Rex CLI.')
  accessSync(path, constants.X_OK)
  commands['rex-capture'] = {
    path,
    args: [['capture', '-b', '$id', '--trim', '--unwrap']],
    stdoutTailBytes: 24000,
  }
  commands.rex = {
    path,
    args: [
      ['ls', '--json'],
      ['block', 'ls', '-s', '$id', '--json'],
      ['events', '-s', '$id', '--json'],
      ['send', '-b', '$id', '--', '$text'],
      ['send-key', '-b', '$id', 'enter'],
      ['send-key', '-b', '$id', 'ctrl+c'],
    ],
  }
}
if (id !== 'rex-logseq') {
  const built = join(repo, 'pi-roam-logseq/dist/pi-roam-client.mjs')
  if (!existsSync(built)) throw Error('Build the Pi Roam client before installing.')
  helper = readFileSync(built)
  const path = join(home, 'local-services', 'pi-roam-' + digest(helper) + '.mjs')
  commands['pi-roam-client'] = { path, args: [[]] }
}
const approval = { sha256: digest(bundle), commands }
console.log(JSON.stringify({ [id]: approval }, null, 2))
if (commands.rex) console.log('Rex input can run commands with the terminal user’s permissions.')
if (helper) console.log('The Pi client can read, send and interrupt conversations using your local sign-in.')
if (!values.approve) {
  console.log('Preview only. Run again with --approve to install this bundle and grant the listed access.')
} else {
  const policies = existsSync(policy) ? JSON.parse(readFileSync(policy, 'utf8')) : {}
  if (!policies || typeof policies !== 'object' || Array.isArray(policies))
    throw Error('Invalid local service approvals')
  function save(path, contents, mode = 0o600) {
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 })
    const temp = path + '.' + process.pid + '.tmp'
    writeFileSync(temp, contents, { mode, flag: 'wx' })
    renameSync(temp, path)
  }
  if (helper) save(commands['pi-roam-client'].path, helper, 0o700)
  save(join(home, 'plugins', id, 'main.mjs'), bundle)
  save(join(home, 'plugins', id, 'manifest.json'), manifest)
  save(policy, JSON.stringify({ ...policies, [id]: approval }, null, 2) + '\n')
  console.log('Installed ' + id + '. Reload plugins in Logseq Native.')
}
