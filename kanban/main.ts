import { logseq, type UiTree } from '@logseq/libs'
import {
  blockText,
  childEntities,
  createDndBoard,
  createNormalBoard,
  createNormalBoardWithQuery,
  createQueryBoard,
  createTaskBoard,
  effectiveMarker,
} from './src/board'
import {
  dndBoardNode,
  notifyCopySuccess,
  parseDragIdentity,
  readBlock,
  registerCopyKanbanContextCommand,
  standardBoardNode,
  writeClipboardText,
} from './src/host'
import { boardHtmlDocument } from './src/html'
import type { BoardModel, KanbanDropEvent, KanbanDragEvent, KanbanDragOverEvent, MountedBoard } from './src/model'
import { checkParams, positiveWidth } from './src/params'

/* Portable parity implementation for benjypng/logseq-kanban-plugin v3.8.1.
   Data extraction, grouping, formatting, refresh isolation and move decisions
   live here. Inline occurrence mounting, rich inline layout, native sortable
   input, simple-query execution, context-menu contribution and clipboard are
   narrow host primitives documented in NOTES.md. */

const mounts = new Map<string, MountedBoard>()

function textField(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function numberField(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : -1
}

function mountFor(slot: string, sourceBlockUuid: string, mode: 'standard' | 'dnd'): MountedBoard {
  let mount = mounts.get(slot)
  if (!mount) {
    mount = { slot, sourceBlockUuid, mode, revision: 0 }
    mounts.set(slot, mount)
  } else {
    mount.sourceBlockUuid = sourceBlockUuid
    mount.mode = mode
    mount.activeCardUuid = undefined
    mount.dropTarget = undefined
  }
  return mount
}

async function pushTree(mount: MountedBoard, tree: UiTree): Promise<void> {
  try {
    await logseq.UI.setTree(mount.slot, tree)
    mount.lastTree = tree
  } catch (error) {
    /* A disposed occurrence cannot currently send a typed unmount event on the
       baseline SDK. Drop stale local state instead of leaking callback slots. */
    if (error instanceof Error && /stale|invalid|unsupported/i.test(error.message)) mounts.delete(mount.slot)
    throw error
  }
}

function collectSourceUuids(root: unknown): Set<string> {
  const result = new Set<string>()
  const visit = (block: unknown): void => {
    if (!block || typeof block !== 'object') return
    const record = block as Record<string, unknown>
    if (typeof record.uuid === 'string') result.add(record.uuid)
    const children = record.children
    if (Array.isArray(children)) for (const child of children) visit(child)
  }
  visit(root)
  return result
}

async function renderStandardMount(slot: string, sourceBlockUuid: string): Promise<void> {
  const mount = mountFor(slot, sourceBlockUuid, 'standard')

  const pushEmptyBoard = async (): Promise<void> => {
    mount.revision += 1
    const model: BoardModel = {
      occurrenceId: slot,
      sourceBlockUuid,
      mode: 'data',
      revision: mount.revision,
      columns: [],
      cardWidth: 250,
      showRefresh: false,
    }
    mount.lastModel = model
    await pushTree(mount, standardBoardNode(model, async () => {
      await renderStandardMount(slot, sourceBlockUuid)
    }))
  }

  const root = await readBlock(sourceBlockUuid, true)
  if (!root) return
  mount.sourceUuids = collectSourceUuids(root)
  const rootChildren = childEntities(root)
  /* A newly inserted renderer macro legitimately has no source children yet.
     That is an empty board, not an invisible mount: the user must receive the
     instructional empty state while the occurrence remains live. */
  if (!rootChildren || rootChildren.length === 0) {
    await pushEmptyBoard()
    return
  }
  const paramsBlock = rootChildren[0]
  if (!paramsBlock) {
    await pushEmptyBoard()
    return
  }
  const parameterChildren = childEntities(paramsBlock)
  if (!parameterChildren || parameterChildren.length === 0) {
    await pushEmptyBoard()
    return
  }

  const params = checkParams(blockText(paramsBlock))
  const dataType = params.data_type ?? ''
  let columns
  let mode: BoardModel['mode'] = 'data'
  if (dataType === 'tasks') {
    mode = 'tasks'
    const markers = parameterChildren.map((child) => effectiveMarker(child))
    if (markers.includes('TODO') || markers.includes('DOING')) {
      columns = await createTaskBoard('TODO', 'DOING', parameterChildren)
    } else {
      columns = await createTaskBoard('NOW', 'LATER', parameterChildren)
    }
  } else if (dataType === 'query-tasks') {
    mode = 'query-tasks'
    const queryContent = parameterChildren[0] ? blockText(parameterChildren[0]) : ''
    if (!queryContent) return
    columns = await createQueryBoard(queryContent, sourceBlockUuid)
  } else if (dataType === 'query') {
    mode = 'query'
    columns = await createNormalBoardWithQuery(parameterChildren, sourceBlockUuid)
  } else {
    columns = await createNormalBoard(parameterChildren)
  }

  mount.revision += 1
  const boardMaxWidth = positiveWidth(params.board_w)
  const model: BoardModel = {
    occurrenceId: slot,
    sourceBlockUuid,
    mode,
    revision: mount.revision,
    columns,
    cardWidth: positiveWidth(params.card_w) ?? 250,
    ...(boardMaxWidth === undefined ? {} : { boardMaxWidth }),
    /* Preserve the visible query affordance, but bind it directly to this
       board. The release registered provideModel only in query-tasks, leaving
       query boards dependent on global state and writing a temporary blank
       block; both quirks are deliberately corrected. */
    showRefresh: mode === 'query' && columns.length > 0,
  }
  mount.lastModel = model
  const tree = standardBoardNode(model, async () => {
    await renderStandardMount(slot, sourceBlockUuid)
  })
  await pushTree(mount, tree)
}

async function renderDndMount(slot: string, sourceBlockUuid: string): Promise<void> {
  const mount = mountFor(slot, sourceBlockUuid, 'dnd')
  const root = await readBlock(sourceBlockUuid, true)
  if (!root) return
  mount.sourceUuids = collectSourceUuids(root)
  const columnsInput = childEntities(root)
  if (!columnsInput) return
  const columns = await createDndBoard(columnsInput)
  mount.revision += 1
  const model: BoardModel = {
    occurrenceId: slot,
    sourceBlockUuid,
    mode: 'dnd',
    revision: mount.revision,
    columns,
    cardWidth: 250,
    showRefresh: false,
  }
  mount.lastModel = model
  mount.activeCardUuid = undefined
  mount.dropTarget = undefined
  await pushTree(mount, dndTree(mount, model))
}

function findCardLocation(model: BoardModel, cardUuid: string): { columnUuid: string; index: number } | undefined {
  for (const column of model.columns) {
    const index = column.cards.findIndex((card) => card.uuid === cardUuid)
    if (index >= 0) return { columnUuid: column.uuid, index }
  }
  return undefined
}

/* Translate the host's generic element-drag payload into the kanban semantic
   vocabulary. The host knows only element keys and pointer geometry; all
   column membership, before/after placement, validation and persistence
   decisions intentionally live here in the plugin. */
function dragPayload(args: unknown, mount: MountedBoard, model: BoardModel): KanbanDragEvent {
  const record = (args ?? {}) as Record<string, unknown>
  const source = parseDragIdentity(textField(record.key))
  const cardUuid = source?.kind === 'card' ? source.uuid : ''
  return {
    occurrenceId: textField(record.group),
    cardUuid,
    fromColumnUuid: cardUuid ? findCardLocation(model, cardUuid)?.columnUuid : undefined,
    revision: model.revision,
  }
}

function targetPayload(args: unknown, mount: MountedBoard, model: BoardModel): KanbanDragOverEvent {
  const base = dragPayload(args, mount, model)
  const record = (args ?? {}) as Record<string, unknown>
  const target = parseDragIdentity(textField(record.targetKey))
  const targetY = numberField(record.targetY)
  const targetHeight = numberField(record.targetHeight)
  if (!target) return { ...base, toColumnUuid: '', placement: 'after' }

  if (target.kind === 'card') {
    const location = findCardLocation(model, target.uuid)
    if (!location) return { ...base, toColumnUuid: '', placement: 'after' }
    const before = targetHeight > 0 && targetY >= 0 && targetY < targetHeight / 2
    return {
      ...base,
      toColumnUuid: location.columnUuid,
      placement: before ? 'before' : 'after',
      anchorUuid: target.uuid,
    }
  }

  const column = locate(model, target.uuid)
  if (!column) return { ...base, toColumnUuid: '', placement: 'after' }
  const cards = column.cards.filter((card) => card.uuid !== base.cardUuid)
  if (cards.length === 0) return { ...base, toColumnUuid: column.uuid, placement: 'first' }
  const upperHalf = targetHeight > 0 && targetY >= 0 && targetY < targetHeight / 2
  if (upperHalf) {
    return { ...base, toColumnUuid: column.uuid, placement: 'before', anchorUuid: cards[0].uuid }
  }
  return { ...base, toColumnUuid: column.uuid, placement: 'after', anchorUuid: cards[cards.length - 1].uuid }
}

function validDragState(mount: MountedBoard, event: KanbanDragEvent): BoardModel | undefined {
  const model = mount.lastModel
  if (!model || model.mode !== 'dnd') return undefined
  if (!event.occurrenceId || event.occurrenceId !== mount.slot) return undefined
  if (event.revision !== model.revision || event.revision !== mount.revision) return undefined
  return model
}

function dndTree(mount: MountedBoard, model: BoardModel): UiTree {
  return dndBoardNode(
    model,
    { activeCardUuid: mount.activeCardUuid, dropTarget: mount.dropTarget },
    {
      onDragStart: async (args: unknown) => {
        const event = dragPayload(args, mount, model)
        if (!validDragState(mount, event)) return
        mount.activeCardUuid = event.cardUuid
        mount.dropTarget = undefined
        await pushTree(mount, dndTree(mount, model))
      },
      onDragOver: async (args: unknown) => {
        const event = targetPayload(args, mount, model)
        if (!validDragState(mount, event) || !event.toColumnUuid) return
        mount.dropTarget = {
          columnUuid: event.toColumnUuid,
          placement: event.placement,
          ...(event.anchorUuid ? { anchorUuid: event.anchorUuid } : {}),
        }
        await pushTree(mount, dndTree(mount, model))
      },
      onDragCancel: async (args: unknown) => {
        const event = dragPayload(args, mount, model)
        if (!validDragState(mount, event)) return
        mount.activeCardUuid = undefined
        mount.dropTarget = undefined
        await pushTree(mount, dndTree(mount, model))
      },
      onDrop: async (args: unknown) => {
        await commitDrop(mount, model, targetPayload(args, mount, model) as KanbanDropEvent)
      },
    }
  )
}

function locate(model: BoardModel, columnUuid: string) {
  return model.columns.find((column) => column.uuid === columnUuid)
}

function cardIndex(model: BoardModel, columnUuid: string, cardUuid: string): number {
  return locate(model, columnUuid)?.cards.findIndex((card) => card.uuid === cardUuid) ?? -1
}

function isNoopPosition(model: BoardModel, event: KanbanDropEvent): boolean {
  if (event.fromColumnUuid !== event.toColumnUuid) return false
  const sourceIndex = cardIndex(model, event.fromColumnUuid, event.cardUuid)
  if (sourceIndex < 0) return true
  if (event.placement === 'first') return sourceIndex === 0
  const anchorIndex = event.anchorUuid ? cardIndex(model, event.toColumnUuid, event.anchorUuid) : -1
  if (anchorIndex < 0) return true
  if (event.placement === 'before') return sourceIndex === anchorIndex - 1
  return sourceIndex === anchorIndex + 1
}

/* Exact persisted anchor translation from the release, with the documented
   consistency fix: display order is reread from the authoritative graph after
   the write instead of freezing dnd-kit's transient splice misordering. */
async function commitDrop(mount: MountedBoard, model: BoardModel, event: KanbanDropEvent): Promise<void> {
  mount.activeCardUuid = undefined
  mount.dropTarget = undefined
  if (!validDragState(mount, event)) return
  if (!event.cardUuid || !event.fromColumnUuid || !event.toColumnUuid) return
  if (!event.placement) return

  const sourceColumn = locate(model, event.fromColumnUuid)
  const targetColumn = locate(model, event.toColumnUuid)
  const sourceIndex = cardIndex(model, event.fromColumnUuid, event.cardUuid)
  if (!sourceColumn || !targetColumn || sourceIndex < 0) return
  if (event.anchorUuid === event.cardUuid) return
  if (event.anchorUuid && cardIndex(model, event.toColumnUuid, event.anchorUuid) < 0) return
  if (isNoopPosition(model, event)) return

  try {
    if (event.placement === 'first') {
      await logseq.Editor.moveBlock(event.cardUuid, event.toColumnUuid, { children: true })
    } else if (event.placement === 'before' && event.anchorUuid) {
      await logseq.Editor.moveBlock(event.cardUuid, event.anchorUuid, { before: true })
    } else if (event.placement === 'after' && event.anchorUuid) {
      await logseq.Editor.moveBlock(event.cardUuid, event.anchorUuid, { before: false, children: false })
    } else {
      return
    }
  } catch (error) {
    console.error('Error moving block:', error instanceof Error ? error.message : String(error))
  } finally {
    /* Success and rejection both reconcile with authoritative outliner order;
       worker guards may legitimately turn a race into a no-op. */
    await renderDndMount(mount.slot, mount.sourceBlockUuid).catch(() => {})
  }
}

async function renderMacro(payload: Record<string, unknown>): Promise<void> {
  const slot = textField(payload.slot)
  const name = textField(payload.name)
  const args = Array.isArray(payload.arguments) ? payload.arguments.map(String) : []
  const type = args[0] ?? ''
  if (!slot || (name && name !== 'renderer') || !type) return

  /* TODO(perf-host): the inline occurrence lifecycle should send a typed
     unmount phase. Accept it opportunistically while remaining compatible
     with the current mount-only macro-render payload. */
  if (payload.phase === 'unmount' || payload.unmounted === true) {
    mounts.delete(slot)
    return
  }

  const sourceBlockUuid = textField(payload.blockUuid) || textField(payload.uuid)
  if (!sourceBlockUuid) return
  try {
    if (type.startsWith(':kanbandnd_')) await renderDndMount(slot, sourceBlockUuid)
    else if (type.startsWith(':kanban_')) await renderStandardMount(slot, sourceBlockUuid)
  } catch (error) {
    console.error('kanban render failed', error instanceof Error ? error.message : String(error))
  }
}

async function refreshMountedBoards(): Promise<void> {
  for (const mount of [...mounts.values()]) {
    try {
      if (mount.mode === 'dnd') await renderDndMount(mount.slot, mount.sourceBlockUuid)
      else await renderStandardMount(mount.slot, mount.sourceBlockUuid)
    } catch {
      /* A graph change can delete the source before the host retires the
         occurrence. The renderer's next lifecycle event owns final cleanup. */
    }
  }
}

function copyCandidates(blockUuid: string, occurrenceId?: string): MountedBoard[] {
  const all = [...mounts.values()].filter((mount) => mount.lastModel)
  /* occurrenceId is the host's invocation-site identity and is stronger than
     the block uuid: several renderer macros may share one source block. When
     it is present, trust it directly instead of intersecting it with a block
     match that older hosts can report imprecisely. */
  if (occurrenceId) {
    const exact = all.filter((mount) => mount.slot === occurrenceId)
    if (exact.length > 0) return exact
  }
  const matching = all.filter((mount) =>
    mount.sourceBlockUuid === blockUuid || mount.sourceUuids?.has(blockUuid) === true)
  matching.sort((a, b) => {
    if (a.mode !== b.mode) return a.mode === 'dnd' ? -1 : 1
    return 0
  })
  return matching
}

async function copyModelFromSource(sourceBlockUuid: string, occurrenceType?: string): Promise<BoardModel | undefined> {
  const root = await readBlock(sourceBlockUuid, true)
  if (!root) return undefined
  if ((occurrenceType ?? '').startsWith(':kanbandnd_')) {
    const columns = await createDndBoard(childEntities(root))
    return { occurrenceId: '', sourceBlockUuid, mode: 'dnd', revision: 0, columns, cardWidth: 250, showRefresh: false }
  }
  const rootChildren = childEntities(root)
  const paramsBlock = rootChildren?.[0]
  const parameterChildren = paramsBlock ? childEntities(paramsBlock) : undefined
  if (!paramsBlock || !parameterChildren) return undefined
  const params = checkParams(blockText(paramsBlock))
  const dataType = params.data_type ?? ''
  let mode: BoardModel['mode'] = 'data'
  let columns
  if (dataType === 'tasks') {
    mode = 'tasks'
    const markers = parameterChildren.map((child) => effectiveMarker(child))
    columns = markers.includes('TODO') || markers.includes('DOING')
      ? await createTaskBoard('TODO', 'DOING', parameterChildren)
      : await createTaskBoard('NOW', 'LATER', parameterChildren)
  } else if (dataType === 'query-tasks') {
    mode = 'query-tasks'
    columns = await createQueryBoard(parameterChildren[0] ? blockText(parameterChildren[0]) : '', sourceBlockUuid)
  } else if (dataType === 'query') {
    mode = 'query'
    columns = await createNormalBoardWithQuery(parameterChildren, sourceBlockUuid)
  } else {
    columns = await createNormalBoard(parameterChildren)
  }
  return {
    occurrenceId: '', sourceBlockUuid, mode, revision: 0, columns,
    cardWidth: positiveWidth(params.card_w) ?? 250,
    ...(positiveWidth(params.board_w) === undefined ? {} : { boardMaxWidth: positiveWidth(params.board_w) }),
    showRefresh: false,
  }
}

async function copyKanbanHtml(event: { blockUuid?: string; uuid?: string; occurrenceId?: string; occurrenceType?: string }): Promise<void> {
  const blockUuid = event.blockUuid ?? event.uuid ?? ''
  if (!blockUuid) return
  const candidate = copyCandidates(blockUuid, event.occurrenceId)[0]
  const model = candidate?.lastModel ?? await copyModelFromSource(blockUuid, event.occurrenceType)
  if (!model) return
  const html = boardHtmlDocument(model)
  if (!(await writeClipboardText(html))) return
  await notifyCopySuccess()
}

void logseq.ready(async () => {
  await logseq.Editor.onMacroRenderer(renderMacro)
  await logseq.App.onGraphChanged(() => refreshMountedBoards())

  await logseq.Commands.registerEditorCommand({ key: 'kanban', label: 'Kanban' }, async () => {
    const editingUuid = await logseq.Editor.checkEditing()
    if (!editingUuid) return []
    return [{ kind: 'insertText' as const, text: `{{renderer :kanban_${editingUuid}}}` }]
  })

  await logseq.Commands.registerEditorCommand({ key: 'kanban-dnd', label: 'Kanban (DND)' }, async () => {
    const editingUuid = await logseq.Editor.checkEditing()
    if (!editingUuid) return []
    return [{ kind: 'insertText' as const, text: `{{renderer :kanbandnd_${editingUuid}}}` }]
  })

  const contextRegistered = await registerCopyKanbanContextCommand((event) => copyKanbanHtml(event))
  if (!contextRegistered) {
    console.warn('Copy Kanban HTML is unavailable until the host block-context contribution lands')
  }
})
