import type { BlockEntity } from '@logseq/libs'
import { formatCardContent } from './content'
import type { CardModel, ColumnModel, SimpleQueryRow } from './model'
import { querySimple } from './host'

export function blockText(block: Record<string, unknown> | BlockEntity | SimpleQueryRow): string {
  const record = block as Record<string, unknown>
  return String(record.content ?? record.title ?? record.fullTitle ?? record.originalName ?? '')
}

function isEntity(value: unknown): value is BlockEntity {
  return !!value && typeof value === 'object' && !Array.isArray(value) && typeof (value as { uuid?: unknown }).uuid === 'string'
}

export function childEntities(block: BlockEntity | null | undefined): BlockEntity[] | undefined {
  if (!block || !Object.prototype.hasOwnProperty.call(block, 'children')) return undefined
  const children = block.children
  if (!Array.isArray(children)) return undefined
  return children.filter(isEntity)
}

function scalar(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim()) return value.trim()
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = scalar(item)
      if (found) return found
    }
    return undefined
  }
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return scalar(record.ident) ?? scalar(record.name) ?? scalar(record.title) ?? scalar(record.label) ?? scalar(record.value)
  }
  return undefined
}

const LEGACY_MARKERS = new Set(['TODO', 'NOW', 'WAIT', 'DOING', 'LATER', 'WAITING', 'IN-PROGRESS', 'CANCELLED', 'CANCELED', 'DONE'])

/* DB-native status adaptation. Legacy rows still use BlockEntity.marker; DB
   rows may carry typed status refs in a few projected shapes. Recognized
   identifiers collapse to the documented legacy aliases, while custom labels
   remain visible as their own query-task lane instead of disappearing. */
export function effectiveMarker(row: Record<string, unknown> | BlockEntity | SimpleQueryRow): string | undefined {
  const record = row as Record<string, unknown>
  let value = scalar(record.marker) ?? scalar(record.status)
  if (!value && record.properties && typeof record.properties === 'object') {
    for (const [key, entry] of Object.entries(record.properties as Record<string, unknown>)) {
      const lowered = key.toLowerCase()
      if (lowered === 'status' || lowered.endsWith('/status') || lowered.endsWith('.status')) {
        value = scalar(entry)
        if (value) break
      }
    }
  }
  if (!value) return undefined
  let text = value.trim()
  if (text.startsWith(':')) text = text.slice(1)
  const slash = Math.max(text.lastIndexOf('/'), text.lastIndexOf('.'))
  if (slash >= 0 && slash + 1 < text.length) text = text.slice(slash + 1)
  const normalized = text.replace(/[\s_]+/g, '-').toUpperCase()
  return LEGACY_MARKERS.has(normalized) ? normalized : text
}

function priorityOf(row: Record<string, unknown> | SimpleQueryRow): unknown {
  const record = row as Record<string, unknown>
  if ('priority' in record) return record.priority
  if (record.properties && typeof record.properties === 'object') {
    for (const [key, entry] of Object.entries(record.properties as Record<string, unknown>)) {
      const lowered = key.toLowerCase()
      if (lowered === 'priority' || lowered.endsWith('/priority') || lowered.endsWith('.priority')) return entry
    }
  }
  return undefined
}

function numericPriority(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN
  if (typeof value === 'string' && value.trim() !== '') return Number(value)
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (typeof record.sortKey === 'number') return record.sortKey
    if (typeof record.value === 'number') return record.value
  }
  return NaN
}

async function cardFrom(content: string, uuid: string, key: string): Promise<CardModel> {
  return { key, uuid, rawContent: content, runs: await formatCardContent(content) }
}

/* Normal mode: parameter children are columns in read order and each direct
   child is a card. A missing children field skips the column; an explicit
   empty array produces an empty column. Grandchildren have no projection. */
export async function createNormalBoard(children: BlockEntity[]): Promise<ColumnModel[]> {
  const board: ColumnModel[] = []
  for (const columnBlock of children) {
    const column: ColumnModel = {
      key: columnBlock.uuid,
      uuid: columnBlock.uuid,
      title: blockText(columnBlock),
      cards: [],
    }
    const cards = childEntities(columnBlock)
    if (!cards) continue
    for (let index = 0; index < cards.length; index++) {
      const child = cards[index]
      column.cards.push(await cardFrom(blockText(child), child.uuid, `${column.uuid}:${index}:${child.uuid}`))
    }
    board.push(column)
  }
  return board
}

const QUERY_RE = /\{\{query (.*?)\}\}/

export function extractSimpleQuery(content: string): string | undefined {
  const match = QUERY_RE.exec(content)
  return match?.[1]
}

/* Normal-with-query mode. Results append in child-query order and result
   order, duplicates included. A missing query or falsy result returns only
   previously completed columns, discarding the in-progress and later columns. */
