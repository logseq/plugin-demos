import { logseq, ui } from '@logseq/libs'

/* A board-first Gomoku game. The implementation keeps all state local to the
   popup: portable plugins have no timer primitive, so the computer opponent is
   an immediate heuristic move rather than a simulated asynchronous thinker. */

type Player = 1 | 2
type Mode = 'local' | 'ai'

const SIZE = 15
const CELLS = SIZE * SIZE
const CELL = 34
const PADDING = 28
const BOARD_SPAN = CELL * (SIZE - 1)
const BOARD_SIZE = BOARD_SPAN + PADDING * 2
const EMPTY = 0
const BLACK: Player = 1
const WHITE: Player = 2
const INK = '#e2e8f0'
const MUTED = '#94a3b8'
const PANEL = '#151a21f2'
const PANEL_LINE = '#2a323d'
const BOARD = '#d3a557'
const BOARD_EDGE = '#7c4a21'
const GRID = '#5f3517'
const ACCENT = '#38bdf8'
const WIN = '#f43f5e'

function playerName(player: Player): string {
  return player === BLACK ? 'Black' : 'White'
}

function opponent(player: Player): Player {
  return player === BLACK ? WHITE : BLACK
}

function coordinate(index: number): string {
  const row = Math.floor(index / SIZE)
  const column = index % SIZE
  return `${String.fromCharCode(65 + column)}${row + 1}`
}

function inside(row: number, column: number): boolean {
  return row >= 0 && row < SIZE && column >= 0 && column < SIZE
}

function winningLine(board: number[], index: number, player: Player): number[] | null {
  const row = Math.floor(index / SIZE)
  const column = index % SIZE
  const directions = [[1, 0], [0, 1], [1, 1], [1, -1]]
  for (const [dr, dc] of directions) {
    const line = [index]
    for (const sign of [-1, 1]) {
      for (let step = 1; step < SIZE; step += 1) {
        const nextRow = row + dr * step * sign
        const nextColumn = column + dc * step * sign
        if (!inside(nextRow, nextColumn)) break
        const nextIndex = nextRow * SIZE + nextColumn
        if (board[nextIndex] !== player) break
        if (sign < 0) line.unshift(nextIndex)
        else line.push(nextIndex)
      }
    }
    if (line.length >= 5) return line
  }
  return null
}

function lineScore(board: number[], row: number, column: number, dr: number, dc: number, player: Player): number {
  let count = 1
  let open = 0
  for (const sign of [-1, 1]) {
    for (let step = 1; step < 5; step += 1) {
      const nextRow = row + dr * step * sign
      const nextColumn = column + dc * step * sign
      if (!inside(nextRow, nextColumn)) break
      const value = board[nextRow * SIZE + nextColumn]
      if (value === player) count += 1
      else {
        if (value === EMPTY) open += 1
        break
      }
    }
  }
  if (count >= 5) return 1000000
  if (count === 4 && open === 2) return 90000
  if (count === 4 && open === 1) return 12000
  if (count === 3 && open === 2) return 4200
  if (count === 3 && open === 1) return 700
  if (count === 2 && open === 2) return 240
  if (count === 2 && open === 1) return 60
  return count * 4 + open
}

function candidateMoves(board: number[]): number[] {
  const candidates = new Set<number>()
  let occupied = 0
  for (let index = 0; index < CELLS; index += 1) {
    if (board[index] === EMPTY) continue
    occupied += 1
    const row = Math.floor(index / SIZE)
    const column = index % SIZE
    for (let dr = -2; dr <= 2; dr += 1) {
      for (let dc = -2; dc <= 2; dc += 1) {
        const nextRow = row + dr
        const nextColumn = column + dc
        if (!inside(nextRow, nextColumn)) continue
        const nextIndex = nextRow * SIZE + nextColumn
        if (board[nextIndex] === EMPTY) candidates.add(nextIndex)
      }
    }
  }
  if (!occupied) return [112]
  if (candidates.size) return [...candidates]
  const empty: number[] = []
  for (let index = 0; index < CELLS; index += 1) if (board[index] === EMPTY) empty.push(index)
  return empty
}

