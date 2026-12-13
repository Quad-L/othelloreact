// game/board.js の単体テスト（詳細設計書 4.2 の UT-B-01〜22）

import { describe, it, expect } from 'vitest'
import { SIZE, EMPTY, BLACK, WHITE } from './constants.js'
import {
  createInitialBoard,
  isInside,
  getFlips,
  isValidMove,
  getValidMoves,
  applyMove,
  countStones,
  getFlippedCells,
} from './board.js'
import { parseBoard } from '../test/parseBoard.js'

const INITIAL = `
  ........
  ........
  ........
  ...○●...
  ...●○...
  ........
  ........
  ........
`

/** getFlips の結果は順番を問わないので、並べ替えてから比べる */
const sorted = (cells) => [...cells].sort((a, b) => a[0] - b[0] || a[1] - b[1])

describe('createInitialBoard', () => {
  it('UT-B-01: 8行 × 8列である', () => {
    const board = createInitialBoard()
    expect(board).toHaveLength(SIZE)
    for (const line of board) {
      expect(line).toHaveLength(SIZE)
    }
  })

  it('UT-B-02: 中央4マスが正しく、他は全部 EMPTY', () => {
    expect(createInitialBoard()).toEqual(parseBoard(INITIAL))
  })

  it('UT-B-03: 行が独立している（1マス変えても他の行は変わらない）', () => {
    const board = createInitialBoard()
    board[0][0] = BLACK
    expect(board[1][0]).toBe(EMPTY)
    expect(board[7][0]).toBe(EMPTY)
  })
})

describe('isInside', () => {
  it('UT-B-04: 四隅は盤内', () => {
    expect(isInside(0, 0)).toBe(true)
    expect(isInside(0, 7)).toBe(true)
    expect(isInside(7, 0)).toBe(true)
    expect(isInside(7, 7)).toBe(true)
  })

  it('UT-B-05: 1つ外側は盤外', () => {
    expect(isInside(-1, 0)).toBe(false)
    expect(isInside(0, -1)).toBe(false)
    expect(isInside(8, 0)).toBe(false)
    expect(isInside(0, 8)).toBe(false)
  })
})

describe('getFlips', () => {
  it('UT-B-06: 1方向・1個', () => {
    const board = parseBoard(INITIAL)
    expect(getFlips(board, 2, 3, BLACK)).toEqual([[3, 3]])
  })

  it('UT-B-07: 1方向・複数個（★○○●）', () => {
    const board = parseBoard(`
      .○○●....
      ........
      ........
      ........
      ........
      ........
      ........
      ........
    `)
    expect(sorted(getFlips(board, 0, 0, BLACK))).toEqual([
      [0, 1],
      [0, 2],
    ])
  })

  it('UT-B-08: 複数方向（横と縦）', () => {
    const board = parseBoard(`
      .○●.....
      ○.......
      ●.......
      ........
      ........
      ........
      ........
      ........
    `)
    expect(sorted(getFlips(board, 0, 0, BLACK))).toEqual([
      [0, 1],
      [1, 0],
    ])
  })

  it('UT-B-09: 空マスで途切れると裏返らない（★○○.）', () => {
    const board = parseBoard(`
      .○○.●...
      ........
      ........
      ........
      ........
      ........
      ........
      ........
    `)
    expect(getFlips(board, 0, 0, BLACK)).toEqual([])
  })

  it('UT-B-10: 盤の端まで相手の石が続くと裏返らない', () => {
    const board = parseBoard(`
      .○○○○○○○
      ........
      ........
      ........
      ........
      ........
      ........
      ........
    `)
    expect(getFlips(board, 0, 0, BLACK)).toEqual([])
  })

  it('UT-B-11: 隣が自分の石なら、その方向は0個（★●○●）', () => {
    const board = parseBoard(`
      .●○●....
      ........
      ........
      ........
      ........
      ........
      ........
      ........
    `)
    expect(getFlips(board, 0, 0, BLACK)).toEqual([])
  })

  it('UT-B-12: すでに石があるマスには置けない', () => {
    const board = parseBoard(INITIAL)
    expect(getFlips(board, 3, 3, BLACK)).toEqual([])
  })

  it('UT-B-13: 盤外の座標には置けない', () => {
    const board = parseBoard(INITIAL)
    expect(getFlips(board, -1, 0, BLACK)).toEqual([])
  })
})