export async function createNormalBoardWithQuery(children: BlockEntity[], sourceBlockUuid: string): Promise<ColumnModel[]> {
  const board: ColumnModel[] = []
  for (const columnBlock of children) {
    const column: ColumnModel = {
      key: columnBlock.uuid,
      uuid: columnBlock.uuid,
      title: blockText(columnBlock),
      cards: [],
    }
    const queryBlocks = childEntities(columnBlock)
    if (!queryBlocks) continue
    for (let queryIndex = 0; queryIndex < queryBlocks.length; queryIndex++) {
      const queryBlock = queryBlocks[queryIndex]
      const query = extractSimpleQuery(blockText(queryBlock))
      if (!query) return board
      const rows = await querySimple(query, sourceBlockUuid)
      if (!rows) return board
      for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
        const row = rows[rowIndex]
        const uuid = String(row.uuid ?? `anonymous-${queryIndex}-${rowIndex}`)
        const content = String(row.content ?? row.originalName ?? row.title ?? '')
        column.cards.push(await cardFrom(content, uuid, `${columnBlock.uuid}:${queryIndex}:${rowIndex}:${uuid}`))
      }
    }
    board.push(column)
  }
  return board
}

/* Direct task mode: exactly three visible lanes. Distinct internal keys fix
   the release's duplicated first lane id without changing the visible lanes. */
export async function createTaskBoard(workflowOne: string, workflowTwo: string, children: BlockEntity[]): Promise<ColumnModel[]> {
  const board: ColumnModel[] = [
    { key: 'kanban-lane-1', uuid: workflowOne, title: workflowOne, cards: [] },
    { key: 'kanban-lane-2', uuid: workflowTwo, title: workflowTwo, cards: [] },
    { key: 'kanban-lane-done', uuid: 'DONE', title: 'DONE', cards: [] },
  ]
  for (let index = 0; index < children.length; index++) {
    const child = children[index]
    const marker = effectiveMarker(child)
    const lane = marker === workflowOne ? board[0] : marker === workflowTwo ? board[1] : board[2]
    lane.cards.push(await cardFrom(blockText(child), child.uuid, `${lane.key}:${index}:${child.uuid}`))
  }
  return board
}

const markerOrder: Record<string, number> = {
  NOW: 2,
  LATER: 5,
  DOING: 4,
  DONE: 111,
  CANCELLED: 8,
  CANCELED: 9,
  'IN-PROGRESS': 7,
  TODO: 1,
  WAITING: 6,
  WAIT: 3,
  default: 999,
}

export function sortQueryMarkers(markers: Array<string | undefined>): Array<string | undefined> {
  return [...markers].sort((a, b) => {
    const orderA = a !== undefined ? markerOrder[a] ?? markerOrder.default : markerOrder.default
    const orderB = b !== undefined ? markerOrder[b] ?? markerOrder.default : markerOrder.default
    const difference = orderA - orderB
    if (difference) return difference
    /* Exact helper behavior, including its unusual mixed-type comparison for
       missing/custom values: booleans coerce to 1/0/-1 in the release. */
    return ((a as never) > (b as never) ? 1 : 0) || ((a as never) < (b as never) ? -1 : 0)
  })
}

/* Query-task mode: no pre-seeded lanes. Flattened rows group by their actual
   effective marker, lanes use the documented marker order, and cards use a
   stable numeric-priority sort. Letter/non-numeric priorities compare as NaN
   in the legacy implementation, preserving input order for those pairs. */
export async function createQueryBoard(content: string, sourceBlockUuid: string): Promise<ColumnModel[]> {
  const query = extractSimpleQuery(content)
  if (!query) return []
  const rows = await querySimple(query, sourceBlockUuid)
  if (!rows) return []

  const seen = new Set<string | undefined>()
  const markers: Array<string | undefined> = []
  for (const row of rows) {
    const marker = effectiveMarker(row)
    if (!seen.has(marker)) {
      seen.add(marker)
      markers.push(marker)
    }
  }
  const sortedMarkers = sortQueryMarkers(markers)
  const lanes = new Map<string | undefined, ColumnModel>()
  for (const marker of sortedMarkers) {
    const title = marker ?? ''
    lanes.set(marker, { key: `query-marker:${title}`, uuid: title, title, cards: [] })
  }

  const sortedRows = rows
    .map((row, index) => ({ row, index, priority: numericPriority(priorityOf(row)) }))
    .sort((a, b) => {
      const left = a.priority
      const right = b.priority
      if (Number.isNaN(left) || Number.isNaN(right)) return 0
      return left - right
    })

  for (const { row, index } of sortedRows) {
    const marker = effectiveMarker(row)
    const lane = lanes.get(marker)
    if (!lane) continue
    const uuid = String(row.uuid ?? `anonymous-${index}`)
    lane.cards.push(await cardFrom(String(row.content ?? row.title ?? row.originalName ?? ''), uuid, `${lane.key}:${index}:${uuid}`))
  }
  return [...lanes.values()]
}

/* DND input is deliberately separate: macro direct children are columns and
   their direct children are sortable cards. No parameter mode, query DSL,
   status inference or title formatting participates on this path. */
export async function createDndBoard(columns: BlockEntity[]): Promise<ColumnModel[]> {
  const board: ColumnModel[] = []
  for (const columnBlock of columns) {
    const column: ColumnModel = {
      key: columnBlock.uuid,
      uuid: columnBlock.uuid,
      title: blockText(columnBlock),
      cards: [],
    }
    for (const [index, child] of (childEntities(columnBlock) ?? []).entries()) {
      column.cards.push(await cardFrom(blockText(child), child.uuid, `${columnBlock.uuid}:${index}:${child.uuid}`))
    }
    board.push(column)
  }
  return board
}
