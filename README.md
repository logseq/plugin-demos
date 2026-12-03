# Logseq portable plugin demos

Reference plugins for the portable cross-platform plugin runtime
(see the plugin system ADR in logseq/logseq, `refactor/lui` branch).
Every plugin here is a single-artifact QuickJS plugin: it runs in the
native desktop app today, and the same artifact is designed to run in
the web app (WASM runtime) and mobile without repackaging.

## Layout

One directory per plugin, each self-contained:

```
<plugin>/
  manifest.json   — id, name, version, main, capabilities
  main.ts         — plugin source against the portable SDK surface
```

Plugins use only the portable `logseq` SDK surface (`logseq.Editor`,
`logseq.DB`, `logseq.UI`, `logseq.Commands`, `logseq.Settings`). No DOM,
no CSS injection, no iframe APIs.

## Building

The portable SDK lives in logseq/logseq `libs/` (`build:quickjs` webpack
target). To build a plugin:

```
pnpm --dir <logseq>/libs run build:quickjs \
  --env plugin=<this-repo>/<plugin>/main.ts \
  --env output=<plugin>/main.mjs
```

Installation in the native app: place `manifest.json` + the built
`main.mjs` in the plugin package directory, or install from a URL
serving both files.

## Plugins

- `hello-panel` — exercises the full vertical slice: panel surface,
  declarative tree with live updates, editor command, settings schema
  with typed reads/writes.
