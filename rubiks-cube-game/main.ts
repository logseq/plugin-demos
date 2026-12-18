import { logseq, ui } from '@logseq/libs'

type Face = 'U' | 'R' | 'F' | 'D' | 'L' | 'B'
type MoveToken = `${Face}` | `${Face}'` | `${Face}2`
type Vec3 = [number, number, number]


const FACES: Face[] = ['U', 'R', 'F', 'D', 'L', 'B']
const MOVE_SUFFIXES = ['', "'", '2'] as const
const STICKER = 34
const STICKER_GAP = 4
const FACE_SIZE = STICKER * 3 + STICKER_GAP * 2
const FACE_GAP = 12
const FACE_STEP = FACE_SIZE + FACE_GAP
const PADDING = 20
const NET_WIDTH = PADDING * 2 + FACE_SIZE * 4 + FACE_GAP * 3
const NET_HEIGHT = PADDING * 2 + FACE_SIZE * 3 + FACE_GAP * 2

const PANEL = '#111c2df2'
const PANEL_LINE = '#31445f'
const INK = '#e5edf7'
const MUTED = '#91a4bd'
const ACCENT = '#38bdf8'
const NET_BACKGROUND = '#172335'
const STICKER_LINE = '#0f172a'

const positionVersion = logseq.state(0)
const layoutVersion = logseq.state(0)
const moveHistory = logseq.state<MoveToken[]>([])
const scrambleMoves = logseq.state<MoveToken[]>([])
const selectedTurnFace = logseq.state<Face>('U')
const status = logseq.state('Solved cube. Scramble it or click a face/button to turn.')
const canvasView = { scale: 1, offsetX: 0, offsetY: 0, panelWidth: 272, compact: false }
let pointerStart: { face: Face | null; screenX: number; screenY: number; mode: 'turn' | 'pan' } | null = null
let measuredViewportWidth = 0
let measuredViewportHeight = 0
let scrambleSeed = 0x9e3779b9

const faceColors: Record<Face, string> = {
  U: '#f8fafc',
  R: '#dc2626',
  F: '#16a34a',
  D: '#facc15',
  L: '#f97316',
  B: '#2563eb',
}

const darkTextFaces = new Set<Face>(['U', 'D'])
const faceIndex: Record<Face, number> = { U: 0, R: 1, F: 2, D: 3, L: 4, B: 5 }
const visualFaces: Array<{ face: Face; x: number; y: number }> = [
  { face: 'U', x: PADDING + FACE_STEP, y: PADDING },
  { face: 'L', x: PADDING, y: PADDING + FACE_STEP },
  { face: 'F', x: PADDING + FACE_STEP, y: PADDING + FACE_STEP },
  { face: 'R', x: PADDING + FACE_STEP * 2, y: PADDING + FACE_STEP },
  { face: 'B', x: PADDING + FACE_STEP * 3, y: PADDING + FACE_STEP },
  { face: 'D', x: PADDING + FACE_STEP, y: PADDING + FACE_STEP * 2 },
]

const faceGeometry: Record<Face, { normal: Vec3; right: Vec3; down: Vec3 }> = {
  U: { normal: [0, 1, 0], right: [1, 0, 0], down: [0, 0, 1] },
  R: { normal: [1, 0, 0], right: [0, 0, -1], down: [0, -1, 0] },
  F: { normal: [0, 0, 1], right: [1, 0, 0], down: [0, -1, 0] },
  D: { normal: [0, -1, 0], right: [1, 0, 0], down: [0, 0, -1] },
  L: { normal: [-1, 0, 0], right: [0, 0, 1], down: [0, -1, 0] },
  B: { normal: [0, 0, -1], right: [-1, 0, 0], down: [0, -1, 0] },
}

type StickerGeometry = { position: Vec3; normal: Vec3 }
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const rotateClockwise = (axis: Vec3, vector: Vec3): Vec3 => {
  const perpendicular = cross(axis, vector)
  const parallel = dot(axis, vector)
  return [
    -perpendicular[0] + axis[0] * parallel,
    -perpendicular[1] + axis[1] * parallel,
    -perpendicular[2] + axis[2] * parallel,
  ]
}
const geometryKey = (position: Vec3, normal: Vec3) => `${position.join(',')}|${normal.join(',')}`
const stickerGeometry: StickerGeometry[] = []
const stickerLookup = new Map<string, number>()
for (const face of FACES) {
  const geometry = faceGeometry[face]
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      const position: Vec3 = [0, 0, 0]
      for (let axis = 0; axis < 3; axis += 1) {
        position[axis] = geometry.normal[axis] + (column - 1) * geometry.right[axis] + (row - 1) * geometry.down[axis]
      }
      stickerLookup.set(geometryKey(position, geometry.normal), stickerGeometry.length)
      stickerGeometry.push({ position, normal: [...geometry.normal] as Vec3 })
    }
  }
}

