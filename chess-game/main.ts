import { Chess } from 'chess.js'
import { logseq, ui } from '@logseq/libs'

const FILES = 'abcdefgh'
const CELL = 56
const PADDING = 30
const BOARD_SPAN = CELL * 8
const BOARD_SIZE = BOARD_SPAN + PADDING * 2
const LIGHT = '#f0d9b5'
const DARK = '#b58863'
const LAST = '#d8b657'
const SELECTED = '#f0a44b'
const CHECK = '#c85656'
const BOARD_EDGE = '#6b4226'
const ACCENT = '#7dd3fc'
const PANEL = '#151a21f2'
const PANEL_LINE = '#2a323d'
const INK = '#e5edf7'
const MUTED = '#91a0b5'
const WHITE_PIECE = '#f8fafc'
const BLACK_PIECE = '#101827'

type Square = string
type PieceSymbol = string
type Move = any
type Mode = 'ai' | 'local'
type PromotionPiece = Extract<PieceSymbol, 'q' | 'r' | 'b' | 'n'>

const game: any = new (Chess as any)()
const positionVersion = logseq.state(0)
const selected = logseq.state<Square | null>(null)
const pendingPromotion = logseq.state<{ from: Square; to: Square } | null>(null)
const orientation = logseq.state<'white' | 'black'>('white')
const mode = logseq.state<Mode>('ai')
const status = logseq.state('White to move. Select a piece to see its legal moves.')
const layoutVersion = logseq.state(0)
const canvasView = { scale: 1, offsetX: 0, offsetY: 0, panelWidth: 272 }

const glyphs: Record<string, string> = {
  wp: '♙', wn: '♘', wb: '♗', wr: '♖', wq: '♕', wk: '♔',
  bp: '♟', bn: '♞', bb: '♝', br: '♜', bq: '♛', bk: '♚',
}
const pieceValues: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 }

function isCheckmate(): boolean {
  return typeof game.isCheckmate === 'function' ? game.isCheckmate() : isCheckmate()
}

function isStalemate(): boolean {
  return typeof game.isStalemate === 'function' ? game.isStalemate() : isStalemate()
}

function isDraw(): boolean {
  return typeof game.isDraw === 'function' ? game.isDraw() : isDraw()
}

function isCheck(): boolean {
  return typeof game.isCheck === 'function' ? game.isCheck() : isCheck()
}

function isGameOver(): boolean {
  return typeof game.isGameOver === 'function' ? game.isGameOver() : isGameOver()
}

function colorName(color: 'w' | 'b'): string {
  return color === 'w' ? 'White' : 'Black'
}

function inside(file: number, rank: number): boolean {
  return file >= 0 && file < 8 && rank >= 0 && rank < 8
}

function squareAt(file: number, rank: number): Square {
  return `${FILES[file]}${rank + 1}` as Square
}

function displayPoint(square: Square): { file: number; row: number } {
  const file = FILES.indexOf(square[0])
  const rank = Number(square[1]) - 1
  if (orientation.value === 'white') return { file, row: 7 - rank }
  return { file: 7 - file, row: rank }
}

function squareFromDisplay(file: number, row: number): Square | null {
  if (!inside(file, row)) return null
  if (orientation.value === 'white') return squareAt(file, 7 - row)
  return squareAt(7 - file, row)
}

function boardPoint(square: Square): { x: number; y: number } {
  const point = displayPoint(square)
  return { x: PADDING + point.file * CELL + CELL / 2, y: PADDING + point.row * CELL + CELL / 2 }
}

function legalMoves(square?: Square): Move[] {
  return (square ? game.moves({ verbose: true, square }) : game.moves({ verbose: true })) as Move[]
}

function kingSquare(color: 'w' | 'b'): Square | null {
  for (const row of game.board()) {
    for (const piece of row) {
      if (piece?.type === 'k' && piece.color === color) return piece.square
    }
  }
  return null
}

function refreshStatus(): void {
  if (isCheckmate()) {
    const winner = game.turn() === 'w' ? 'Black' : 'White'
    status.value = `Checkmate. ${winner} wins. Start a new game or undo to review.`
    return
  }
  if (isStalemate()) {
    status.value = 'Stalemate. The game is drawn.'
    return
  }
  if (isDraw()) {
    status.value = 'Draw by insufficient material, repetition, or the fifty-move rule.'
    return
  }
  const suffix = isCheck() ? ' — check.' : '.'
  const actor = mode.value === 'ai' && game.turn() === 'w' ? 'Your move as White' : `${colorName(game.turn())} to move`
  status.value = `${actor}${suffix}`
}