describe('isValidMove', () => {
  it('UT-B-14: 置けるマスは true、置けないマスは false', () => {
    const board = parseBoard(INITIAL)
    expect(isValidMove(board, 2, 3, BLACK)).toBe(true)
    expect(isValidMove(board, 0, 0, BLACK)).toBe(false)
  })
})

describe('getValidMoves', () => {
  it('UT-B-15: 初期盤面・黒（この順で返る）', () => {
    expect(getValidMoves(parseBoard(INITIAL), BLACK)).toEqual([
      [2, 3],
      [3, 2],
      [4, 5],
      [5, 4],
    ])
  })

  it('UT-B-16: 初期盤面・白（この順で返る）', () => {
    expect(getValidMoves(parseBoard(INITIAL), WHITE)).toEqual([
      [2, 4],
      [3, 5],
      [4, 2],
      [5, 3],
    ])
  })

  it('UT-B-17: 置ける場所がなければ空配列', () => {
    const board = parseBoard(`
      ........
      ........
      ........
      ...●●...
      ...●●...
      ........
      ........
      ........
    `)
    expect(getValidMoves(board, BLACK)).toEqual([])
    expect(getValidMoves(board, WHITE)).toEqual([])
  })
})

describe('applyMove', () => {
  it('UT-B-18: 石を置いて挟んだ石を裏返す', () => {
    const next = applyMove(parseBoard(INITIAL), 2, 3, BLACK)
    expect(next).toEqual(
      parseBoard(`
        ........
        ........
        ...●....
        ...●●...
        ...●○...
        ........
        ........
        ........
      `),
    )
    expect(countStones(next)).toEqual({ black: 4, white: 1 })
  })

  it('UT-B-19: 元の盤面は変更しない', () => {
    const board = parseBoard(INITIAL)
    applyMove(board, 2, 3, BLACK)
    expect(board).toEqual(parseBoard(INITIAL))
  })

  it('UT-B-20: 置けない手を渡すと Error を投げる', () => {
    const board = parseBoard(INITIAL)
    expect(() => applyMove(board, 0, 0, BLACK)).toThrow('Invalid move')
  })
})

describe('countStones', () => {
  it('UT-B-21: 初期盤面は黒2・白2', () => {
    expect(countStones(parseBoard(INITIAL))).toEqual({ black: 2, white: 2 })
  })

  it('UT-B-22: 空の盤面は黒0・白0', () => {
    const empty = Array.from({ length: SIZE }, () => Array(SIZE).fill(EMPTY))
    expect(countStones(empty)).toEqual({ black: 0, white: 0 })
  })
})

// ---------- 改善3: 裏返しのアニメーション（詳細設計書 16章の UT-B-23〜25） ----------

describe('getFlippedCells（F-15）', () => {
  it('UT-B-23: 裏返った石だけを返す（新しく置いた石は含まない）', () => {
    const before = parseBoard(INITIAL)
    const after = applyMove(before, 2, 3, BLACK)
    expect(getFlippedCells(before, after)).toEqual([[3, 3]])
  })

  it('UT-B-24: 複数方向に裏返った石を row 昇順 → col 昇順で返す', () => {
    // UT-B-08 と同じ局面。黒が (0,0) に打つと (0,1) と (1,0) が裏返る
    const before = parseBoard(`
      .○●.....
      ○.......
      ●.......
      ........
      ........
      ........
      ........
      ........
    `)
    const after = applyMove(before, 0, 0, BLACK)
    expect(getFlippedCells(before, after)).toEqual([
      [0, 1],
      [1, 0],
    ])
  })

  it('UT-B-25: 同じ盤面なら空配列', () => {
    const board = parseBoard(INITIAL)
    expect(getFlippedCells(board, board)).toEqual([])
  })
})
