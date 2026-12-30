# Agents for Logseq Native

Open the **Agents** pane, choose Rex or Pi Roam, then connect. A wide pane keeps the session list beside the transcript. In a narrow pane, **Sessions** opens the list and **Options** contains **Disconnect**. Switch providers in the list or in **Options** when the list is hidden. Only the visible provider follows live updates. Switching keeps both connections open until you disconnect each one or close the pane. Each session keeps its own draft until the connection ends or the pane closes. Refreshing the list keeps the selected session if it still exists. The client never retries input automatically.

## Install one bundle

Use a Logseq Native build with the QuickJS `local-services` capability. The bundled plugins require native process access. The web app, mobile and Windows are unsupported. These steps were tested on macOS.

| Bundle ID | Pane | Local dependencies |
| --- | --- | --- |
| `logseq-agents` | Agents | Rex and the Pi Roam client |
| [`rex-logseq`](../rex-logseq/README.md) | Rex | Rex CLI |
| [`pi-roam-logseq`](../pi-roam-logseq/README.md) | Pi Roam | Pi Roam client |

Keep Logseq and plugin-demos as sibling checkouts. Use the Logseq revision that includes the local process SDK. From the **plugin-demos** root, build the QuickJS modules and run their pane tests.

```sh
npm ci
npm run build:sessions
```

For either bundle with Pi, build the Node client locally using Node 26.15.1 or later. Use a permanent Node installation with no whitespace in its path. The build records the absolute Node executable path in the client.

```sh
(cd pi-roam-logseq && npm ci && npm run typecheck && npm test && npm run build)
```

Choose the bundle ID. Skip the Pi build for Rex alone. For Rex, the installer checks the CLI inside `/Applications/Rex.app`. Pass `--rex /absolute/path/to/rex` to both commands if installed elsewhere.

```sh
node shared/install-agent.mjs logseq-agents
```

Review the printed bundle digest, executable paths and argument templates. **Only approve code you trust.** Rex can execute input with the terminal user's permissions. The Pi client can read, send and interrupt conversations on the signed-in server. To install and grant the displayed access, run the following command, then reload plugins in Logseq Native.

```sh
node shared/install-agent.mjs logseq-agents --approve
```

The installer copies the manifest and module into `~/.logseq/plugins/<id>/` and updates the matching entry in `~/.logseq/local-services.json`. It stores the optional Pi client at `~/.logseq/local-services/pi-roam-<sha256>.mjs`. Rebuild the helper after changing Node. Review and approve again after upgrading. To revoke access, disable the plugin to close active connections, then remove its entry from the approval file.

## Use the clients

- **Rex** shows placed terminal blocks in existing sessions. Verify the selected target before sending. Enter submits input. Shift+Enter adds a line. Sending multiple lines asks for confirmation before executing each line in order (up to 16). If interrupted, earlier lines may already have run. **Stop** asks before sending Ctrl+C. Output is a text snapshot of the last 24,000 bytes. Rex still reads its scrollback on each capture. The client refreshes after events and every 1.5 seconds while visible.
- **Pi Roam** uses the one-time owner link printed by `pi-roam start`. Use the same `--dir` as your server when applicable. Paste the loopback link into the pane, then connect. Get a fresh link for each reconnection. The client keeps authentication in memory and passes the link over standard input. It shows recent conversation entries and live updates. Enter sends the message and Shift+Enter adds a line. **Stop** asks before cancelling the current turn.
- Use **Earlier** and **Newer** to page through the retained output. The down arrow jumps back to live output. Search or page through sessions in groups of 12. A terminal preview and its observation time appear after the first capture. The conversation list uses server activity times from the last refresh. If delivery is uncertain, check the target before sending again.

## Development

The shared registry belongs to a single QuickJS runtime. Register a provider in the bundle that displays it. Separately installed plugins have isolated runtimes. See the [implementation plan](../AGENT-CLIENTS-PLAN.md).