/* Window-based pattern scoring deliberately counts broken fours and threes,
   not only contiguous runs. That is what lets the opponent recognize real
   Gomoku threats such as four-with-a-gap and forked open threes. */
function analyzePoint(board: number[], index: number, player: Player): number {
  if (board[index] !== EMPTY) return -1000000
  const row = Math.floor(index / SIZE)
  const column = index % SIZE
  const directions = [[1, 0], [0, 1], [1, 1], [1, -1]]
  board[index] = player
  const directional: number[] = []
  for (const [dr, dc] of directions) {
    let best = 0
    for (let offset = 0; offset < 5; offset += 1) {
      const startRow = row - dr * offset
      const startColumn = column - dc * offset
      const endRow = startRow + dr * 4
      const endColumn = startColumn + dc * 4
      if (!inside(startRow, startColumn) || !inside(endRow, endColumn)) continue
      let stones = 0
      let blanks = 0
      let blocked = false
      for (let step = 0; step < 5; step += 1) {
        const value = board[(startRow + dr * step) * SIZE + startColumn + dc * step]
        if (value === player) stones += 1
        else if (value === EMPTY) blanks += 1
        else blocked = true
      }
      if (blocked) continue
      let score = 0
      if (stones >= 5) score = 1000000
      else if (stones === 4) score = 65000
      else if (stones === 3) score = 2400 + blanks * 220
      else if (stones === 2) score = 170 + blanks * 35
      else score = stones * 6 + blanks
      if (score > best) best = score
    }
    directional.push(best)
  }
  board[index] = EMPTY
  directional.sort((a, b) => b - a)
  let score = directional[0] + directional[1] * 0.68 + directional[2] * 0.24 + directional[3] * 0.1
  if (directional[0] >= 65000 && directional[1] >= 65000) score += 180000
  else if (directional[0] >= 65000 && directional[1] >= 2400) score += 70000
  else if (directional[0] >= 2400 && directional[1] >= 2400) score += 18000
  return score
}

function centerBias(index: number): number {
  const row = Math.floor(index / SIZE)
  const column = index % SIZE
  return 18 - Math.hypot(row - 7, column - 7)
}

function tacticalScore(board: number[], index: number, player: Player): number {
  const attack = analyzePoint(board, index, player)
  const defense = analyzePoint(board, index, opponent(player))
  return attack * 1.08 + defense * 0.94 + centerBias(index)
}

function immediateWinningMove(board: number[], player: Player, candidates: number[]): number {
  for (const index of candidates) {
    board[index] = player
    const wins = winningLine(board, index, player) !== null
    board[index] = EMPTY
    if (wins) return index
  }
  return -1
}

function scoredCandidates(board: number[], player: Player, candidates: number[]): Array<{ index: number; score: number }> {
  return candidates
    .map((index) => ({ index, score: tacticalScore(board, index, player) }))
    .sort((a, b) => b.score - a.score || Math.abs((a.index % SIZE) - 7) - Math.abs((b.index % SIZE) - 7))
}

function chooseAiMove(board: number[], difficulty: 'easy' | 'normal' | 'hard' = 'hard'): number {
  const candidates = candidateMoves(board)
  if (!candidates.length) return -1

  const win = immediateWinningMove(board, WHITE, candidates)
  if (win >= 0) return win
  const block = immediateWinningMove(board, BLACK, candidates)
  if (block >= 0) return block
  if (board[112] === EMPTY && candidates.includes(112)) return 112

  const scored = scoredCandidates(board, WHITE, candidates)
  if (!scored.length) return candidates[0]
  if (difficulty === 'easy') {
    const pool = scored.slice(0, Math.min(7, scored.length))
    return pool[Math.floor(Math.random() * pool.length)].index
  }
  if (difficulty === 'normal') return scored[0].index

  let best = scored[0].index
  let bestScore = -Infinity
  for (const candidate of scored.slice(0, 10)) {
    board[candidate.index] = WHITE
    let replyScore = 0
    const replies = scoredCandidates(board, BLACK, candidateMoves(board)).slice(0, 8)
    if (replies.length) replyScore = replies[0].score
    board[candidate.index] = EMPTY
    const total = candidate.score - replyScore * 0.86
    if (total > bestScore) {
      bestScore = total
      best = candidate.index
    }
  }
  return best
}

