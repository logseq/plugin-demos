# Herdr Agents

Connect a private Logseq graph to [Herdr Core](https://github.com/herdrdev/herdr-core) on the same computer. The portable plugin runs in QuickJS. The separate Node.js process reads Herdr Core JSON-RPC snapshots over `hc connect`, submits turns with `hc send`, and uses the Logseq CLI to add the native Agent tag. Tested with the native desktop host on `refactor/lui` and hc 0.1.23.

## Connect

1. Install Node.js, `hc` and the Logseq CLI from `refactor/lui` on PATH. Check that `logseq server list --output json` shows the open desktop graph. If you use a custom desktop root, export `LOGSEQ_ROOT_DIR` for the bridge and pass the same path to the CLI with `--root-dir`. Load this directory as an unpacked plugin. Grant graph reads, queries, writes and local network access.
2. Run `hc --json ls`. Choose a live root running the assistant that should receive messages. A shell would execute submitted text as commands. Use only a trusted assistant and a graph whose writers you trust. New Lead comments are forwarded automatically, including comments synced from other devices. Terminal output becomes graph content.
3. From this directory, start a bridge with Node.js and `hc` on PATH. Replace `t1` with the chosen address. List multiple roots separated by spaces or omit all addresses for observation only. This example uses the macOS clipboard.

```sh
export HERDR_BRIDGE_KEY="$(openssl rand -hex 32)"
printf '%s' "$HERDR_BRIDGE_KEY" | pbcopy
node bridge.mjs t1
```

4. In the intended graph click **H** in the toolbar, paste the key into **Bridge key**, and choose **Connect this graph**. Clear the clipboard. The key stays in memory for this connection. Choose **H → Disconnect** to stop polling. Use a fresh key after restarting the bridge.

## Work with agents

The **Herdr Agents** page contains one native block per terminal. Each block has the Agent tag in its Tags property. Its UUID is derived from the page, terminal address and creation timestamp. Herdr owns the hierarchy and titles. Exited terminals are marked offline so their threads survive. The plugin samples the tree about once a second.

Use Logseq's **Add comment** on a Lead. New comments in its own thread go to that Lead while connected. Children and unselected roots are read-only from Herdr's perspective. Comments on those blocks stay in Logseq. The bridge serializes turns per Lead and checks the root identity before delivery.

A reply shows up to 2,000 characters of changed terminal output from the last screen and 40 history lines. Interactive programs that redraw their screen may include interface text. After a three-minute wait the bridge reports a timeout. Check the terminal before retrying an unconfirmed turn. Comments posted while disconnected stay in the graph.

## Rebuild

Run `npm ci` at the repository root, then from this directory run the following with a sibling Logseq checkout on `refactor/lui`.

```sh
LOGSEQ_LIBS=../../logseq/libs npx vite build
```
