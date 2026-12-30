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
  return logseq.ui.richText({ runs }) as UiTree
}

function cardBody(runs: InlineRun[]): UiTree {
  /* Inline macro slots host plugin trees in a static native surface. Keep card
     content in the primitive text path so query results are guaranteed to
     materialize there; image runs contribute their alt text, matching the
     readable plain-text content of the upstream card. */
  return text(runs.map((run) => run.kind === 'image' ? run.alt : run.text).join(''))
}

/* Keep lane geometry local and resolve surfaces against the host theme. */
export const STANDARD_LAYOUT = {
  boardPadding: 5,
  columnMargin: 5,
  columnPadding: 15,
  columnRadius: 10,
  columnBackground: 'secondary',
  columnHoverLift: 8,
  columnHoverTransitionMs: 100,
  headerPaddingBottom: 10,
  headerWeight: 700,
  cardRadius: 7,
  cardBackground: 'card',
  cardPadding: 10,
  cardGap: 7,
} as const

export const DND_LAYOUT = {
  boardGap: 8,
  columnWidth: 250,
  columnPadding: 10,
  columnRadius: 10,
  columnBackground: 'secondary',
  titleSize: 14,
  titleWeight: 600,
  titleColor: 'foreground',
  titlePaddingX: 8,
  titlePaddingY: 10,
  contentPaddingX: 4,
  contentPaddingBottom: 8,
  cardRadius: 7,
  cardBackground: 'card',
  cardHoverBackground: 'accent',
  cardMarginBottom: 8,
  cardPaddingX: 8,
  cardPaddingY: 6,
  cardTextSize: 14,
  cardTextColor: 'card-foreground',
  overlayOpacity: 0.9,
  overlayRotationDegrees: 2,
  activationDelayMs: 100,
  activationTolerancePx: 5,
} as const

function text(value: string, style: { size?: number; weight?: number; color?: string } = {}): UiTree {
  return logseq.ui.text({ content: value, ...style }) as UiTree
}

function standardCard(model: BoardModel, card: { runs: InlineRun[] }): UiTree {
  return logseq.ui.column(
    {
      padding: STANDARD_LAYOUT.cardPadding,
      width: model.cardWidth,
      shrink: 0,
      background: STANDARD_LAYOUT.cardBackground,
      cornerRadius: STANDARD_LAYOUT.cardRadius,
      shadow: true,
    },
    [cardBody(card.runs)]
  ) as UiTree
}

function standardColumn(model: BoardModel, column: BoardModel['columns'][number]): UiTree {
  const cards = column.cards.map((card) => standardCard(model, card))
  return logseq.ui.column(
    {
      gap: 0,
      padding: STANDARD_LAYOUT.columnPadding,
      width: model.cardWidth + 2 * STANDARD_LAYOUT.columnPadding,
      shrink: 0,
      background: STANDARD_LAYOUT.columnBackground,
      cornerRadius: STANDARD_LAYOUT.columnRadius,
    },
    [
      text(column.title, { weight: STANDARD_LAYOUT.headerWeight }),
      logseq.ui.spacer(STANDARD_LAYOUT.headerPaddingBottom) as UiTree,
      logseq.ui.column({ gap: STANDARD_LAYOUT.cardGap, padding: 0 }, cards) as UiTree,
    ]
  ) as UiTree
}

export function standardBoardNode(model: BoardModel, onRefresh: () => unknown): UiTree {
  const children: UiTree[] = []
  if (model.showRefresh) {
    children.push(
      logseq.ui.button({
        label: 'Re-render Query Data',
        variant: 'outline',
        onPress: onRefresh,
      }) as UiTree
    )
  }
  if (model.columns.length === 0) {
    children.push(logseq.ui.column({ gap: 6, padding: 12, background: 'secondary', cornerRadius: 10 }, [
      text('Create a board', { weight: 600 }),
      text('Add a child block named “data”. Nest column names under it and cards under each column.', { size: 13 }),
    ]))
  } else {
    children.push(
      logseq.ui.scroll(
        logseq.ui.row(
          {
            gap: STANDARD_LAYOUT.columnMargin,
            padding: 0,
            shrink: 0,
            cross: 'start',
          },
          model.columns.map((column) => standardColumn(model, column))
        ) as UiTree,
        'horizontal'
      ) as UiTree
    )
  }
  return logseq.ui.column(
    {
      gap: 4,
      padding: STANDARD_LAYOUT.boardPadding,
      ...(model.boardMaxWidth === undefined ? {} : { maxWidth: model.boardMaxWidth }),
    },
    children
  ) as UiTree
}

export function dragIdentity(columnUuid: string, cardUuid?: string): { key: string; columnUuid: string; cardUuid?: string } {
  return {
    key: cardUuid ? `card:${cardUuid}` : `column:${columnUuid}`,
    columnUuid,
    ...(cardUuid ? { cardUuid } : {}),
  }
}