void logseq.ready(async () => {
  const board = logseq.state<number[]>(Array(CELLS).fill(EMPTY))
  const moves = logseq.state<number[]>([])
  const turn = logseq.state<Player>(BLACK)
  const winner = logseq.state<0 | Player | 3>(0)
  const winLine = logseq.state<number[]>([])
  const hovered = logseq.state<number>(-1)
  const hinted = logseq.state<number>(-1)
  const score = logseq.state({ black: 0, white: 0, draws: 0 })
  const mode = logseq.state<Mode>('ai')
  const difficulty = logseq.state<'easy' | 'normal' | 'hard'>('hard')
  const status = logseq.state('Your move as Black. Click an intersection to begin.')
  const layoutVersion = logseq.state(0)
  const canvasView = { scale: 1, offsetX: 0, offsetY: 0 }

  function refreshStatus(nextWinner = winner.value, nextTurn = turn.value): void {
    if (nextWinner === 3) status.value = 'Draw. Start a new game to play again.'
    else if (nextWinner) status.value = `${playerName(nextWinner as Player)} wins. Review the line or start a new game.`
    else if (mode.value === 'ai') status.value = nextTurn === BLACK ? 'Your move as Black.' : 'Computer is moving as White.'
    else status.value = `${playerName(nextTurn)} to move.`
  }

  function applyMove(index: number, player: Player, nextBoard: number[]): number[] | null {
    nextBoard[index] = player
    const line = winningLine(nextBoard, index, player)
    moves.value = [...moves.value, index]
    if (line) {
      winner.value = player
      winLine.value = line
      score.value = player === BLACK
        ? { ...score.value, black: score.value.black + 1 }
        : { ...score.value, white: score.value.white + 1 }
    } else if (moves.value.length === CELLS) {
      winner.value = 3
      winLine.value = []
      score.value = { ...score.value, draws: score.value.draws + 1 }
    } else {
      turn.value = opponent(player)
    }
    return line
  }

  function place(index: number): void {
    if (winner.value || board.value[index] !== EMPTY) return
    if (mode.value === 'ai' && turn.value !== BLACK) return
    const nextBoard = board.value.slice()
    applyMove(index, turn.value, nextBoard)
    if (!winner.value && mode.value === 'ai') {
      const aiIndex = chooseAiMove(nextBoard, difficulty.value)
      if (aiIndex >= 0) applyMove(aiIndex, WHITE, nextBoard)
    }
    board.value = nextBoard
    hovered.value = -1
    hinted.value = -1
    refreshStatus()
  }

  function reset(nextMode = mode.value): void {
    mode.value = nextMode
    board.value = Array(CELLS).fill(EMPTY)
    moves.value = []
    turn.value = BLACK
    winner.value = 0
    winLine.value = []
    hovered.value = -1
    hinted.value = -1
    status.value = nextMode === 'ai' ? 'Your move as Black. Click an intersection to begin.' : 'Black to move. Click an intersection to place a stone.'
  }

  function undo(): void {
    if (!moves.value.length) {
      status.value = 'There is no move to undo.'
      return
    }
    const lastMoveWasWhite = moves.value.length % 2 === 0
    const removeCount = mode.value === 'ai' && lastMoveWasWhite && moves.value.length >= 2 ? 2 : 1
    const remaining = moves.value.slice(0, Math.max(0, moves.value.length - removeCount))
    const nextBoard = Array(CELLS).fill(EMPTY)
    for (let position = 0; position < remaining.length; position += 1) {
      nextBoard[remaining[position]] = position % 2 === 0 ? BLACK : WHITE
    }
    const finishedWinner = winner.value
    if (finishedWinner === BLACK || finishedWinner === WHITE) {
      score.value = finishedWinner === BLACK
        ? { ...score.value, black: Math.max(0, score.value.black - 1) }
        : { ...score.value, white: Math.max(0, score.value.white - 1) }
    } else if (finishedWinner === 3) {
      score.value = { ...score.value, draws: Math.max(0, score.value.draws - 1) }
    }
    board.value = nextBoard
    moves.value = remaining
    winner.value = 0
    winLine.value = []
    hinted.value = -1
    turn.value = remaining.length % 2 === 0 ? BLACK : WHITE
    status.value = `Undid ${removeCount === 2 ? 'the last round' : 'the last move'}. ${playerName(turn.value)} to move.`
  }

  function hint(): void {
    if (winner.value || board.value.every((cell) => cell !== EMPTY)) return
    if (mode.value === 'ai' && turn.value !== BLACK) return
    const player = mode.value === 'ai' ? BLACK : turn.value
    const candidates = candidateMoves(board.value)
    const win = immediateWinningMove(board.value, player, candidates)
    const block = immediateWinningMove(board.value, opponent(player), candidates)
    const scored = scoredCandidates(board.value, player, candidates)
    const index = win >= 0 ? win : block >= 0 ? block : scored[0]?.index ?? -1
    if (index < 0) return
    hinted.value = index
    status.value = `Hint: ${playerName(player)} can play ${coordinate(index)}.`
  }

  async function syncViewport(): Promise<void> {
    try {
      const info = await logseq.App.getHostInfo()
      const host = (info as any)?.viewport
      const width = typeof host?.width === 'number' && host.width > 0 ? host.width : 1150
      const height = typeof host?.height === 'number' && host.height > 0 ? host.height : 760
      const availableWidth = Math.max(120, width - 330)
      const availableHeight = Math.max(180, height - 16)
      const scale = Math.max(0.24, Math.min(1.08, Math.min(availableWidth / BOARD_SIZE, availableHeight / BOARD_SIZE)))
      canvasView.scale = scale
      canvasView.offsetX = 12 + Math.max(0, (availableWidth - BOARD_SIZE * scale) / 2)
      canvasView.offsetY = 8 + Math.max(0, (availableHeight - BOARD_SIZE * scale) / 2)
    } catch {
      canvasView.scale = 0.9
      canvasView.offsetX = 20
      canvasView.offsetY = 8
    }
    layoutVersion.value += 1
  }

  function boardPoint(index: number): { x: number; y: number } {
    return {
      x: PADDING + (index % SIZE) * CELL,
      y: PADDING + Math.floor(index / SIZE) * CELL,
    }
  }

  function pointerCell(args: unknown): number {
    const event = args as { x?: number; y?: number } | null
    if (!event || typeof event.x !== 'number' || typeof event.y !== 'number') return -1
    const zoom = canvasView.scale || 1
    const localX = event.x / zoom
    const localY = event.y / zoom
    const column = Math.round((localX - PADDING) / CELL)
    const row = Math.round((localY - PADDING) / CELL)
    if (!inside(row, column)) return -1
    const x = PADDING + column * CELL
    const y = PADDING + row * CELL
    return Math.hypot(localX - x, localY - y) <= CELL * 0.48 ? row * SIZE + column : -1
  }

  function labeledButton(label: string, onPress: () => void, variant: 'primary' | 'outline' | 'ghost' = 'outline', accessibilityLabel = label): unknown {
    return ui.button({
      label: accessibilityLabel,
      variant,
      onPress,
      children: [
        ui.row({ paddingHorizontal: 11, paddingVertical: 7, main: 'center', cross: 'center' }, [
          ui.text({ content: label, size: 12, weight: variant === 'primary' ? 700 : 550 }),
        ]),
      ],
    })
  }

  function stat(label: string, value: string): unknown {
    return ui.row({ main: 'space-between', cross: 'center' }, [
      ui.text({ content: label, size: 12, color: MUTED }),
      ui.text({ content: value, size: 12, weight: 650, color: INK }),
    ])
  }

  await logseq.UI.popup({ key: 'main', title: 'Gomoku', width: 1, height: 1, chrome: 'frameless' }, () => {
    void layoutVersion.value
    const zoom = canvasView.scale
    const scaled = (value: number) => value * zoom
    const scaledPx = (value: number) => Math.max(1, Math.round(scaled(value)))
    const scaledPoint = (index: number) => {
      const point = boardPoint(index)
      return { x: scaled(point.x), y: scaled(point.y) }
    }
    const children: unknown[] = [
      ui.positioned({
        key: 'board-surface',
        x: 0,
        y: 0,
        child: ui.column({ width: scaledPx(BOARD_SIZE), height: scaledPx(BOARD_SIZE), background: BOARD, borderColor: BOARD_EDGE, borderWidth: scaledPx(2), cornerRadius: scaledPx(14), shadow: true }, []),
      }),
    ]

    const gridCommands: Array<{ type: 'move' | 'line'; x: number; y: number }> = []
    for (let index = 0; index < SIZE; index += 1) {
      const at = PADDING + index * CELL
      gridCommands.push({ type: 'move', x: scaled(PADDING), y: scaled(at) }, { type: 'line', x: scaled(PADDING + BOARD_SPAN), y: scaled(at) })
      gridCommands.push({ type: 'move', x: scaled(at), y: scaled(PADDING) }, { type: 'line', x: scaled(at), y: scaled(PADDING + BOARD_SPAN) })
    }
    children.push(ui.path({ key: 'grid', x: 0, y: 0, commands: gridCommands, stroke: GRID, strokeWidth: Math.max(1, zoom) }))

    for (const row of [3, 7, 11]) {
      for (const column of [3, 7, 11]) {
        const x = scaled(PADDING + column * CELL)
        const y = scaled(PADDING + row * CELL)
        children.push(ui.positioned({
          key: `hoshi-${row}-${column}`,
          x: x - scaled(3),
          y: y - scaled(3),
          child: ui.circle({ diameter: scaledPx(6), fill: GRID }),
        }))
      }
    }

    const winning = new Set(winLine.value)
    for (let index = 0; index < CELLS; index += 1) {
      const stone = board.value[index]
      if (stone === EMPTY) continue
      const point = scaledPoint(index)
      const isLast = moves.value.length > 0 && moves.value[moves.value.length - 1] === index
      const isWinning = winning.has(index)
      children.push(ui.positioned({
        key: `stone-${index}`,
        x: point.x - scaled(14),
        y: point.y - scaled(14),
        child: ui.circle({
          diameter: scaledPx(28),
          fill: stone === BLACK ? '#111827' : '#f8fafc',
          stroke: isWinning ? WIN : isLast ? ACCENT : stone === BLACK ? '#020617' : '#64748b',
          strokeWidth: Math.max(1, scaled(isWinning || isLast ? 3 : 1)),
        }),
      }))
    }

    if (hinted.value >= 0 && board.value[hinted.value] === EMPTY && !winner.value) {
      const point = scaledPoint(hinted.value)
      children.push(ui.positioned({
        key: 'hint-ring',
        x: point.x - scaled(16),
        y: point.y - scaled(16),
        child: ui.circle({
          diameter: scaledPx(32),
          fill: '#38bdf822',
          stroke: ACCENT,
          strokeWidth: Math.max(1, scaled(3)),
        }),
      }))
    }

    if (hovered.value >= 0 && board.value[hovered.value] === EMPTY && !winner.value) {
      const point = scaledPoint(hovered.value)
      children.push(ui.positioned({
        key: 'hover-preview',
        x: point.x - scaled(13),
        y: point.y - scaled(13),
        child: ui.circle({
          diameter: scaledPx(26),
          fill: turn.value === BLACK ? '#11182755' : '#f8fafc66',
          stroke: ACCENT,
          strokeWidth: Math.max(1, scaled(2)),
        }),
      }))
    }

    if (winLine.value.length >= 5) {
      const first = scaledPoint(winLine.value[0])
      const last = scaledPoint(winLine.value[winLine.value.length - 1])
      children.push(ui.path({
        key: 'win-line',
        x: 0,
        y: 0,
        commands: [{ type: 'move', x: first.x, y: first.y }, { type: 'line', x: last.x, y: last.y }],
        stroke: WIN,
        strokeWidth: Math.max(1, scaled(5)),
      }))
    }

    const latestMoves = moves.value.slice(-6).reverse().map((index, offset) => {
      const moveNumber = moves.value.length - offset
      const player = moveNumber % 2 === 1 ? BLACK : WHITE
      return ui.row({ gap: 8, main: 'space-between' }, [
        ui.text({ content: `${moveNumber}. ${playerName(player)}`, size: 12, color: INK }),
        ui.text({ content: coordinate(index), size: 12, weight: 650, color: MUTED, mono: true }),
      ])
    })

    const panel = ui.column({ gap: 13, padding: 18, width: 272, background: PANEL, borderColor: PANEL_LINE, borderWidth: 1, cornerRadius: 18, shadow: true }, [
      ui.row({ main: 'space-between', cross: 'center' }, [
        ui.column({ gap: 3 }, [
          ui.text({ content: 'Gomoku', size: 22, weight: 750, color: INK }),
          ui.text({ content: mode.value === 'ai' ? 'VS COMPUTER' : 'TWO PLAYERS', size: 10, weight: 750, color: ACCENT }),
        ]),
        labeledButton('Close', () => void logseq.UI.setPopupVisible('main', false), 'ghost', 'Close Gomoku'),
      ]),
      ui.text({ content: status.value, size: 13, color: winner.value ? '#fda4af' : INK, lineHeight: 19 }),
      ui.column({ gap: 7 }, [
        stat('Turn', winner.value ? 'Finished' : playerName(turn.value)),
        stat('Moves', String(moves.value.length)),
        stat('Last move', moves.value.length ? coordinate(moves.value[moves.value.length - 1]) : '—'),
        stat('Computer', mode.value === 'ai' ? difficulty.value[0].toUpperCase() + difficulty.value.slice(1) : 'Off'),
        stat('Score B–W', `${score.value.black}–${score.value.white}${score.value.draws ? ` · ${score.value.draws}D` : ''}`),
      ]),
      ui.row({ gap: 8, flexWrap: true }, [
        labeledButton('New game', () => reset(), 'primary'),
        labeledButton('Undo', undo, 'outline'),
        labeledButton('Hint', hint, 'outline'),
        labeledButton(mode.value === 'ai' ? 'Two players' : 'Vs computer', () => reset(mode.value === 'ai' ? 'local' : 'ai'), 'outline', 'Switch game mode'),
        labeledButton(`AI ${difficulty.value}`, () => {
          difficulty.value = difficulty.value === 'easy' ? 'normal' : difficulty.value === 'normal' ? 'hard' : 'easy'
          status.value = `Computer difficulty set to ${difficulty.value}.`
        }, 'outline', 'Switch computer difficulty'),
      ]),
      ui.column({ gap: 7 }, [
        ui.text({ content: 'LATEST MOVES', size: 10, weight: 750, color: MUTED }),
        ...(latestMoves.length ? latestMoves : [ui.text({ content: 'No stones yet.', size: 12, color: MUTED })]),
      ]),
      ui.text({ content: 'Five in a row wins. Click an empty intersection.', size: 11, color: MUTED, lineHeight: 16 }),
    ])

    return ui.overlay([
      ui.canvas({
        children,
        background: '#121416',
        offsetX: canvasView.offsetX,
        offsetY: canvasView.offsetY,
        scale: 1,
        onPointer: (args: unknown) => {
          const event = args as { type?: string } | null
          const cell = pointerCell(args)
          if (event?.type === 'move') {
            if (hovered.value !== cell) hovered.value = cell
          } else if (event?.type === 'up' && cell >= 0) {
            place(cell)
          }
        },
      }),
      ui.align({ alignment: 'top-trailing', child: ui.column({ padding: 18 }, [panel]) }),
    ])
  })

  async function open(): Promise<void> {
    await syncViewport()
    await logseq.UI.setPopupVisible('main', true)
  }

  await logseq.App.registerToolbarItem(
    { key: 'gomoku-game', label: 'Open Gomoku', icon: 'grid-3x3' },
    open
  )
  await logseq.App.registerCommandPalette(
    { key: 'gomoku-game-open', label: 'Gomoku: open game' },
    open
  )
})
