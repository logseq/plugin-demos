# Kanban portable parity notes

Target: `benjypng/logseq-kanban-plugin` **v3.8.1** (`76d843951d8454ed6c905276763eb58035265094`), on Logseq DB graphs.

## Implemented plugin-side

- Exact slash labels **Kanban** and **Kanban (DND)**. Each reads the active editing block UUID and returns one `insertText` action:
  - `{{renderer :kanban_<editing-uuid>}}`
  - `{{renderer :kanbandnd_<editing-uuid>}}`
- Macro-slot handling for both prefixes with legacy `startsWith` semantics. The actual containing block UUID (`blockUuid`, with legacy `uuid` tolerated) selects the source tree; the suffix is never used as a lookup key. The slot key is the occurrence key, so repeated/copied macros mount independently.
- Standard modes `data`/default, `query`, `tasks`, and `query-tasks`, including:
  - first-direct-child parameter parsing (`card-<px>`, `board-<px>`, mode regex behavior),
  - normal column/card hierarchy and missing-children skip,
  - query partial-result behavior,
  - TODO/DOING vs NOW/LATER direct-task workflow selection and three lanes,
  - query-task lane ordering TODO, NOW, WAIT, DOING, LATER, WAITING, IN-PROGRESS, CANCELLED, CANCELED, DONE, then the release helper's fallback comparison,
  - stable numeric priority ordering with non-numeric values treated as legacy NaN comparisons (stable input order),
  - duplicate query results kept with occurrence-specific internal keys,
  - exact empty text: `Enter some parameters, data or access the README for more instructions.`
- Card preview formatting: standalone task markers, `:LOGBOOK:` cutoff, exact SCHEDULED/DEADLINE timestamp stripping, `((uuid))` references, `[[Page]]`, tags and #A/#B/#C plain-link exceptions, external and Markdown links, bold/italic, and graph asset images with dimensions.
- DND model and interaction state: direct-child columns, direct-child sortable cards, same-column reorder, cross-column reparent, empty-column targets, exact persisted anchor translation, and post-write authoritative reread.
- **Re-render Query Data** appears only for a nonempty standard `query` board and re-reads its own occurrence. It never writes/removes a temporary blank block.
- **Copy Kanban HTML** command logic: deterministic invoked-occurrence/DND-first selection, standalone escaped HTML generation from the same board snapshot, fixed board-owned CSS, clipboard write, then exact warning toast text after success.
- No settings schema, toolbar item, shortcut, page menu, card editor, status mutation, column dragging, filters, counts, or swimlanes — matching v3.8.1.

## Intentional documented fixes carried from the parity contract

- Markers are removed only as alphanumeric-delimited tokens; words containing marker substrings are preserved.
- Rich inline tokenization preserves surrounding/adjacent text, multiple occurrences, complete URLs and malformed constructs as literals instead of using the release's lossy whole-string replacements.
- Query refresh is occurrence-local and read-only rather than the release's global `provideModel` plus temporary-block mutation.
- Drop display order reconciles with persisted outliner order instead of reproducing dnd-kit's transient splice misordering.
- Copy uses a fixed safe board stylesheet and opaque graph identities rather than copying every host document stylesheet or filesystem path.
- Distinct internal keys are used for the first two direct-task lanes even though the release duplicated the first ID; visible lane titles are unchanged.

## Host assumptions (`TODO(perf-host)` contract)

These are isolated in `src/host.ts` and the drop/commit adapter in `main.ts`.

### 1. Inline macro occurrence lifecycle

`Editor.onMacroRenderer` payload currently assumed:

```ts
{
  slot: string
  name: 'renderer'
  arguments: string[]
  blockUuid: string        // actual containing block, not macro suffix
  phase?: 'mount' | 'update' | 'unmount'
}
```

The manifest registers renderer prefixes `[":kanban_", ":kanbandnd_"]`. Matching must be prefix/`startsWith` matching, not equality against the stored suffix. Occurrence keys must distinguish duplicate mounts of the same block, main/sidebar surfaces, references, paste/reload and graph generation. `phase: 'unmount'` or `unmounted: true` should retire the occurrence. The plugin tolerates the current mount-only payload.

### 2. Rich card content node

The tree uses:

```ts
{ type: 'kanban-rich-text', runs: InlineRun[] }
```

`InlineRun` is a closed vocabulary of text (with bold/italic), links and images:

```ts
type InlineRun =
  | { kind:'text'; text:string; bold?:boolean; italic?:boolean }
  | { kind:'link'; text:string; badge?:boolean; target:
        {kind:'external';url:string}
      | {kind:'page';name:string}
      | {kind:'block';uuid:string} }
  | { kind:'image'; url:string; alt:string; width?:number; height?:number }
```

Host requirements: inline wrapping in a card, internal page/block navigation by stable identity without materializing missing pages, external HTTPS opening, badge rendering with the CSS-like green `#` treatment, no outliner chrome/editing/subtree/recursive macro mounting, link gestures winning over drag activation, and graph-local `asset:<path>` resolution without exposing filesystem paths. Column headers and the DND overlay preview deliberately use raw source text, not this formatter.

### 3. Board layout nodes

Standard tree node:

```ts
{ type:'kanban-standard-board', occurrenceId, sourceBlockUuid, revision, mode,
  columns:[{key,uuid,title,cards:[{key,uuid,body,rawContent}]}],
  cardWidth, boardMaxWidth?, layout, emptyText, refreshLabel, onRefresh? }
```

