#!/bin/sh
# Build the webview-island plugins (excalidraw, tldraw) into
# <plugin>/dist/index.html single-file artifacts. Copy the dist trees
# into the logseq app's static/plugins/<id>/ directory to stage them.
set -eu
cd "$(dirname "$0")"
for plugin in excalidraw tldraw; do
  (cd "$plugin" && npm install --no-audit --no-fund && npx vite build)
done
echo "built: excalidraw/dist tldraw/dist"