function solvedCubeState(): Face[] {
  return FACES.flatMap((face) => Array(9).fill(face) as Face[])
}

let cubeState = solvedCubeState()

function turnFace(state: Face[], face: Face): Face[] {
  const axis = faceGeometry[face].normal
  const next = [...state]
  stickerGeometry.forEach((sticker, index) => {
    if (dot(sticker.position, axis) !== 1) return
    const position = rotateClockwise(axis, sticker.position)
    const normal = rotateClockwise(axis, sticker.normal)
    const target = stickerLookup.get(geometryKey(position, normal))
    if (target !== undefined) next[target] = state[index]
  })
  return next
}

function applyCubeMove(token: MoveToken): void {
  const turns = token.endsWith('2') ? 2 : token.endsWith("'") ? 3 : 1
  for (let index = 0; index < turns; index += 1) cubeState = turnFace(cubeState, token[0] as Face)
}

function cubeIsSolved(): boolean {
  return cubeState.every((face, index) => face === FACES[Math.floor(index / 9)])
}

function randomUnit(): number {
  scrambleSeed = (Math.imul(scrambleSeed, 1664525) + 1013904223) >>> 0
  return scrambleSeed / 0x100000000
}

function moveToken(face: Face, suffix: '' | "'" | '2'): MoveToken {
  return `${face}${suffix}` as MoveToken
}

function inverseOf(token: MoveToken): MoveToken {
  if (token.endsWith('2')) return token
  const face = token[0] as Face
  return moveToken(face, token.endsWith("'") ? '' : "'")
}

function faceletState(): Record<Face, Face[]> {
  const result = {} as Record<Face, Face[]>
  for (const face of FACES) {
    const start = faceIndex[face] * 9
    result[face] = cubeState.slice(start, start + 9)
  }
  return result
}

function updateStatus(prefix?: string): void {
  if (cubeIsSolved()) {
    status.value = moveHistory.value.length
      ? `Solved in ${moveHistory.value.length} turns. Scramble again or reset.`
      : 'Solved cube. Scramble it or click a face/button to turn.'
    return
  }
  status.value = prefix ?? 'Keep turning. Click a sticker for a clockwise face turn, or use notation buttons.'
}

function applyMove(token: MoveToken): void {
  applyCubeMove(token)
  moveHistory.value = [...moveHistory.value, token]
  positionVersion.value += 1
  updateStatus(`${token} applied. ${cubeIsSolved() ? 'Solved!' : 'Cube is still mixed.'}`)
}

function undo(): void {
  const history = moveHistory.value
  const last = history[history.length - 1]
  if (!last) {
    status.value = 'Nothing to undo yet.'
    positionVersion.value += 1
    return
  }
  applyCubeMove(inverseOf(last))
  moveHistory.value = history.slice(0, -1)
  positionVersion.value += 1
  updateStatus(`Undid ${last}.`)
}

function resetSolved(): void {
  cubeState = solvedCubeState()
  moveHistory.value = []
  scrambleMoves.value = []
  positionVersion.value += 1
  status.value = 'Solved cube. Scramble it or click a face/button to turn.'
}

function scramble(): void {
  cubeState = solvedCubeState()
  const sequence: MoveToken[] = []
  let previousFace: Face | null = null
  for (let index = 0; index < 18; index += 1) {
    let face = FACES[Math.floor(randomUnit() * FACES.length)]
    while (face === previousFace) face = FACES[Math.floor(randomUnit() * FACES.length)]
    const suffix = MOVE_SUFFIXES[Math.floor(randomUnit() * MOVE_SUFFIXES.length)]
    sequence.push(moveToken(face, suffix))
    previousFace = face
  }
  for (const token of sequence) applyCubeMove(token)
  moveHistory.value = []
  scrambleMoves.value = sequence
  positionVersion.value += 1
  status.value = 'Scrambled. Solve it with face clicks or notation buttons.'
}

function faceLayoutAt(x: number, y: number): { face: Face; x: number; y: number } | null {
  for (const layout of visualFaces) {
    if (x >= layout.x && x < layout.x + FACE_SIZE && y >= layout.y && y < layout.y + FACE_SIZE) return layout
  }
  return null
}