DND tree node:

```ts
{ type:'kanban-dnd-board', occurrenceId, sourceBlockUuid, revision,
  columns:[{key,uuid,title,cards:[{key,uuid,body,previewLabel}]}],
  layout, activeCardUuid, dropTarget,
  onDragStart, onDragOver, onDrop, onDragCancel }
```

The host owns rendering, scrolling, focus/accessibility and high-frequency geometry. Metrics are passed in `layout` and are the v3.8.1 values:

- standard: horizontal overflow, 5 px board padding, column padding 15 px/margin 5 px/radius 2 px/`#eee`, bold header with 10 px bottom padding, hover lift 8 px over 0.1 s, card min/max width `cardWidth` default 250 px, white radius 3 px, padding 10 px, 7 px bottom gap, and the exact bordered gray query-button style; `boardMaxWidth` only when `board-<px>` exists.
- DND: board horizontal scroll and viewport cap, 8 px column gap, 250 px content-box width/min-width, 10 px padding, 3 px radius, `#ebecf0`, vertical scroll capped at viewport height minus 48 px, 14 px/600 `#172b4d` titles, white 3 px cards with 6×8 px padding, 8 px bottom gap, bottom shadow, hover `#f4f5f7`, overlay opacity 0.9, 2° rotation and elevated shadow.
- drag pickup: pointer-only parity sensor, 100 ms activation delay and 5 px tolerance; links must not arm dragging. Keyboard/assistive move commands may reuse the same semantic drop intent later.

### 4. Drag event vocabulary

Host-local tracking should emit compact semantic events only on edges (never per pointer frame):

```ts
interface KanbanDragEvent {
  occurrenceId: string
  cardUuid: string
  fromColumnUuid?: string
  revision: number
}
interface KanbanDragOverEvent extends KanbanDragEvent {
  toColumnUuid: string
  placement: 'first' | 'before' | 'after'
  anchorUuid?: string
}
interface KanbanDropEvent extends KanbanDragOverEvent {
  fromColumnUuid: string
}
```

- `drag-start`: once when the pointer sensor activates.
- `drag-over`: only when the semantic target changes; plugin mirrors placeholder state.
- `drop`: exactly once for a completed valid gesture.
- `drag-cancel`: pointer loss, Escape, surface destruction, graph switch or invalidation.

`first` means first child of a column (including empty-column/background top drops) and writes `moveBlock(card, column, {children:true})`. `before` writes `moveBlock(card, anchor, {before:true})` and is the correct translation for a drop on the first card. `after` writes `moveBlock(card, anchor, {before:false,children:false})`. The host must exclude the moving card from anchor calculation, reject cross-board targets, include the rendered revision, and not emit writes for self/cancelled/outside drops. The plugin validates occurrence, revision, source membership and anchor membership immediately before the single move, then rereads authoritative order. A denied write leaves a read-only board and surfaces host feedback.

### 5. Simple query DSL

`DB.querySimple` is assumed but absent from the pinned SDK:

```ts
DB.querySimple({
  text: string,
  sourceBlockUuid: string,
  cursor?: string,
  limit?: number
}): Promise<SimpleQueryRow[] | null>
```

It must use the existing legacy simple-query worker endpoint/dialect. Portable `DB.q` is raw DataScript and is never a fallback. Result rows should preserve order and duplicates and project at least `{uuid, content/title/originalName, marker-or-effective-status, priority}`. DB status aliases map as documented (Todo→TODO, Doing→DOING, Done→DONE, Canceled→CANCELED), while custom labels remain lane labels. Priority should expose a numeric sort key where the DB has one; non-numeric legacy letter priorities intentionally remain stable rather than inventing a new order. Unsupported, malformed, denied and over-budget queries should be distinguishable host-side; the plugin currently treats an unavailable/falsely-empty result according to the release partial-result rule.

### 6. Block context menu and clipboard

Assumed contribution:

```ts
Editor.registerBlockContextMenuItem(
  {key:'copy-kanban-html', label:'Copy Kanban HTML'},
  (event:{blockUuid:string; occurrenceId?:string}) => void
)
```

The host chooses the invoked occurrence when available; otherwise the plugin deterministically chooses DND first, then insertion order. Assumed clipboard/notification primitives:

```ts
UI.writeClipboardText(text): Promise<void> // gesture-scoped, capability-gated
UI.showMsg(message, severity): Promise<void>
```

Copy HTML is clipboard *text*, matching the release. A fixed board-owned stylesheet is embedded. Internal links serialize as opaque `logseq://page/<name>` / `logseq://block/<uuid>` and graph images as `asset:<path>`; the host export policy may later embed bounded opted-in image bytes, but must not expose private filesystem paths or app-wide CSS. Success emits exactly `Kanban HTML copied to clipboard` with severity `warning`; failure is silent like the legacy no-op unless the host has a better denial notification.

### 7. Graph invalidation and scale

The plugin currently refreshes mounted boards from the advisory `App.onGraphChanged` event and rereads after drops. The host should replace/coalesce this with occurrence-scoped invalidation by graph revision/source subtree/query dependencies so offscreen boards are not refreshed on every transaction. Large boards need bounded ordered child/query projections: full trees, dense query results, and large rich trees can hit the bridge's 65,536-byte/message, 32,768-byte/string, 4,096-node, depth-16 budgets.
