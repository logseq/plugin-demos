import test from 'node:test'
import { play } from '../shared/play-board.mjs'

test('Resize and play chess-game', () => play(import.meta.url, 'chess-game'))
