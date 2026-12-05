import type { BlockEntity, UiTree } from '@logseq/libs'

export type BoardMode = 'data' | 'query' | 'tasks' | 'query-tasks' | 'dnd'

export interface Params {
  card_w?: string
  board_w?: string
  data_type?: string
}

export type InlineTarget =
  | { readonly kind: 'external'; readonly url: string }
  | { readonly kind: 'page'; readonly name: string }
  | { readonly kind: 'block'; readonly uuid: string }

export type InlineRun =
  | {
      readonly kind: 'text'
      readonly text: string
      readonly bold?: boolean
      readonly italic?: boolean
    }
  | {
      readonly kind: 'link'
      readonly text: string
      readonly target: InlineTarget
      readonly badge?: boolean
    }
  | {
      readonly kind: 'image'
      readonly url: string
      readonly alt: string
      readonly width?: number
      readonly height?: number
    }

export interface CardModel {
  readonly key: string
  readonly uuid: string
  readonly rawContent: string
  readonly runs: InlineRun[]
}

export interface ColumnModel {
  readonly key: string
  readonly uuid: string
  readonly title: string
  readonly cards: CardModel[]
}

export interface BoardModel {
  readonly occurrenceId: string
  readonly sourceBlockUuid: string
  readonly mode: BoardMode
  readonly revision: number
  readonly columns: ColumnModel[]
  readonly cardWidth: number
  readonly boardMaxWidth?: number
  readonly showRefresh: boolean
}

export interface DropTargetState {
  readonly columnUuid: string
  readonly placement: 'first' | 'before' | 'after'
  readonly anchorUuid?: string
}

export interface MountedBoard {
  readonly slot: string
  sourceBlockUuid: string
  mode: 'standard' | 'dnd'
  revision: number
  activeCardUuid?: string
  dropTarget?: DropTargetState
  lastModel?: BoardModel
  lastTree?: UiTree
  sourceUuids?: Set<string>
}

export type ChildBlock = BlockEntity

export interface SimpleQueryRow {
  readonly uuid?: string
  readonly content?: string
  readonly title?: string
  readonly originalName?: string
  readonly marker?: string
  readonly priority?: unknown
  readonly status?: unknown
  readonly properties?: Record<string, unknown>
  readonly [key: string]: unknown
}

export interface KanbanDragEvent {
  readonly occurrenceId: string
  readonly cardUuid: string
  readonly fromColumnUuid?: string
  readonly revision: number
}

export interface KanbanDragOverEvent extends KanbanDragEvent {
  readonly toColumnUuid: string
  readonly placement: 'first' | 'before' | 'after'
  readonly anchorUuid?: string
}

export interface KanbanDropEvent extends KanbanDragOverEvent {
  readonly fromColumnUuid: string
}
