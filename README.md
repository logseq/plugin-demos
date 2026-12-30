# Logseq portable plugin demos

Reference plugins for the portable cross-platform plugin runtime
(see the plugin system ADR in logseq/logseq, `refactor/lui` branch).
Each QuickJS plugin bundles its dependencies and SDK into a single ES module.
Check the manifest before installing. Some plugins need native services,
a local bridge or an external provider. Theme packages
are data-only token documents and never create a QuickJS runtime.

## Native session clients

[Agents](logseq-agents/README.md) combines [Rex terminals](rex-logseq/README.md)
and [Pi Roam conversations](pi-roam-logseq/README.md). These three bundles
use Native-only process access and require explicit local approval.

## Layout

Each plugin has its own package directory.

```
<plugin>/
  manifest.json   — id, name, version, kind, entry points, capabilities
  main.ts         — executable plugin source against the portable SDK surface
  theme.json      — data-only token document for kind:"theme" packages
```

QuickJS plugins use the portable `logseq` SDK. The two whiteboards use a
separate [sandboxed webview](#webview-island-plugins).

## Authoring model

Register a pane once inside `logseq.ready`. Writing to a state reference
reruns its view and sends the updated tree to the host.

```ts
import { logseq, ui } from '@logseq/libs'

void logseq.ready(async () => {
  const count = logseq.state(0)
  await logseq.UI.pane({ key: 'main', title: 'Demo' }, () =>
    ui.column({ gap: 8 }, [
      ui.text(`Pressed ${count.value}`),
      ui.button({ label: 'Increment', onPress: () => { count.value += 1 } }),
    ])
  )
})
```

Props accept state refs directly (`ui.input({ value: name, ... })`).

## Building

Use Node.js 24 and a sibling checkout of `logseq` on `refactor/lui`. The
shared Vite configuration reads `../logseq/libs/src/LSPlugin.quickjs.ts`.
Set `LOGSEQ_LIBS` to an absolute path to the `libs` directory to bundle
against a different checkout. Type checking uses the sibling checkout.

```sh
npm ci
npm run typecheck
npm run build
npm test
```

Tests import the built modules. Rebuild after SDK or source changes. For
one plugin, run `npx vite build` in its directory. Install its `manifest.json`
and `main.mjs` together. Theme packages ship their theme document and assets.

Use `HERDR_LIVE_TEST=1 npm test` to include the isolated Herdr Core test
when `hc` is installed. The whiteboard tests require Chrome and Playwright
installed here or in the sibling Logseq checkout.

```sh
./build-webview.sh
npm run test:whiteboards
```

## Graph writes

The updated SDK and host both need to be present for writes to existing
graph properties. A plugin with `graph-write` can use a short key for a
property it owns. A qualified key must name an existing property.
Use the actual identifier returned by the graph for user-defined fields.
The supported built-in fields use the `logseq.property/` prefix.

| Field | Value |
| --- | --- |
| `status`, `priority` | The numeric ID of an existing choice in this graph |
| `scheduled`, `deadline` | Unix time in milliseconds |
| `description` | Text |
| `assignee`, `page-tags` | Page IDs supplied to `upsertBlockProperty` with `{ entityId: true }` |

Property definitions remain scoped to the calling plugin. System metadata,
publishing controls and other plugins’ properties are protected. The host
checks types and cardinality before applying a patch. See
[Task Kanban](task-kanban/main.ts) for creating a task with its initial
status in one operation.

## Large graphs

Knowledge Cosmos and Temporal Knowledge Universe sample up to 384 links
and load metadata for up to 96 highly connected pages and 96 recent pages.
Rescanning can produce a different selection. Task Kanban searches the
newest 240 tasks. Calendar Agenda loads up to 300 dated tasks in the
visible range and previews ten journal entries for the selected day.

## Plugin guide

| Area | Plugins and interactions |
| --- | --- |
| Scheduling | [Task Kanban](task-kanban/) searches and moves tasks between lanes. [Calendar Agenda](calendar-agenda/) schedules tasks on a selected day. [Journals Calendar](journals-calendar/) marks existing entries. |
| Boards | [Kanban](kanban/) supports drag-and-drop boards and queries. [Waterfall](waterfall/) searches cards and adapts to the available layout API. [Image Waterfall](image-waterfall/) browses assets in pages of 24. |
| Graphs | [Graph View](graph-view/) explores local and global connections. [Knowledge Cosmos](knowledge-cosmos/) highlights related pages. [Temporal Knowledge Universe](temporal-knowledge-universe/) filters the graph by time. |
| Outlines | [Tags](tags/) browses tag usage. [Bullet Threading](bullet-threading/) toggles indentation guides. [Mark Map](mark-map/) pages wide outlines and exports the visible map. [Slide](slide/) presents the current outline with a paged overview. |
| Research | [Web Clipper](web-clipper/) previews content before saving. [Link Preview](link-preview/) needs `graph-write` to insert a static card. [Zotero](zotero/) searches a local library and inserts citations. |
| Sessions | [Agents](logseq-agents/), [Rex](rex-logseq/) and [Pi Roam](pi-roam-logseq/) keep separate session drafts. [Herdr](herdr-logseq/) connects to Herdr Core. [Herdr Agents](herdr-agents/) links agents to graph blocks. |
| Assistance | [AI Assistant](ai-assistant/) sends selected context on submission. [Agent Steward](agent-steward/) shows proposals for review. [Intelligent UI](intelligent-ui/) groups query results by page locally. Its optional topic mode requires a ChatGPT-capable SDK and host. |
| Tools | [Hello Panel](hello-panel/) demonstrates reactive panes. [Language REPL](language-repl/) uses a configured local executor. [Spotify Player](spotify-player/) controls an active device. |
| Games | [Chess](chess-game/), [Gomoku](gomoku-game/) and [Rubik’s Cube](rubiks-cube-game/) move controls below the board on tall, narrow displays. |
| Themes | [Night Owl](night-owl/), [iA Writer](iawriter/) and [Transparent](transparent/) include light and dark modes. |

## Webview-island plugins

`excalidraw/` and `tldraw/` are webview-island plugins (see
`2026-12-04-webview-island-plugins.md` in logseq/logseq): self-contained
single-file HTML apps running in a sandboxed iframe/native webview,
talking to the host over the typed plugin protocol via
`shared/logseq-webview-sdk.js`. Both store scene files in the graph
`assets/whiteboards/` directory and can embed logseq page/block cards
that navigate back into the host graph. Each manifest declares its file
extension in `assetTypes` and omits `create` to keep the slash menu unchanged.
Open a board from Plugins or select an existing asset preview.

Run `./build-webview.sh` to produce each package. For a native host with
WebView support, install the contents of each `dist/` directory under
`~/.logseq/plugins/<id>/`. For the web build, stage the same files under
`static/plugins/<id>/`.
