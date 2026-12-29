import assert from 'node:assert/strict'
import test from 'node:test'
import { waterfall } from './placement.mjs'

function arrange(width, heights) {
  const sizes = waterfall.widths({width, count: heights.length})
    .map((width, i) => ({width, height: heights[i]}))
  return waterfall.layout({width, sizes})
}

test('changes tracks at exact widths and caps at four', () => {
  for (const [width, tracks] of [[80,1],[435.5,1],[436,2],[659,2],[660,3],[884,4],[1600.5,4]]) {
    const {frames} = arrange(width, [1,2,3,4,5])
    const first = frames.filter(frame => frame.y === 0)
    assert.equal(first.length, tracks)
    const last = first.at(-1)
    assert.ok(Math.abs(last.x + last.width - width) < 1e-9)
  }
})

test('uses measured heights, breaks ties left to right and drops the trailing gutter', () => {
  const {height, frames} = arrange(436, [100,40,48,20])
  assert.deepEqual(frames.map(({x,y}) => [x,y]), [[0,0],[224,0],[224,52],[0,112]])
  assert.equal(height, 132)
  assert.equal(arrange(436, [30,40,48,20]).frames[2].x, 0)
})

test('empty and short lists do not reserve unused tracks', () => {
  assert.deepEqual(arrange(800, []), {height:0,frames:[]})
  assert.deepEqual(arrange(800, [40]).frames, [{x:0,y:0,width:800,height:40}])
})
