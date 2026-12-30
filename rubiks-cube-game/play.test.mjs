import test from 'node:test'
import { play } from '../shared/play-board.mjs'

test('Resize and play rubiks-cube-game', () => play(import.meta.url, 'rubiks-cube-game'))
