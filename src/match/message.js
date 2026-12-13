// 画面に出すメッセージの文（詳細設計書 3 章）。React は使わない。

import { BLACK, WHITE, EMPTY } from '../game/constants.js'
import { countStones } from '../game/board.js'
import { getWinner } from '../game/game.js'
import { isCpuTurn } from './match.js'

/** 石の色の名前（3.1） */
export const NAME = Object.freeze({ [BLACK]: '黒', [WHITE]: '白' })

/**
 * 画面に出すメッセージの文を返す（3.2）。
 * @param {import('../game/game.js').GameState} game
 * @param {'pvp' | 'cpu'} mode
 * @returns {string}
 */
export function getMessage(game, mode) {
  if (game.status === 'finished') {
    const { black, white } = countStones(game.board)
    const score = `黒 ${black} - 白 ${white}`
    const winner = getWinner(game)
    return winner === EMPTY ? `引き分けです（${score}）` : `${NAME[winner]}の勝ちです（${score}）`
  }

  const turn = isCpuTurn(game, mode)
    ? `CPU（${NAME[game.currentPlayer]}）が考えています…`
    : `${NAME[game.currentPlayer]}の番です`

  // 考え中でもパスの文は消さない（基本設計 8 章 No.3）
  return game.passed === null ? turn : `${NAME[game.passed]}は置ける場所がないのでパスです。${turn}`
}
