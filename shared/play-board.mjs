import assert from 'node:assert/strict'
import { openPlugin } from './test-host.mjs'

export async function play(url, id) {
  const app = await openPlugin(url)
  const find = key => app.nodes().find(n => n.key === key)
  const canvas = () => app.nodes().find(n => n.type === 'canvas')
  const click = (x, y, type = 'up') => app.fire(canvas().onPointer, { type, x, y })
  await app.command(id + '-open')
  for (const [width, height] of [[1180, 690], [620, 350], [375, 700]]) {
    await app.fire(canvas().onMeasure, { measurements: { 'viewport-probe': { width, height } } })
    const board = (find('board-surface') ?? find('net-surface')).child
    const tray = app.nodes().find(n => n.type === 'align')
    const bounds = tray.child
    assert.ok(bounds.width <= width && bounds.height <= height)
    const vertical = tray.alignment === 'bottom'
    assert.ok(canvas().offsetX + board.width <= width - (vertical ? 0 : bounds.width))
    assert.ok(canvas().offsetY + board.height <= height - (vertical ? bounds.height : 0))
    if (vertical) assert.ok(board.width > width * 0.8)
  }
  if (id === 'chess-game') {
    const square = key => find('square-' + key)
    const color = square('a1').child.background
    await app.press('Flip')
    assert.equal(square('a1').child.background, color)
    await app.press('Switch game mode')
    for (const key of ['e2', 'e4']) {
      const { x, y, child } = square(key)
      await click(x + child.width / 2, y + child.height / 2)
    }
    assert.equal(square('e4').child.children[0].content, '♙')
    await app.press('Undo')
    assert.equal(square('e2').child.children[0].content, '♙')
  } else if (id === 'gomoku-game') {
    await app.press('Switch game mode')
    const scale = find('board-surface').child.width / 532
    for (let i = 0; i < 9; i++) await click((28 + 34 * Math.floor(i / 2)) * scale, (28 + 34 * (i % 2)) * scale)
    assert.ok(find('win-line'))
    await app.press('Undo')
    assert.ok(!find('win-line'))
  } else {
    const colors = () => app.nodes().filter(n => n.key?.startsWith('sticker-')).map(n => n.child.background)
    const original = colors()
    await app.press('F')
    await app.press('Clockwise')
    assert.notDeepEqual(colors(), original)
    await app.press('Inverse')
    assert.deepEqual(colors(), original)
    const { x, y } = find('sticker-F-4')
    await click(x + 3, y + 3, 'down')
    await click(x + 3, y + 3)
    assert.notDeepEqual(colors(), original)
    await app.press('Undo')
    assert.deepEqual(colors(), original)
  }
}
