import type { BoardModel, InlineRun } from './model'
import { EMPTY_BOARD_TEXT } from './host'

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function targetHref(run: Extract<InlineRun, { kind: 'link' }>): string {
  if (run.target.kind === 'external') return run.target.url
  if (run.target.kind === 'block') return `logseq://block/${encodeURIComponent(run.target.uuid)}`
  return `logseq://page/${encodeURIComponent(run.target.name)}`
}

function runHtml(run: InlineRun): string {
  if (run.kind === 'text') {
    let text = escapeHtml(run.text)
    if (run.italic) text = `<i>${text}</i>`
    if (run.bold) text = `<b>${text}</b>`
    return text
  }
  if (run.kind === 'image') {
    const dimensions = `${run.height ? ` height="${run.height}"` : ''}${run.width ? ` width="${run.width}"` : ''}`
    return `<img src="${escapeHtml(run.url)}" alt="${escapeHtml(run.alt)}"${dimensions} />`
  }
  const label = escapeHtml(run.text)
  const href = escapeHtml(targetHref(run))
  const external = run.target.kind === 'external' ? ' class="external-link" target="_blank"' : ''
  const anchor = `<a href="${href}"${run.badge ? ' class="kanban-tag"' : external}>${label}</a>`
  return run.badge ? `<div>${anchor}</div>` : anchor
}

function runsHtml(runs: InlineRun[]): string {
  return runs.map(runHtml).join('')
}

/* A fixed board-owned stylesheet replaces the release's accidental copy of
   every host document stylesheet. The selectors and measurements mirror the
   standard react-kanban CSS and dnd.css so pasted HTML remains standalone. */
const BOARD_CSS = `
.query-btn{color:#000;border:1px solid black;margin-top:2px;margin-bottom:2px;margin-left:10px;padding:1px 10px;border-radius:8px;background-color:#eee}
.kanban-standard-wrapper{color:#000;overflow-x:scroll;white-space:nowrap}
.react-kanban-board{padding:5px;display:flex;flex-direction:row;align-items:flex-start}
.react-kanban-card{border-radius:3px;background-color:#fff;padding:10px;margin-bottom:7px;box-sizing:border-box;white-space:normal}
.react-kanban-card__description{padding-top:0}
.react-kanban-column{padding:15px;border-radius:2px;background-color:#eee;margin:5px;vertical-align:top}
.react-kanban-column:hover{transform:translateY(-8px);transition:all .1s}
.react-kanban-column-header{padding-bottom:10px;font-weight:bold}
.kanban-board{display:flex;gap:8px;overflow-x:auto;align-items:flex-start;overflow-y:auto;height:100%;max-height:100vh}
.kanban-tag{display:inline-block;padding:0 10px;background-color:#4CAF50;color:#FFF;border-radius:4px;font-size:.8rem}
.kanban-tag::before{content:"#";margin-right:2px}
.kanban-board .column{background-color:#ebecf0;border-radius:3px;width:250px;padding:10px;min-width:250px;display:flex;flex-direction:column;max-height:calc(100vh - 48px);overflow-y:auto;box-sizing:content-box}
.kanban-board .column h2{font-size:14px;font-weight:600;padding:10px 8px;margin:0;color:#172b4d}
.kanban-board .column-content{padding:0 4px 8px;flex-grow:1}
.kanban-board .task{background-color:#fff;border-radius:3px;box-shadow:0 1px 0 rgba(9,30,66,.25);cursor:pointer;margin-bottom:8px;padding:6px 8px;font-size:14px;color:#172b4d;word-wrap:break-word}
.kanban-board .task:hover{background-color:#f4f5f7}
.kanban-board .task.dragging{opacity:.9;transform:rotate(2deg);box-shadow:0 5px 10px rgba(9,30,66,.15)}
`

function standardHtml(model: BoardModel): string {
  if (model.columns.length === 0) return `<div class="wrapper">${escapeHtml(EMPTY_BOARD_TEXT)}</div>`
  const width = model.boardMaxWidth ? ` style="max-width:${model.boardMaxWidth}px"` : ''
  const columns = model.columns
    .map((column) => {
      const cards = column.cards
        .map((card) => `<div class="react-kanban-card" data-block-uuid="${escapeHtml(card.uuid)}" style="min-width:${model.cardWidth}px;max-width:${model.cardWidth}px"><div class="react-kanban-card__description">${runsHtml(card.runs)}</div></div>`)
        .join('')
      return `<div class="react-kanban-column" data-column-uuid="${escapeHtml(column.uuid)}"><div class="react-kanban-column-header">${escapeHtml(column.title)}</div><div class="react-kanban-column-body">${cards}</div></div>`
    })
    .join('')
  const refresh = model.showRefresh ? '<button class="query-btn" type="button">Re-render Query Data</button>' : ''
  return `<div class="wrapper kanban-standard-wrapper"${width}><div class="react-kanban-board">${columns}</div>${refresh}</div>`
}

function dndHtml(model: BoardModel): string {
  const columns = model.columns
    .map((column) => {
      const cards = column.cards
        .map((card) => `<div class="task" data-block-uuid="${escapeHtml(card.uuid)}">${runsHtml(card.runs)}</div>`)
        .join('')
      return `<div class="column" data-column-id="${escapeHtml(column.uuid)}"><h2>${escapeHtml(column.title)}</h2><div class="column-content">${cards}</div></div>`
    })
    .join('')
  return `<div class="app"><div class="kanban-board" id="kanbandnd_${escapeHtml(model.sourceBlockUuid)}_${escapeHtml(model.occurrenceId)}">${columns}</div></div>`
}

/* Clipboard text is a complete browser-compatible HTML document, as in the
   release. Internal navigation uses opaque logseq: identities rather than
   graph names/filesystem paths; asset: references are preserved for the
   host's export policy. Whitespace collapsing is part of the original copy. */
export function boardHtmlDocument(model: BoardModel): string {
  const body = model.mode === 'dnd' ? dndHtml(model) : standardHtml(model)
  return `<html><head><meta charset="utf-8" /><style>${BOARD_CSS}</style></head><body>${body}</body></html>`
    .replace(/\s+/g, ' ')
    .trim()
}
