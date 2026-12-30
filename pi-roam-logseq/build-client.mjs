import { build } from 'esbuild'
import { chmod } from 'node:fs/promises'

if (/\s/.test(process.execPath))
  throw Error('Install Node at a path without whitespace for the executable shebang.')
const outfile = 'dist/pi-roam-client.mjs'
await build({
  stdin: {
    contents: "import { runStdio } from './adapter.ts'; await runStdio()",
    resolveDir: process.cwd(),
  },
  outfile,
  platform: 'node',
  format: 'esm',
  target: 'node26',
  bundle: true,
  banner: {
    js:
      '#!' +
      process.execPath +
      "\nimport { createRequire as makeRequire } from 'node:module'; const require = makeRequire(import.meta.url)",
  },
})
await chmod(outfile, 0o755)
