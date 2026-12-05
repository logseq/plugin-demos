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
  - exact empty text: `Enter some parameters, data or access the README for more instructions.` A mounted standard macro with no usable parameter tree still pushes this empty board instead of leaving the occurrence invisible.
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

## Host primitives used

The host has no kanban-specific node type and no kanban-specific input contract.
The board is composed in `src/host.ts` from generic declarative containers,
text, buttons, scroll containers and these generic host capabilities:

### 1. Inline macro occurrence lifecycle

`Editor.onMacroRenderer` supplies the occurrence slot, macro arguments and the
actual containing block UUID. Mount and unmount lifecycle events are host UI
lifecycle plumbing, usable by any plugin macro.

The manifest registers renderer prefixes `[":kanban_", ":kanbandnd_"]`. Matching
uses the legacy prefix semantics. Occurrence keys distinguish duplicate mounts
of the same block, main/sidebar surfaces, references, paste/reload and graph
generation.

### 2. Generic inline rich text

`logseq.ui.richText({runs})` serializes the closed generic `rich-text` node.
Runs are text (bold/italic), links (external URL, internal page or internal
block) and bounded inline images. This is not kanban-named and can be used by
any plugin that needs mixed inline content. The host owns wrapping, internal
navigation, external opening, badge presentation and graph-local `asset:` image
policy. Link gestures do not arm card dragging.

### 3. Generic layout metrics

Boards use ordinary `column`, `row`, `scroll`, `spacer`, `text` and `button`
nodes. Fixed-width horizontally scrolling content uses the generic numeric
`shrink` property plus horizontal `scroll` orientation so flex rows do not
compress columns below their declared width and wide boards overflow along x. The exact v3.8.1 metrics remain plugin data in `STANDARD_LAYOUT` and
`DND_LAYOUT`:

- standard: 5 px board padding, 5 px column gap (the release margin), 15 px
  column padding, radius 2 px/`#eeeeee`, bold header with 10 px bottom space,
  white radius-3 cards with 10 px padding and 7 px gaps, horizontal overflow,
  `cardWidth` default 250 px, `boardMaxWidth` only for `board-<px>`.
- DND: 8 px column gap, 250 px content width, 10 px column padding, radius
  3 px/`#ebecf0`, 14 px/600 `#172b4d` titles, white radius-3 cards with
  nominal 6×8 px padding, 8 px card gaps, hover `#f4f5f7`, 100 ms drag delay
  and 5 px movement tolerance.

The current generic vocabulary has uniform `padding` rather than independent
x/y padding, no margins, no max-width distinct from width, no translation or
rotation, and no hover-lift transition property. Those gaps are intentionally
not hidden behind a styling escape hatch; closing them should be small generic
layout/motion additions if full pixel parity requires them.

### 4. Generic element drag lifecycle

Cards and drop positions are composed with `logseq.ui.dragSource` and
`logseq.ui.dropTarget`. The host emits element identity and pointer geometry:

```ts
interface UiDragEvent {
  key: string
  group: string
  x: number
  y: number
  targetKey?: string | null
  targetX?: number | null
  targetY?: number | null
  targetWidth?: number | null
  targetHeight?: number | null
}
```

Identity is plugin-owned (`card:<uuid>` and `column:<uuid>` in this plugin);
the host does not know what a card or column is. Same-column reorder,
cross-column reparenting, before/after quantization, validation, revision
checks and `Editor.moveBlock` persistence all live in `main.ts`.

The host primitive implements pointer capture, activation delay/tolerance,
cancel, and hit-testing of same-group targets. `drag-over` is coordinate-bearing
and may repeat while coordinates change; the plugin coalesces it into semantic
placeholder state. The host does not calculate kanban placement.

Current visual DND gap versus v3.8.1: the placeholder is represented as a thin
generic rectangle in the composed tree, but there is not yet a floating overlay
with opacity 0.9, 2-degree rotation, elevated shadow, or source-card lift. Those
are generic overlay/motion/layout capabilities still needed for exact parity.

### 5. Simple query DSL

`DB.querySimple({text,sourceBlockUuid,cursor?,limit?})` is a narrow host read
service because the legacy `{{query ...}}` DSL is host graph semantics, not raw
DataScript, and cannot be faithfully evaluated by an untrusted plugin from
entity reads without copying the query engine. It is capability-gated with the
existing graph/db query permissions. Result rows preserve order and duplicates
and project block identity/content, page names, marker/effective status and
priority where available. `DB.q` remains raw DataScript and is never used as a
substitute.

### 6. Block context menu contribution

`Editor.registerBlockContextMenuItem` contributes the exact label
**Copy Kanban HTML**. The invocation carries the context block UUID. This is a
generic host contribution mechanism; kanban only supplies a label and handler.

Clipboard write and toast primitives are not yet available in the portable
host, so the copy handler currently degrades silently after generating the HTML.
They should be added as generic gesture-scoped services (`UI.writeClipboardText`
and `UI.showMsg`) rather than as kanban operations. Success must emit exactly
`Kanban HTML copied to clipboard` with severity `warning`.

### 7. Graph invalidation and scale

The plugin refreshes mounted boards from the advisory `App.onGraphChanged`
event and rereads after drops. Large boards can hit the bridge's 65,536-byte
message, 32,768-byte string, 4,096-node and depth-16 budgets. Occurrence-scoped
host invalidation and bounded projections would reduce this cost, but are not
required for the host to understand kanban.

## Round 6 occurrence-copy correction

Copy Kanban HTML now uses the host-supplied macro occurrence identity/type when available and can reconstruct the invoked board directly from the source block when the block-context command runs in a separate plugin runtime. Without occurrence metadata it retains the deterministic legacy fallback. `board-<px>` is emitted as a maximum width, matching v3.8.1 semantics.