function chooseAiMove(): Move | null {
  const moves = legalMoves()
  if (!moves.length) return null
  let best = moves[0]
  let bestScore = -Infinity
  for (const move of moves) {
    const file = FILES.indexOf(move.to[0])
    const rank = Number(move.to[1]) - 1
    const centerDistance = Math.abs(file - 3.5) + Math.abs(rank - 3.5)
    let score = (7 - centerDistance) * 3
    if (move.captured) score += pieceValues[move.captured] * 1.2 - pieceValues[move.piece] * 0.08
    if (move.promotion) score += pieceValues[move.promotion] * 0.9
    if (move.san.includes('#')) score += 100000
    else if (move.san.includes('+')) score += 120
    if (move.flags.includes('k') || move.flags.includes('q')) score += 60
    if (score > bestScore) {
      bestScore = score
      best = move
    }
  }
  return best
}

function afterMove(): void {
  selected.value = null
  pendingPromotion.value = null
  positionVersion.value += 1
  if (!isGameOver() && mode.value === 'ai' && game.turn() === 'b') {
    const aiMove = chooseAiMove()
    if (aiMove) {
      game.move({ from: aiMove.from, to: aiMove.to, promotion: aiMove.promotion })
      positionVersion.value += 1
    }
  }
  refreshStatus()
}

function tryMove(from: Square, to: Square): void {
  const matches = legalMoves(from).filter((move) => move.to === to)
  if (!matches.length) {
    status.value = 'That destination is not legal for the selected piece.'
    return
  }
  const promotions = matches.filter((move) => move.promotion)
  if (promotions.length) {
    pendingPromotion.value = { from, to }
    status.value = 'Choose the promotion piece in the side panel.'
    positionVersion.value += 1
    return
  }
  const move = matches[0]
  game.move({ from: move.from, to: move.to })
  afterMove()
}

function completePromotion(piece: PromotionPiece): void {
  const pending = pendingPromotion.value
  if (!pending) return
  try {
    game.move({ from: pending.from, to: pending.to, promotion: piece })
    afterMove()
  } catch {
    pendingPromotion.value = null
    refreshStatus()
  }
}

function pressSquare(square: Square): void {
  if (isGameOver() || pendingPromotion.value) return
  if (mode.value === 'ai' && game.turn() !== 'w') return
  const piece = game.get(square)
  const current = selected.value
  if (current) {
    if (current === square) {
      selected.value = null
      refreshStatus()
      return
    }
    if (legalMoves(current).some((move) => move.to === square)) {
      tryMove(current, square)
      return
    }
  }
  if (piece && piece.color === game.turn()) {
    selected.value = square
    status.value = `${colorName(piece.color)} ${piece.type.toUpperCase()} selected on ${square}. Legal destinations are marked.`
    positionVersion.value += 1
    return
  }
  if (current) status.value = 'That destination is not legal for the selected piece.'
}

function reset(nextMode = mode.value): void {
  mode.value = nextMode
  game.reset()
  selected.value = null
  pendingPromotion.value = null
  positionVersion.value += 1
  status.value = nextMode === 'ai' ? 'White to move. Select a piece to see its legal moves.' : 'White to move. Local two-player game.'
}

function undo(): void {
  if (pendingPromotion.value) {
    pendingPromotion.value = null
    refreshStatus()
    return
  }
  const history = game.history({ verbose: true }) as Move[]
  if (!history.length) {
    status.value = 'There is no move to undo.'
    return
  }
  const last = history[history.length - 1]
  const removeCount = mode.value === 'ai' && last.color === 'b' && history.length >= 2 ? 2 : 1
  for (let count = 0; count < removeCount; count += 1) game.undo()
  selected.value = null
  positionVersion.value += 1
  status.value = `Undid ${removeCount === 2 ? 'the last round' : 'the last move'}. ${colorName(game.turn())} to move.`
}

function pointerSquare(args: unknown): Square | null {
  const event = args as { x?: number; y?: number } | null
  if (!event || typeof event.x !== 'number' || typeof event.y !== 'number') return null
  const zoom = canvasView.scale || 1
  const localX = event.x / zoom
  const localY = event.y / zoom
  const file = Math.floor((localX - PADDING) / CELL)
  const row = Math.floor((localY - PADDING) / CELL)
  return squareFromDisplay(file, row)
}