function pointerScreen(x: number, y: number): { x: number; y: number } {
  const zoom = canvasView.scale || 1
  return { x: x * zoom + canvasView.offsetX, y: y * zoom + canvasView.offsetY }
}

function pointerFace(args: unknown): Face | null {
  const event = args as { x?: number; y?: number } | null
  if (!event || typeof event.x !== 'number' || typeof event.y !== 'number') return null
  const zoom = canvasView.scale || 1
  const layout = faceLayoutAt(event.x / zoom, event.y / zoom)
  return layout?.face ?? null
}

function layoutViewport(width: number, height: number): void {
  const compact = width < 560 || height < 560
  const panelWidth = compact ? 150 : width < 760 ? 200 : 292
  canvasView.panelWidth = panelWidth
  canvasView.compact = compact
  const availableWidth = Math.max(80, compact ? width - 24 : width - panelWidth - 54)
  const availableHeight = Math.max(140, compact ? height - 186 : height - 16)
  const scale = Math.max(0.18, Math.min(1.08, Math.min(availableWidth / NET_WIDTH, availableHeight / NET_HEIGHT)))
  canvasView.scale = scale
  canvasView.offsetX = 12 + Math.max(0, (availableWidth - NET_WIDTH * scale) / 2)
  canvasView.offsetY = 8 + Math.max(0, (availableHeight - NET_HEIGHT * scale) / 2)
  layoutVersion.value += 1
}

async function syncViewport(): Promise<void> {
  try {
    const info = await logseq.App.getHostInfo()
    const host = (info as any)?.viewport
    const width = typeof host?.width === 'number' && host.width > 0 ? host.width : 1150
    const height = typeof host?.height === 'number' && host.height > 0 ? host.height : 760
    layoutViewport(width, height)
  } catch {
    canvasView.scale = 0.9
    canvasView.offsetX = 20
    canvasView.offsetY = 8
    layoutVersion.value += 1
  }
}

