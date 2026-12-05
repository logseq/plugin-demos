import { logseq, type UiTree } from '@logseq/libs'
import type { BoardModel, DropTargetState, InlineRun, SimpleQueryRow } from './model'

export const EMPTY_BOARD_TEXT = 'Enter some parameters, data or access the README for more instructions.'

function optionalFunction(object: unknown, name: string): ((...args: never[]) => unknown) | undefined {
  try {
    const value = (object as Record<string, unknown>)[name]
    return typeof value === 'function' ? (value as (...args: never[]) => unknown).bind(object) : undefined
  } catch {
    /* The current SDK surface is a fail-fast proxy: reading a method that has
       not landed yet throws Unsupported. Host probing must stay non-fatal. */
    return undefined
  }
}

/* TODO(perf-host): portable DB.querySimple({text,sourceBlockUuid,cursor,limit})
   over Logseq's legacy simple-query worker endpoint. DB.q is raw DataScript in
   the portable SDK and must never receive these stored simple-query strings. */
export async function querySimple(text: string, sourceBlockUuid: string): Promise<SimpleQueryRow[] | null> {
  const method = optionalFunction(logseq.DB, 'querySimple') as
    | ((request: { text: string; sourceBlockUuid: string }) => Promise<unknown>)
    | undefined
  if (!method) return null
  try {
    const result = await method({ text, sourceBlockUuid })
    return Array.isArray(result) ? (result as SimpleQueryRow[]) : null
  } catch (error) {
    console.warn('kanban simple query failed', error instanceof Error ? error.message : String(error))
    return null
  }
}

export async function readBlock(uuid: string, includeChildren = false) {
  return includeChildren
    ? logseq.Editor.getBlock(uuid, { includeChildren: true })
    : logseq.Editor.getBlock(uuid)
}

/* TODO(perf-host): typed block-context contribution. Assumed shape:
   Editor.registerBlockContextMenuItem({key,label}, handler) where the handler
   receives {blockUuid, occurrenceId?} in the invoking gesture's context. */
export async function registerCopyKanbanContextCommand(
  handler: (event: { blockUuid?: string; uuid?: string; occurrenceId?: string }) => unknown
): Promise<boolean> {
  const method = optionalFunction(logseq.Editor, 'registerBlockContextMenuItem') as
    | ((descriptor: { key: string; label: string }, callback: (event: { blockUuid?: string; uuid?: string; occurrenceId?: string }) => unknown) => Promise<void>)
    | undefined
  if (!method) return false
  try {
    await method({ key: 'copy-kanban-html', label: 'Copy Kanban HTML' }, handler)
    return true
  } catch (error) {
    console.warn('kanban block context registration failed', error instanceof Error ? error.message : String(error))
    return false
  }
}

/* TODO(perf-host): capability-gated clipboard write scoped to the menu gesture.
   The host owns platform clipboard access and must reject outside a gesture. */
export async function writeClipboardText(text: string): Promise<boolean> {
  const uiMethod = optionalFunction(logseq.UI, 'writeClipboardText') as ((text: string) => Promise<void>) | undefined
  const appMethod = optionalFunction(logseq.App, 'writeClipboardText') as ((text: string) => Promise<void>) | undefined
  const method = uiMethod ?? appMethod
  if (!method) return false
  try {
    await method(text)
    return true
  } catch {
    return false
  }
}

/* TODO(perf-host): typed notification. The exact user-facing success text and
   warning severity are part of v3.8.1 parity. */
export async function notifyCopySuccess(): Promise<void> {
  const method = optionalFunction(logseq.UI, 'showMsg') as
    | ((message: string, severity: string) => Promise<void>)
    | undefined
  if (!method) return
  try {
    await method('Kanban HTML copied to clipboard', 'warning')
  } catch {
    /* notification is best-effort after a successful clipboard write */
  }
}

export function richTextNode(runs: InlineRun[]): UiTree {
  return { type: 'kanban-rich-text', runs } as UiTree
}

function cardBody(runs: InlineRun[]): UiTree {
  return richTextNode(runs)
}

/* The host-owned board primitives interpret these metrics. They are data, not
   CSS-in-JS: native renderers need the same fixed logical-pixel geometry. */
