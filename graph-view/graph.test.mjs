import assert from 'node:assert/strict'
import test from 'node:test'
import { openPlugin } from '../shared/test-host.mjs'

test('registers a native pane, uses semantic theme tokens, auto-falls back on unlinked pages, and handles narrow viewports and filters', async () => {
  let current = null
  let globalEdges = []
  const workspaceCalls = []
  const navigated = []
  const pages = new Map([
    [1, ['Alpha', '11111111-1111-4111-8111-111111111111']],
    [2, ['Beta', '22222222-2222-4222-8222-222222222222']],
    [3, ['Gamma', '33333333-3333-4333-8333-333333333333']],
    [9, ['2027-01-02', '99999999-9999-4999-8999-999999999999']],
  ])
  const app = await openPlugin(import.meta.url, {
    getHostInfo: async () => ({ viewport: { width: 340, height: 560 } }),
    getCurrentPage: async () => current,
    navigate: async (target) => { navigated.push(target) },
    workspace: async (op, id) => {
      workspaceCalls.push({ op, id })
      if (op === 'snapshot') return { tabs: [{ id: 'tab-1', active: true, panes: [] }] }
      return {}
    },
    datascriptQuery: async (query, [ids]) => {
      if (query.includes(':block/uuid #uuid')) {
        for (const [entity, [, uuid]] of pages) {
          if (query.includes(uuid)) return [[entity]]
        }
        return []
      }
      if (query.includes('?title ?uuid ?page')) {
        return (ids ?? []).filter((id) => pages.has(id)).map((id) => {
          const [title, uuid] = pages.get(id)
          return [title, uuid, id]
        })
      }
      if (query.includes('(sample ')) return globalEdges
      return []
    },
  })

  const has = (label) => app.nodes().some((node) => node.label === label)
  const hasText = (snippet) => app.nodes().some((node) => typeof node.content === 'string' && node.content.includes(snippet))

  // Native workspace pane registration
  assert.equal(app.surfaces.get('main')?.kind, 'pane')

  // Empty workspace with zero edges anywhere shows empty state and offers global mode
  await app.command('graph-view')
  assert.ok(workspaceCalls.some((call) => call.op === 'openPane' && call.id === 'main'))
  assert.ok(has('Explore global graph'))
  await app.press('Explore global graph')

  // Unlinked journal page automatically falls back to global graph with subtle status hint
  current = { uuid: '99999999-9999-4999-8999-999999999999', title: '2027-01-02' }
  globalEdges = [[1, 2], [2, 3], [1, 3]]
  await app.command('graph-view')
  assert.ok(hasText('No links on current page · showing global graph'))
  const canvas = app.nodes().find((node) => node.type === 'canvas')
  assert.ok(canvas)
  assert.equal(canvas.background, 'background')
  assert.ok(!app.nodes().some((node) => node.background === '#020617' || node.background === '#f8fafced'))

  // Narrow viewport controls stay within 340px width and filter/clear works cleanly
  await app.press('Show controls')
  assert.ok(!app.nodes().some((node) => typeof node.width === 'number' && node.width > 340))

  // Journals are hidden by default in global graph and can be toggled on, plus Grid layout switches coordinates
  assert.ok(!app.nodes().some((node) => node.key === 'node-99999999-9999-4999-8999-999999999999'))
  assert.ok(has('Grid'))
  await app.press('Grid')
  const journalToggle = app.nodes().find((node) => node.label === 'Show journals' && node.onToggle)
  assert.ok(journalToggle)
  await app.fire(journalToggle.onToggle, { checked: true })
  assert.ok(app.nodes().some((node) => node.key === 'node-99999999-9999-4999-8999-999999999999'))

  const scaleBeforeZoom = canvas.scale
  await app.press('+')
  const canvasAfterZoom = app.nodes().find((node) => node.type === 'canvas')
  assert.ok(canvasAfterZoom.scale > scaleBeforeZoom)

  await app.fire(app.nodes().find((node) => node.onChange).onChange, { value: 'missing' })
  await app.press('Apply')
  assert.ok(hasText('No matching pages'))
  await app.press('Clear filter')
  assert.ok(app.nodes().some((node) => node.key?.startsWith('node-')))
  assert.ok(!has('Clear filter'))

  // Clicking a node opens the detail card with Open page and connected neighbors
  const nodePoint = app.nodes().find((node) => node.key === 'node-11111111-1111-4111-8111-111111111111')
  assert.ok(nodePoint)
  const cx = nodePoint.x + nodePoint.child.diameter / 2
  const cy = nodePoint.y + nodePoint.child.diameter / 2
  const liveCanvas = app.nodes().find((node) => node.type === 'canvas')
  await app.fire(liveCanvas.onPointer, { type: 'down', x: cx, y: cy })
  await app.fire(liveCanvas.onPointer, { type: 'up', x: cx, y: cy })
  assert.ok(has('Open page'))
  assert.ok(hasText('Connected pages'))
  assert.ok(has('Beta'))
  await app.press('Open page')
  assert.deepEqual(navigated[0], { kind: 'page', uuid: '11111111-1111-4111-8111-111111111111' })
})
