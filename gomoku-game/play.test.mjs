import test from 'node:test'
import { play } from '../shared/play-board.mjs'

test('Resize and play gomoku-game', () => play(import.meta.url, 'gomoku-game'))
