// CPU の思考（詳細設計書 9.1〜9.3、17章）。
// 何手か先まで読み（ミニマックス法 + アルファベータ法）、評価値が一番高くなる手を選ぶ。

import { SIZE } from '../game/constants.js'
import { getValidMoves, applyMove, countStones } from '../game/board.js'

/** 既定の読む深さ（17.2: 計算時間を測って決めた） */
export const DEFAULT_DEPTH = 4

/** 勝ち負けが決まった局面の点数。重み表の合計より十分大きくする（17.3） */
export const WIN_SCORE = 100000

/**
 * マスの重み表（9.1）。角は高く、角の隣は低い。
 * 誤って書き換えられないよう凍結する。
 */
export const WEIGHTS = Object.freeze(
  [
    [120, -20, 20, 5, 5, 20, -20, 120],
    [-20, -40, -5, -5, -5, -5, -40, -20],
    [20, -5, 15, 3, 3, 15, -5, 20],
    [5, -5, 3, 3, 3, 3, -5, 5],
    [5, -5, 3, 3, 3, 3, -5, 5],
    [20, -5, 15, 3, 3, 15, -5, 20],
    [-20, -40, -5, -5, -5, -5, -40, -20],
    [120, -20, 20, 5, 5, 20, -20, 120],
  ].map((row) => Object.freeze(row)),
)

/**
 * player から見た盤面の点数（9.2）。
 * 自分の石は +重み、相手の石は -重み、空きマスは 0。
 * @param {number[][]} board
 * @param {number} player BLACK または WHITE
 * @returns {number}
 */
export function evaluate(board, player) {
  let score = 0
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      // board の値は 1 / -1 / 0 なので、player を掛けると「自分なら +1、相手なら -1」になる
      score += WEIGHTS[row][col] * board[row][col] * player
    }
  }
  return score
}

/**
 * 終局した盤面の点数（17.3）。石の数で勝ち負けを決める。
 * @returns {number} player から見た点数
 */
function finalScore(board, player) {
  const { black, white } = countStones(board)
  const diff = (black - white) * player // BLACK = 1, WHITE = -1 なので、掛けると player から見た差になる
  if (diff > 0) return WIN_SCORE + diff
  if (diff < 0) return -WIN_SCORE + diff
  return 0
}

/**
 * depth 手先まで読んだときの、player から見た評価値（17.3）。
 * 相手から見た評価値の符号を反転すると自分から見た評価値になる性質を使う（ネガマックス法）。
 * alpha: 自分がすでに確保できている最低点、beta: 相手が許す最高点。
 */
function search(board, player, depth, alpha, beta) {
  if (depth === 0) return evaluate(board, player)

  const moves = getValidMoves(board, player)
  if (moves.length === 0) {
    // 相手も置けなければ終局
    if (getValidMoves(board, -player).length === 0) return finalScore(board, player)
    // パス: 相手の番として読み進める（深さは減らさない）
    return -search(board, -player, depth, -beta, -alpha)
  }

  let best = -Infinity
  for (const [row, col] of moves) {
    const score = -search(applyMove(board, row, col, player), -player, depth - 1, -beta, -alpha)
    if (score > best) best = score
    if (score > alpha) alpha = score
    // 枝刈り: 相手はこの局面にならない手を選ぶので、残りの手は読まなくてよい
    if (alpha >= beta) break
  }
  return best
}

/**
 * CPU が打つ手を選ぶ（9.3、17.3）。置ける場所がなければ null。
 * 同点のときは先に見つけた手（左上に近い手）を選ぶ。
 * depth = 1 のときは、1手先の評価だけで選ぶ（9章の方式と同じ）。
 * @param {number[][]} board
 * @param {number} player
 * @param {number} [depth] 読む深さ（省略時は DEFAULT_DEPTH）
 * @returns {[number, number] | null}
 */
export function chooseMove(board, player, depth = DEFAULT_DEPTH) {
  let best = null
  let bestScore = -Infinity
  let alpha = -Infinity

  for (const [row, col] of getValidMoves(board, player)) {
    const score = -search(applyMove(board, row, col, player), -player, depth - 1, -Infinity, -alpha)
    if (score > bestScore) {
      best = [row, col]
      bestScore = score
      alpha = Math.max(alpha, score)
    }
  }
  return best
}
