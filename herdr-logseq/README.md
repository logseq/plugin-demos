# Herdr for Logseq

Keep a Herdr Core conversation beside your notes. Select a live session, follow its output and send a message from the bottom of the pane. Each opening has its own connection and keeps drafts per session in memory. No graph permissions are requested.

## Install

Use the native Logseq desktop build with QuickJS pane factories v3 and network streaming. Tested on macOS with [Logseq 41e4b0ff49](https://github.com/logseq/logseq/commit/41e4b0ff495b96f081680b5240942bb0a5d5f403), Node.js 24 and [Herdr Core](https://github.com/herdrdev/herdr-core) 0.1.23. The separate `hc` executable must be on PATH.

1. Download the **herdr-logseq** artifact from a successful [Herdr client build](https://github.com/logseq/plugin-demos/actions/workflows/herdr-logseq.yml) or build from source below. Extract the archive into a folder called `herdr-logseq`.
2. Copy `manifest.json` and `main.mjs` into `~/.logseq/plugins/herdr-logseq/`. Enable **Herdr** in Plugins. The editor command grant registers the pane. Local network access connects to the bridge.
3. Open a trusted local terminal outside Herdr. From the parent of the extracted folder, run the following commands.

```sh
hc --json ls
node herdr-logseq/bridge.mjs
```

4. In Logseq choose **Open in split**, search for **Herdr**, paste the bridge key and select **Connect**. The input is visible while pairing. Clear the clipboard afterwards.

The bridge starts in read-only mode. Anyone with the key can read live terminal screens and recent history, including connected machines returned by Core. Keep the key private. Only run the bridge on a trusted computer. The bridge listens on `127.0.0.1:17372` and signs requests and responses with HMAC-SHA256. Traffic is local HTTP and is not encrypted. Stop the bridge with Ctrl+C to revoke the key. Restarting generates a new one.

## Enable replies

Stop the bridge. Pick a trusted live terminal from `hc --json ls` and replace `t1` below with its address. Repeat `--write` for additional sessions.

```sh
node herdr-logseq/bridge.mjs --write t1
```

**Enter and the send button submit the line immediately. A shell will run it as a command.** Check the selected program before sending. The grant follows the terminal and its creation time, not the foreground process. If an assistant exits to a shell, disconnect or restart the bridge without that grant. Never send secrets. The bridge rejects control characters and messages over 2,048 UTF-8 bytes.

To allow new sessions, put `--launch` last followed by a fixed program and arguments. This example runs an echo program on Unix.

```sh
node herdr-logseq/bridge.mjs --launch /bin/cat
```

The **+** button starts that program after confirmation. New sessions are writable. Closing a pane disconnects it and leaves programs running. Use the session menu to interrupt an authorized program, copy output, filter terminal history or disconnect. Narrow panes put the session list behind the menu on the left.

## How conversations work

Herdr Core returns terminal screens. The client shows the latest screen initially and updates the current output bubble while the program works. It removes an unchanged prefix and one exact echo of your submitted line. Full-screen redraws can repeat earlier text. The bubbles are a recent view, not a permanent transcript or an interactive terminal emulator.

The bridge samples the selected screen about every 1.5 seconds while visible. History pauses updates and requests 100 lines above the screen. Both views keep the latest 6,000 UTF-8 bytes per snapshot. The pane retains up to 32 recently used sessions and 20 messages per session. Closing or disconnecting clears them.

If the connection drops, check `hc server status` and use **Reconnect**. A retry only reads state. After an unconfirmed send, inspect the terminal before sending again. After restarting the bridge, pair with the fresh key. For a port conflict, stop the other bridge before starting this one.

## Build and test

Use sibling `plugin-demos` and `logseq` checkouts, with Logseq at the commit linked above. From the root of plugin-demos run the following.

```sh
npm ci
cd herdr-logseq
npx --yes --package=typescript@5.9.3 tsc -p .
../node_modules/.bin/vite build
node --test ./*.test.mjs
```

On a Unix machine with `hc` installed, run `HERDR_LIVE_TEST=1 node --test ./live.test.mjs`. This starts an isolated Core session under a temporary home, sends Unicode through a disposable echo terminal, interrupts it and stops the test session.