export function parseDragIdentity(key: string): { kind: 'card' | 'column'; uuid: string } | undefined {
  if (key.startsWith('card:')) return { kind: 'card', uuid: key.slice(5) }
  if (key.startsWith('column:')) return { kind: 'column', uuid: key.slice(7) }
  return undefined
}

function dndCard(
  model: BoardModel,
  column: BoardModel['columns'][number],
  card: BoardModel['columns'][number]['cards'][number],
  state: { activeCardUuid?: string },
  handlers: {
    onDragStart: (args: unknown) => unknown
    onDragOver: (args: unknown) => unknown
    onDrop: (args: unknown) => unknown
    onDragCancel: (args: unknown) => unknown
  }
): UiTree {
  const identity = dragIdentity(column.uuid, card.uuid)
  const active = state.activeCardUuid === card.uuid
  const body = logseq.ui.column(
    {
      padding: DND_LAYOUT.cardPaddingY,
      width: DND_LAYOUT.columnWidth - 2 * DND_LAYOUT.contentPaddingX,
      background: active ? DND_LAYOUT.cardHoverBackground : DND_LAYOUT.cardBackground,
      cornerRadius: DND_LAYOUT.cardRadius,
      shadow: true,
    },
    [cardBody(card.runs)]
  ) as UiTree
  return logseq.ui.dropTarget({
    key: identity.key,
    group: model.occurrenceId,
    child: logseq.ui.dragSource({
      key: identity.key,
      group: model.occurrenceId,
      activationDelayMs: DND_LAYOUT.activationDelayMs,
      activationTolerancePx: DND_LAYOUT.activationTolerancePx,
      child: body,
      onDragStart: handlers.onDragStart,
      onDragOver: handlers.onDragOver,
      onDrop: handlers.onDrop,
      onDragCancel: handlers.onDragCancel,
    }),
  }) as UiTree
}

function dndColumn(
  model: BoardModel,
  column: BoardModel['columns'][number],
  state: { activeCardUuid?: string; dropTarget?: DropTargetState },
  handlers: {
    onDragStart: (args: unknown) => unknown
    onDragOver: (args: unknown) => unknown
    onDrop: (args: unknown) => unknown
    onDragCancel: (args: unknown) => unknown
  }
): UiTree {
  const cards: UiTree[] = []
  const target = state.dropTarget?.columnUuid === column.uuid ? state.dropTarget : undefined
  const placeholder = () =>
    logseq.ui.column(
      {
        height: 6,
        width: DND_LAYOUT.columnWidth - 2 * DND_LAYOUT.contentPaddingX,
        shrink: 0,
        background: '#579dff',
        cornerRadius: 3,
      },
      []
    ) as UiTree
  if (target?.placement === 'first') cards.push(placeholder())
  for (const card of column.cards) {
    if (target?.anchorUuid === card.uuid && target.placement === 'before') cards.push(placeholder())
    cards.push(dndCard(model, column, card, state, handlers))
    if (target?.anchorUuid === card.uuid && target.placement === 'after') cards.push(placeholder())
  }
  if (cards.length === 0) cards.push(
    logseq.ui.column({ padding: 12, borderColor: 'border', borderWidth: 1, cornerRadius: 7 }, [
      text('Drop a card here', { size: 12, color: 'muted-foreground' }),
    ])
  )
  const identity = dragIdentity(column.uuid)
  return logseq.ui.dropTarget({
    key: identity.key,
    group: model.occurrenceId,
    child: logseq.ui.column(
      {
        gap: 0,
        padding: DND_LAYOUT.columnPadding,
        width: DND_LAYOUT.columnWidth + 2 * DND_LAYOUT.columnPadding,
        shrink: 0,
        background: DND_LAYOUT.columnBackground,
        cornerRadius: DND_LAYOUT.columnRadius,
      },
      [
        text(column.title, {
          size: DND_LAYOUT.titleSize,
          weight: DND_LAYOUT.titleWeight,
          color: DND_LAYOUT.titleColor,
        }),
        logseq.ui.spacer(DND_LAYOUT.titlePaddingY) as UiTree,
        logseq.ui.column({ gap: DND_LAYOUT.cardMarginBottom, padding: 0 }, cards) as UiTree,
        logseq.ui.spacer(DND_LAYOUT.contentPaddingBottom) as UiTree,
      ]
    ),
  }) as UiTree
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
  if (!model.columns.length) {
    return logseq.ui.column({ gap: 6, padding: 12, background: 'secondary', cornerRadius: 10 }, [
      text('Add a column', { weight: 600 }),
      text('Create a child block for each column. Nest cards under it, then drag them between columns.', { size: 13 }),
    ])
  }
  return logseq.ui.scroll(
    logseq.ui.row(
      { gap: DND_LAYOUT.boardGap, padding: 0, cross: 'start', shrink: 0 },
      model.columns.map((column) => dndColumn(model, column, state, handlers))
    ) as UiTree,
    'horizontal'
  ) as UiTree
}
