// ゲームの進行（詳細設計書 5章）。
// 手番・パス・終局・待ったを扱う。state は書き換えず、新しい state を返す。

import { BLACK, WHITE, EMPTY } from './constants.js'
import {
  createInitialBoard,
  isValidMove,
  getValidMoves,
  applyMove,
  countStones,
} from './board.js'

/**
 * @typedef {Object} GameState
 * @property {number[][]} board
 * @property {number} currentPlayer BLACK または WHITE
 * @property {'playing' | 'finished'} status
 * @property {number | null} passed 直前の手でパスになったプレイヤー
 * @property {[number, number] | null} lastMove 最後に打たれたマス（13.2）
 * @property {Object[]} history 過去の状態（history を除いた state。古い順）
 */

/** state から history を除いた「その時点の記録」を作る */
function snapshot(state) {
  const { board, currentPlayer, status, passed, lastMove } = state
  return { board, currentPlayer, status, passed, lastMove }
}

/**
 * 新しいゲームを始める（5.2）。
 * @returns {GameState}
 */
export function createGame() {
  return {
    board: createInitialBoard(),
    currentPlayer: BLACK,
    status: 'playing',
    passed: null,
    lastMove: null,
    history: [],
  }
}

/**
 * 現在の手番のプレイヤーが (row, col) に打つ（5.3）。
 * パス・終局の判定まで行った新しい state を返す。
 * 打てない場合は、受け取った state をそのまま返す。
 * @param {GameState} state
 * @param {number} row
 * @param {number} col
 * @returns {GameState}
 */
export function play(state, row, col) {
  const player = state.currentPlayer

  // 事前チェック: 終局後、または置けないマス
  if (state.status === 'finished' || !isValidMove(state.board, row, col, player)) {
    return state
  }

  const opponent = -player
  const board = applyMove(state.board, row, col, player)
  const history = [...state.history, snapshot(state)]
  const lastMove = [row, col]

  // 通常: 相手の番
  if (getValidMoves(board, opponent).length > 0) {
    return { board, currentPlayer: opponent, status: 'playing', passed: null, lastMove, history }
  }

  // 相手は置けないが自分は置ける: 相手はパス
  if (getValidMoves(board, player).length > 0) {
    return { board, currentPlayer: player, status: 'playing', passed: opponent, lastMove, history }
  }

  // 両者とも置けない: 終局
  return { board, currentPlayer: opponent, status: 'finished', passed: null, lastMove, history }
}

/**
 * 1手戻す（5.4）。履歴がなければ state をそのまま返す。
 * @param {GameState} state
 * @returns {GameState}
 */
export function undo(state) {
  const { history } = state
  if (history.length === 0) {
    return state
  }
  const prev = history[history.length - 1]
  return { ...prev, history: history.slice(0, -1) }
}

/**
 * 石の多いほうを返す（5.5）。同数なら EMPTY（引き分け）。
 * @param {GameState} state
 * @returns {number} BLACK / WHITE / EMPTY
 */
export function getWinner(state) {
  const { black, white } = countStones(state.board)
  if (black > white) return BLACK
  if (white > black) return WHITE
  return EMPTY
}