function labeledButton(label: string, onPress: () => void, variant: 'primary' | 'outline' | 'ghost' = 'outline'): unknown {
  return ui.button({ label, variant, onPress })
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
    { key: 'rubiks-cube-game', label: "Open Rubik's Cube", icon: 'grid-3x3' },
    open
  )
  await logseq.App.registerCommandPalette(
    { key: 'rubiks-cube-game-open', label: "Rubik's Cube: open game" },
    open
  )

  await logseq.UI.popup({ key: 'main', title: "Rubik's Cube", width: 1, height: 1, chrome: 'frameless' }, () => {
    void positionVersion.value
    void layoutVersion.value
    const zoom = canvasView.scale
    const scaled = (value: number) => value * zoom
    const scaledPx = (value: number) => Math.max(1, Math.round(scaled(value)))
    const facelets = faceletState()
    const history = moveHistory.value
    const lastMove = history.length ? history[history.length - 1] : null
    const lastFace = lastMove ? lastMove[0] as Face : null
    const children: unknown[] = [
      ui.positioned({
        key: 'viewport-probe',
        x: 0,
        y: 0,
        measure: true,
        child: ui.column({ widthViewport: 1, heightViewport: 1 }, []),
      }),
      ui.positioned({
        key: 'net-surface',
        x: 0,
        y: 0,
        child: ui.column({ width: scaledPx(NET_WIDTH), height: scaledPx(NET_HEIGHT), background: NET_BACKGROUND, borderColor: '#29415f', borderWidth: scaledPx(2), cornerRadius: scaledPx(14) }, []),
      }),
    ]

    for (const layout of visualFaces) {
      const isLast = layout.face === lastFace
      children.push(ui.positioned({
        key: `face-shell-${layout.face}`,
        x: scaled(layout.x - 3),
        y: scaled(layout.y - 3),
        child: ui.column({
          width: scaledPx(FACE_SIZE + 6),
          height: scaledPx(FACE_SIZE + 6),
          background: isLast ? '#0ea5e733' : '#00000000',
          borderColor: isLast ? ACCENT : '#26374f',
          borderWidth: scaledPx(isLast ? 3 : 1),
          cornerRadius: scaledPx(8),
        }, []),
      }))
      facelets[layout.face].forEach((colorFace, index) => {
        const row = Math.floor(index / 3)
        const column = index % 3
        const stickerFace = colorFace as Face
        const center = index === 4
        children.push(ui.positioned({
          key: `sticker-${layout.face}-${index}`,
          x: scaled(layout.x + column * (STICKER + STICKER_GAP)),
          y: scaled(layout.y + row * (STICKER + STICKER_GAP)),
          child: ui.column({
            width: scaledPx(STICKER),
            height: scaledPx(STICKER),
            background: faceColors[stickerFace],
            borderColor: STICKER_LINE,
            borderWidth: scaledPx(1),
            cornerRadius: scaledPx(5),
          }, []),
        }))
        if (center) {
          children.push(ui.positioned({
            key: `center-${layout.face}`,
            x: scaled(layout.x + STICKER + STICKER_GAP + 12),
            y: scaled(layout.y + STICKER + STICKER_GAP + 9),
            child: ui.text({ content: layout.face, size: scaledPx(12), weight: 800, color: darkTextFaces.has(stickerFace) ? '#111827' : '#f8fafc' }),
          }))
        }
      })
    }

    const latest = history.slice(-10)
    const latestText = latest.length ? latest.join(' ') : 'No turns yet.'
    const scrambleText = scrambleMoves.value.length ? scrambleMoves.value.join(' ') : 'No active scramble.'
    const moveRows = [
      ui.row({ gap: 6, flexWrap: true, cross: 'center' }, [
        ui.text({ content: `Face: ${selectedTurnFace.value}`, size: 12, weight: 800, color: faceColors[selectedTurnFace.value] }),
        labeledButton('Change', () => {
          const index = FACES.indexOf(selectedTurnFace.value)
          selectedTurnFace.value = FACES[(index + 1) % FACES.length]
          positionVersion.value += 1
        }, 'outline'),
      ]),
      ui.row({ gap: 6, flexWrap: true }, [
        labeledButton('Clockwise', () => applyMove(moveToken(selectedTurnFace.value, '')), 'primary'),
        labeledButton('Inverse', () => applyMove(moveToken(selectedTurnFace.value, "'")), 'outline'),
        labeledButton('Half turn', () => applyMove(moveToken(selectedTurnFace.value, '2')), 'outline'),
      ]),
    ]

    const closeButton = labeledButton('Close', () => void logseq.UI.setPopupVisible('main', false), 'outline')
    const compactPanel = ui.column({ gap: 8, padding: 10, widthViewport: 1, background: PANEL, borderColor: PANEL_LINE, borderWidth: 1 }, [
      ui.row({ main: 'space-between', cross: 'center' }, [
        ui.text({ content: "Rubik's Cube", size: 16, weight: 750, color: INK }),
        ui.text({ content: cubeIsSolved() ? 'solved' : 'mixed', size: 11, weight: 700, color: cubeIsSolved() ? '#34d399' : ACCENT }),
        closeButton,
      ]),
      ui.text({ content: status.value, size: 12, color: INK, lineHeight: 17 }),
      ui.row({ gap: 6, flexWrap: true }, [
        labeledButton('Scramble', scramble, 'primary'),
        labeledButton('Undo', undo, 'outline'),
        labeledButton('Reset', resetSolved, 'outline'),
      ]),
      ui.row({ gap: 6, flexWrap: true, cross: 'center' }, [
        ui.text({ content: `Face: ${selectedTurnFace.value}`, size: 12, weight: 800, color: faceColors[selectedTurnFace.value] }),
        labeledButton('Change', () => {
          const index = FACES.indexOf(selectedTurnFace.value)
          selectedTurnFace.value = FACES[(index + 1) % FACES.length]
          positionVersion.value += 1
        }, 'outline'),
        labeledButton('Clockwise', () => applyMove(moveToken(selectedTurnFace.value, '')), 'primary'),
        labeledButton('Inverse', () => applyMove(moveToken(selectedTurnFace.value, "'")), 'outline'),
        labeledButton('Half', () => applyMove(moveToken(selectedTurnFace.value, '2')), 'outline'),
      ]),
      ui.row({ gap: 10, flexWrap: true }, [
        ui.text({ content: `Turns ${history.length}`, size: 11, color: MUTED }),
        ui.text({ content: `Last ${lastMove ?? '—'}`, size: 11, color: MUTED }),
      ]),
    ])

    const panel = ui.column({ gap: 11, padding: 16, width: canvasView.panelWidth, background: PANEL, borderColor: PANEL_LINE, borderWidth: 1, cornerRadius: 16 }, [
      ui.row({ main: 'space-between', cross: 'center' }, [
        ui.text({ content: "Rubik's Cube", size: 20, weight: 750, color: INK }),
        ui.text({ content: cubeIsSolved() ? 'solved' : 'mixed', size: 11, weight: 700, color: cubeIsSolved() ? '#34d399' : ACCENT }),
        closeButton,
      ]),
      ui.text({ content: status.value, size: 13, color: cubeIsSolved() && history.length ? '#6ee7b7' : INK, lineHeight: 19 }),
      ui.column({ gap: 7 }, [
        stat('Turns', String(history.length)),
        stat('Last turn', lastMove ?? '—'),
        stat('State', cubeIsSolved() ? 'Solved' : 'Mixed'),
      ]),
      ui.row({ gap: 8, flexWrap: true }, [
        labeledButton('Scramble', scramble, 'primary'),
        labeledButton('Undo', undo, 'outline'),
        labeledButton('Reset', resetSolved, 'outline'),
      ]),
      ui.column({ gap: 7 }, [
        ui.text({ content: 'Face turns', size: 11, weight: 700, color: MUTED }),
        ...moveRows,
      ]),
      ...(canvasView.compact ? [] : [
        ui.column({ gap: 6 }, [
          ui.text({ content: 'Scramble', size: 11, weight: 700, color: MUTED }),
          ui.text({ content: scrambleText, size: 11, color: INK, mono: true, lineHeight: 16 }),
        ]),
        ui.column({ gap: 6 }, [
          ui.text({ content: 'Latest turns', size: 11, weight: 700, color: MUTED }),
          ui.text({ content: latestText, size: 11, color: INK, mono: true, lineHeight: 16 }),
        ]),
        ui.text({ content: 'Click any sticker to turn that face clockwise, or select a face and apply clockwise, inverse, or half turns in standard notation.', size: 11, color: MUTED, lineHeight: 16 }),
      ]),
    ])

    const activePanel = canvasView.compact ? compactPanel : panel

    return ui.overlay([
      ui.canvas({
        children,
        background: '#1f2937',
        offsetX: canvasView.offsetX,
        offsetY: canvasView.offsetY,
        scale: 1,
        panEnabled: false,
        onViewport: (args: unknown) => {
          const viewport = args as { offsetX?: number; offsetY?: number } | null
          if (!viewport || typeof viewport.offsetX !== 'number') return
          canvasView.offsetX = viewport.offsetX
          canvasView.offsetY = viewport.offsetY ?? canvasView.offsetY
        },
        onMeasure: (args: unknown) => {
          const batch = args as { measurements?: Record<string, { width?: number; height?: number }> } | null
          const probe = batch?.measurements?.['viewport-probe']
          if (typeof probe?.width === 'number' && typeof probe.height === 'number' && probe.width > 0 && probe.height > 0
            && (Math.abs(probe.width - measuredViewportWidth) > 1 || Math.abs(probe.height - measuredViewportHeight) > 1)) {
            measuredViewportWidth = probe.width
            measuredViewportHeight = probe.height
            layoutViewport(probe.width, probe.height)
          }
        },
        onPointer: (args: unknown) => {
          const event = args as { type?: string; x?: number; y?: number } | null
          const face = pointerFace(args)
          if (event?.type === 'down') {
            if (typeof event.x !== 'number' || typeof event.y !== 'number') {
              pointerStart = null
              return
            }
            const screen = pointerScreen(event.x, event.y)
            pointerStart = { face, screenX: screen.x, screenY: screen.y, mode: face ? 'turn' : 'pan' }
            return
          }
          if (event?.type === 'cancel') {
            pointerStart = null
            return
          }
          if (event?.type === 'move') {
            const start = pointerStart
            if (!start || start.mode !== 'pan' || typeof event.x !== 'number' || typeof event.y !== 'number') return
            const screen = pointerScreen(event.x, event.y)
            canvasView.offsetX += screen.x - start.screenX
            canvasView.offsetY += screen.y - start.screenY
            pointerStart = { ...start, screenX: screen.x, screenY: screen.y }
            layoutVersion.value += 1
            return
          }
          if (event?.type !== 'up') return
          const start = pointerStart
          pointerStart = null
          if (!start || start.mode !== 'turn' || !start.face || face !== start.face || typeof event.x !== 'number' || typeof event.y !== 'number') return
          const screen = pointerScreen(event.x, event.y)
          const distance = Math.hypot(screen.x - start.screenX, screen.y - start.screenY)
          if (distance <= 8) applyMove(moveToken(start.face, ''))
        },
      }),
      ui.align({ alignment: canvasView.compact ? 'bottom' : 'top-trailing', child: ui.column({ padding: canvasView.compact ? 6 : 18 }, [ui.scroll(activePanel)]) }),
    ])
  })
})
