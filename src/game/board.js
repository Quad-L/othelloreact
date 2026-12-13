// 盤面の操作（詳細設計書 3章）。
// DOM には一切触らない。受け取った board は書き換えない（詳細設計書 1.2）。

import { SIZE, EMPTY, BLACK, WHITE, DIRECTIONS } from './constants.js'

/**
 * 初期配置の盤面を作る（3.1）。
 * @returns {number[][]} SIZE × SIZE の2次元配列
 */
export function createInitialBoard() {
  // 行ごとに新しい配列を作る。Array(SIZE).fill(Array(SIZE).fill(EMPTY)) は
  // 全行が同じ配列を共有してしまうので使わない。
  const board = Array.from({ length: SIZE }, () => Array(SIZE).fill(EMPTY))

  const low = SIZE / 2 - 1 // 3
  const high = SIZE / 2 // 4
  board[low][low] = WHITE
  board[high][high] = WHITE
  board[low][high] = BLACK
  board[high][low] = BLACK

  return board
}

/**
 * 座標が盤の内側かどうか（3.2）。
 * @param {number} row
 * @param {number} col
 * @returns {boolean}
 */
export function isInside(row, col) {
  return row >= 0 && row < SIZE && col >= 0 && col < SIZE
}

/**
 * (row, col) に player が置いたとき、裏返る石の座標一覧を返す（3.3）。
 * 置けない場合は空配列。
 * @param {number[][]} board
 * @param {number} row
 * @param {number} col
 * @param {number} player BLACK または WHITE
 * @returns {[number, number][]}
 */
export function getFlips(board, row, col, player) {
  // 事前チェック: 盤外、またはすでに石があるマスには置けない
  if (!isInside(row, col) || board[row][col] !== EMPTY) {
    return []
  }

  const opponent = -player
  const flips = []

  for (const [dRow, dCol] of DIRECTIONS) {
    const line = [] // この方向で裏返る候補
    let r = row + dRow
    let c = col + dCol

    // 相手の石が続くあいだ進む
    while (isInside(r, c) && board[r][c] === opponent) {
      line.push([r, c])
      r += dRow
      c += dCol
    }

    // 相手の石を1つ以上越えた先に自分の石があれば、挟めている
    if (line.length > 0 && isInside(r, c) && board[r][c] === player) {
      flips.push(...line)
    }
    // それ以外（空マス・盤外・隣が自分の石）は、この方向は0個
  }

  return flips
}

/**
 * (row, col) に player が置けるかどうか（3.4）。
 * @returns {boolean}
 */
export function isValidMove(board, row, col, player) {
  return getFlips(board, row, col, player).length > 0
}

/**
 * player が置けるマスの一覧を返す（3.5）。
 * 並び順は row 昇順 → col 昇順（詳細設計書 1.4）。
 * @param {number[][]} board
 * @param {number} player
 * @returns {[number, number][]}
 */
export function getValidMoves(board, player) {
  const moves = []
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (isValidMove(board, row, col, player)) {
        moves.push([row, col])
      }
    }
  }
  return moves
}

/**
 * (row, col) に player の石を置き、挟んだ石を裏返した「新しい盤面」を返す（3.6）。
 * 元の board は変更しない。
 * @throws {Error} 置けない手が渡されたとき（プログラムの誤り。詳細設計書 1.3）
 * @returns {number[][]}
 */
export function applyMove(board, row, col, player) {
  const flips = getFlips(board, row, col, player)
  if (flips.length === 0) {
    throw new Error(`Invalid move: (${row}, ${col}) for player ${player}`)
  }

  // 深いコピー: 外側だけでなく各行もコピーする
  const next = board.map((line) => [...line])

  next[row][col] = player
  for (const [r, c] of flips) {
    next[r][c] = player
  }
  return next
}

/**
 * 黒と白の石の数を数える（3.7）。
 * @param {number[][]} board
 * @returns {{ black: number, white: number }}
 */
export function countStones(board) {
  let black = 0
  let white = 0
  for (const line of board) {
    for (const cell of line) {
      if (cell === BLACK) black++
      else if (cell === WHITE) white++
    }
  }
  return { black, white }
}

/**
 * 打つ前と後の盤面を比べ、石の色が変わったマス（裏返った石）を返す（15.2）。
 * 新しく置いた石は、打つ前が EMPTY なので含まない。
 * 並び順は row 昇順 → col 昇順（詳細設計書 1.4）。
 * @param {number[][]} before
 * @param {number[][]} after
 * @returns {[number, number][]}
 */
export function getFlippedCells(before, after) {
  const cells = []
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (before[row][col] !== EMPTY && before[row][col] !== after[row][col]) {
        cells.push([row, col])
      }
    }
  }
  return cells
}
