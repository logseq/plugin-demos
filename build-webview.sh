#!/bin/sh
# Build the webview-island plugins (excalidraw, tldraw) into
# <plugin>/dist/index.html single-file artifacts. Copy the dist trees
# into the logseq app's static/plugins/<id>/ directory to stage them.
set -eu
cd "$(dirname "$0")"
for plugin in excalidraw tldraw; do
  if [ -d excalidraw/node_modules ] && [ "$plugin" = excalidraw ]; then
    mkdir -p excalidraw/src/fonts
    cp excalidraw/node_modules/@excalidraw/excalidraw/dist/prod/fonts/*/*.woff2 excalidraw/src/fonts/ 2>/dev/null || true
  fi
  (cd "$plugin" && npm install --no-audit --no-fund && npx vite build)
  # dist is the complete artifact — the manifest travels with it so any
  # packaging path (not just the logseq stage script) gets the plugin's
  # asset type and slash command declarations
  cp "$plugin/manifest.json" "$plugin/dist/manifest.json"
done
echo "built: excalidraw/dist tldraw/dist"