async function syncViewport(): Promise<void> {
  try {
    const info = await logseq.App.getHostInfo()
    const host = (info as any)?.viewport
    const width = typeof host?.width === 'number' && host.width > 0 ? host.width : 1150
    const height = typeof host?.height === 'number' && host.height > 0 ? host.height : 760
    const panelWidth = width < 560 ? 150 : width < 760 ? 200 : 272
    canvasView.panelWidth = panelWidth
    const availableWidth = Math.max(80, width - panelWidth - 54)
    const availableHeight = Math.max(180, height - 16)
    const scale = Math.max(0.18, Math.min(1.08, Math.min(availableWidth / BOARD_SIZE, availableHeight / BOARD_SIZE)))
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

void logseq.ready(async () => {
  async function open(): Promise<void> {
    await syncViewport()
    await logseq.UI.setPopupVisible('main', true)
  }

  await logseq.App.registerToolbarItem(
    { key: 'chess-game', label: 'Open Chess', icon: 'grid-4x4' },
    open
  )
  await logseq.App.registerCommandPalette(
    { key: 'chess-game-open', label: 'Chess: open game' },
    open
  )

  await logseq.UI.popup({ key: 'main', title: 'Chess', width: 1, height: 1, chrome: 'frameless' }, () => {
    void positionVersion.value
    void layoutVersion.value
    const zoom = canvasView.scale
    const scaled = (value: number) => value * zoom
    const scaledPx = (value: number) => Math.max(1, Math.round(scaled(value)))
    const pointFor = (square: Square) => {
      const point = boardPoint(square)
      return { x: scaled(point.x), y: scaled(point.y) }
    }
    const children: unknown[] = [
      ui.positioned({
        key: 'board-surface',
        x: 0,
        y: 0,
        child: ui.column({ width: scaledPx(BOARD_SIZE), height: scaledPx(BOARD_SIZE), background: '#5b3822', borderColor: BOARD_EDGE, borderWidth: scaledPx(2), cornerRadius: scaledPx(14), shadow: true }, []),
      }),
    ]

    const currentTurn = game.turn()
    const selectedMoves = selected.value ? legalMoves(selected.value) : []
    const destinationMap = new Map<Square, Move[]>()
    for (const move of selectedMoves) {
      const existing = destinationMap.get(move.to) ?? []
      existing.push(move)
      destinationMap.set(move.to, existing)
    }
    const history = game.history({ verbose: true }) as Move[]
    const lastMove = history.length ? history[history.length - 1] : null
    const checkedKing = isCheck() ? kingSquare(currentTurn) : null

    for (let row = 0; row < 8; row += 1) {
      for (let file = 0; file < 8; file += 1) {
        const square = squareFromDisplay(file, row)
        if (!square) continue
        const piece = game.get(square)
        const x = scaled(PADDING + file * CELL)
        const y = scaled(PADDING + row * CELL)
        const isLight = (file + row) % 2 === (orientation.value === 'white' ? 0 : 1)
        let background = isLight ? LIGHT : DARK
        if (lastMove && (lastMove.from === square || lastMove.to === square)) background = LAST
        if (selected.value === square) background = SELECTED
        if (checkedKing === square) background = CHECK
        children.push(ui.positioned({
          key: `square-${square}`,
          x,
          y,
          child: ui.column({ width: scaledPx(CELL), height: scaledPx(CELL), main: 'center', cross: 'center', background }, piece ? [
            ui.text({
              content: glyphs[`${piece.color}${piece.type}`],
              size: scaledPx(40),
              weight: 700,
              color: piece.color === 'w' ? WHITE_PIECE : BLACK_PIECE,
            }),
          ] : []),
        }))
      }
    }

    for (const [target, moves] of destinationMap) {
      const point = pointFor(target)
      const capture = Boolean(game.get(target)) || moves.some((move) => (typeof move.isEnPassant === 'function' ? move.isEnPassant() : move.flags.includes('e')))
      children.push(ui.positioned({
        key: `dest-${target}`,
        x: point.x - scaled(capture ? 19 : 8),
        y: point.y - scaled(capture ? 19 : 8),
        child: ui.circle({
          diameter: scaledPx(capture ? 38 : 16),
          fill: capture ? '#00000000' : '#38bdf899',
          stroke: capture ? ACCENT : '#0f766e',
          strokeWidth: capture ? scaledPx(3) : 1,
        }),
      }))
    }

    for (let index = 0; index < 8; index += 1) {
      const displayFile = orientation.value === 'white' ? index : 7 - index
      children.push(ui.positioned({
        key: `file-${index}`,
        x: scaled(PADDING + index * CELL + CELL / 2 - 4),
        y: scaled(PADDING + BOARD_SPAN + 6),
        child: ui.text({ content: FILES[displayFile], size: scaledPx(10), weight: 700, color: '#d6c4a8' }),
      }))
      const rank = orientation.value === 'white' ? 8 - index : index + 1
      children.push(ui.positioned({
        key: `rank-${index}`,
        x: scaled(9),
        y: scaled(PADDING + index * CELL + CELL / 2 - 6),
        child: ui.text({ content: String(rank), size: scaledPx(10), weight: 700, color: '#d6c4a8' }),
      }))
    }

    const latestMoves = history.slice(-8).reverse().map((move, offset) => {
      const moveNumber = history.length - offset
      return ui.row({ gap: 8, main: 'space-between' }, [
        ui.text({ content: `${moveNumber}. ${colorName(move.color)}`, size: 12, color: INK }),
        ui.text({ content: move.san, size: 12, weight: 650, color: MUTED, mono: true }),
      ])
    })

    const promotionControls = pendingPromotion.value ? [
      ui.text({ content: 'Promote to', size: 11, weight: 700, color: MUTED }),
      ui.row({ gap: 8, flexWrap: true }, [
        labeledButton('Queen', () => completePromotion('q'), 'primary'),
        labeledButton('Rook', () => completePromotion('r'), 'outline'),
        labeledButton('Bishop', () => completePromotion('b'), 'outline'),
        labeledButton('Knight', () => completePromotion('n'), 'outline'),
      ]),
    ] : []

    const panel = ui.column({ gap: 13, padding: 18, width: canvasView.panelWidth, background: PANEL, borderColor: PANEL_LINE, borderWidth: 1, cornerRadius: 18, shadow: true }, [
      ui.row({ main: 'space-between', cross: 'center' }, [
        ui.column({ gap: 3 }, [
          ui.text({ content: 'Chess', size: 22, weight: 750, color: INK }),
          ui.text({ content: mode.value === 'ai' ? 'VS COMPUTER' : 'TWO PLAYERS', size: 10, weight: 750, color: ACCENT }),
        ]),
        labeledButton('Close', () => void logseq.UI.setPopupVisible('main', false), 'ghost', 'Close Chess'),
      ]),
      ui.text({ content: status.value, size: 13, color: isGameOver() ? '#fda4af' : INK, lineHeight: 19 }),
      ui.column({ gap: 7 }, [
        stat('Turn', isGameOver() ? 'Finished' : colorName(game.turn())),
        stat('Half moves', String(history.length)),
        stat('Check', isCheck() ? colorName(game.turn()) : '—'),
      ]),
      ...promotionControls,
      ui.row({ gap: 8, flexWrap: true }, [
        labeledButton('New game', () => reset(), 'primary'),
        labeledButton('Undo', undo, 'outline'),
        labeledButton('Flip', () => {
          orientation.value = orientation.value === 'white' ? 'black' : 'white'
          positionVersion.value += 1
        }, 'outline'),
        labeledButton(mode.value === 'ai' ? 'Two players' : 'Vs computer', () => reset(mode.value === 'ai' ? 'local' : 'ai'), 'outline', 'Switch game mode'),
      ]),
      ui.column({ gap: 7 }, [
        ui.text({ content: 'LATEST MOVES', size: 10, weight: 750, color: MUTED }),
        ...(latestMoves.length ? latestMoves : [ui.text({ content: 'No moves yet.', size: 12, color: MUTED })]),
      ]),
      ui.text({ content: 'Select a piece. Dots are moves; rings are captures.', size: 11, color: MUTED, lineHeight: 16 }),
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
          const square = pointerSquare(args)
          if (event?.type === 'up' && square) pressSquare(square)
        },
      }),
      ui.align({ alignment: 'top-trailing', child: ui.column({ padding: 18 }, [panel]) }),
    ])
  })
})