export const STANDARD_LAYOUT = {
  boardPadding: 5,
  horizontalOverflow: 'scroll',
  columnMargin: 5,
  columnPadding: 15,
  columnRadius: 2,
  columnBackground: '#eeeeee',
  columnHoverLift: 8,
  columnHoverTransitionMs: 100,
  headerPaddingBottom: 10,
  headerWeight: 700,
  cardRadius: 3,
  cardBackground: '#ffffff',
  cardPadding: 10,
  cardGap: 7,
  queryButton: {
    color: '#000000',
    borderColor: '#000000',
    borderWidth: 1,
    marginTop: 2,
    marginBottom: 2,
    marginLeft: 10,
    paddingX: 10,
    paddingY: 1,
    radius: 8,
    background: '#eeeeee',
  },
} as const

export const DND_LAYOUT = {
  boardGap: 8,
  horizontalOverflow: 'auto',
  boardMaxHeightViewportPercent: 100,
  columnWidth: 250,
  columnMinWidth: 250,
  columnPadding: 10,
  columnRadius: 3,
  columnBackground: '#ebecf0',
  columnMaxHeightViewportMinus: 48,
  columnVerticalOverflow: 'auto',
  titleSize: 14,
  titleWeight: 600,
  titleColor: '#172b4d',
  titlePaddingX: 8,
  titlePaddingY: 10,
  contentPaddingX: 4,
  contentPaddingBottom: 8,
  cardRadius: 3,
  cardBackground: '#ffffff',
  cardHoverBackground: '#f4f5f7',
  cardShadow: '0 1px 0 rgba(9, 30, 66, 0.25)',
  cardMarginBottom: 8,
  cardPaddingX: 8,
  cardPaddingY: 6,
  cardTextSize: 14,
  cardTextColor: '#172b4d',
  overlayOpacity: 0.9,
  overlayRotationDegrees: 2,
  overlayShadow: '0 5px 10px rgba(9, 30, 66, 0.15)',
  activationDelayMs: 100,
  activationTolerancePx: 5,
  tag: {
    background: '#4CAF50',
    color: '#FFFFFF',
    radius: 4,
    paddingX: 10,
    fontScale: 0.8,
    hashPrefix: true,
  },
} as const

export function standardBoardNode(model: BoardModel, onRefresh: () => unknown): UiTree {
  const columns = model.columns.map((column) => ({
    key: column.key,
    uuid: column.uuid,
    title: column.title,
    cards: column.cards.map((card) => ({
      key: card.key,
      uuid: card.uuid,
      body: cardBody(card.runs),
      rawContent: card.rawContent,
    })),
  }))
  const node: Record<string, unknown> = {
    type: 'kanban-standard-board',
    occurrenceId: model.occurrenceId,
    sourceBlockUuid: model.sourceBlockUuid,
    revision: model.revision,
    mode: model.mode,
    columns,
    cardWidth: model.cardWidth,
    layout: STANDARD_LAYOUT,
    emptyText: EMPTY_BOARD_TEXT,
    refreshLabel: 'Re-render Query Data',
  }
  if (model.boardMaxWidth !== undefined) node.boardMaxWidth = model.boardMaxWidth
  if (model.showRefresh) node.onRefresh = onRefresh
  return node as UiTree
}

export function dndBoardNode(
  model: BoardModel,
  state: { activeCardUuid?: string; dropTarget?: DropTargetState },
  handlers: {
    onDragStart: (args: unknown) => unknown
    onDragOver: (args: unknown) => unknown
    onDrop: (args: unknown) => unknown
    onDragCancel: (args: unknown) => unknown
  }
): UiTree {
  return {
    type: 'kanban-dnd-board',
    occurrenceId: model.occurrenceId,
    sourceBlockUuid: model.sourceBlockUuid,
    revision: model.revision,
    columns: model.columns.map((column) => ({
      key: column.key,
      uuid: column.uuid,
      title: column.title,
      cards: column.cards.map((card) => ({
        key: card.key,
        uuid: card.uuid,
        body: cardBody(card.runs),
        previewLabel: card.rawContent,
      })),
    })),
    layout: DND_LAYOUT,
    activeCardUuid: state.activeCardUuid ?? null,
    dropTarget: state.dropTarget ?? null,
    onDragStart: handlers.onDragStart,
    onDragOver: handlers.onDragOver,
    onDrop: handlers.onDrop,
    onDragCancel: handlers.onDragCancel,
  } as UiTree
}
