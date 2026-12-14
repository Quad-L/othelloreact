// 対局の進め方（詳細設計書 2 章、24 章）。
// game/ が知らないこと（対戦モード、CPU の担当）を扱う。React は使わない。

import { BLACK, WHITE } from '../game/constants.js'
import { play, undo } from '../game/game.js'
import { getFlippedCells } from '../game/board.js'

/** CPU 対戦での人間の色（先手） */
export const HUMAN = BLACK

/** CPU 対戦での CPU の色 */
export const CPU = WHITE

/** CPU が打つまで待つ時間（ミリ秒）。すぐ打つと、人間が何が起きたか分からないため */
export const CPU_DELAY = 600

/**
 * CPU の番か（＝ CPU が考え中か）を返す（2.2）。
 * 考え中の表示、マスを押せなくする、CPU のタイマーの 3 つは、すべてこの関数で決める。
 * @param {import('../game/game.js').GameState} game
 * @param {'pvp' | 'cpu'} mode
 * @returns {boolean}
 */
export function isCpuTurn(game, mode) {
  return mode === 'cpu' && game.status === 'playing' && game.currentPlayer === CPU
}

/**
 * 「待った」で戻した game を返す（2.3）。
 * 2人対戦は 1 手、CPU 対戦は人間の番になるまで戻す。
 * @param {import('../game/game.js').GameState} game
 * @param {'pvp' | 'cpu'} mode
 * @returns {import('../game/game.js').GameState}
 */
export function undoForMode(game, mode) {
  let next = undo(game)
  if (mode === 'cpu') {
    while (next.currentPlayer !== HUMAN && next.history.length > 0) {
      next = undo(next)
    }
  }
  return next
}

/**
 * 石を打ち、打った後の game と、裏返った石を返す（24.2）。
 * 裏返った石は、打つ前と後の盤を比べて求める（写した getFlippedCells）。
 * @param {import('../game/game.js').GameState} game
 * @param {number} row
 * @param {number} col
 * @returns {{ game: import('../game/game.js').GameState, flipped: [number, number][] }}
 */
export function playMove(game, row, col) {
  const next = play(game, row, col)
  return { game: next, flipped: getFlippedCells(game.board, next.board) }
}

/**
 * 裏返りのない形にする（24.2）。待った、最初から、モードの変更、起動したときに使う。
 * @param {import('../game/game.js').GameState} game
 * @returns {{ game: import('../game/game.js').GameState, flipped: [number, number][] }}
 */
export function withoutFlips(game) {
  return { game, flipped: [] }
}
