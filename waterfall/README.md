# Waterfall

Open the **Waterfall** pane in the native app. Resize the pane, use **Expand first note** to change its measured height, and compare **Use single column** with **Use waterfall**. The twelve field notes are local samples. The plugin requests `editor-command` to register its pane and layout. It makes no graph or network requests.

Install `manifest.json` and `main.mjs` together in a plugin package directory. The measured layout requires [Logseq's QuickJS layout API](https://github.com/logseq/logseq/pull/16159) on `refactor/lui`. If either the SDK or the host lacks `UI.registerLayout`, the pane wraps cards into a grid. Both modes support a single column and a search field for times, titles and note text.

## How it works

1. [main.ts](main.ts) registers `shortest` and attaches it to a regular `ui.column`.
2. [placement.mjs](placement.mjs) divides the available content width into one to four tracks, with 12 logical pixels between tracks. A new track fits at 436, 660 and 884 logical pixels.
3. The host measures each card at its allocated width. The plugin places the next card in the shortest track, choosing the leftmost on ties. The host draws the original controls.

## Rebuild and test

Run from the repository root with a Logseq checkout containing the API above.

```sh
npm ci
cd waterfall
LOGSEQ_LIBS=/path/to/logseq/libs ../node_modules/.bin/vite build
node --test *.test.mjs
```
