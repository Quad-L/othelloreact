// game/game.js の単体テスト（詳細設計書 6.2 の UT-G-01〜16）

import { describe, it, expect } from 'vitest'
import { BLACK, WHITE, EMPTY } from './constants.js'
import { getValidMoves } from './board.js'
import { createGame, play, undo, getWinner } from './game.js'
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

/** 任意の局面から始めるための state を作る（詳細設計書 6.1） */
function makeState(boardText, currentPlayer = BLACK, extra = {}) {
  return {
    board: parseBoard(boardText),
    currentPlayer,
    status: 'playing',
    passed: null,
    lastMove: null,
    history: [],
    ...extra,
  }
}

describe('createGame', () => {
  it('UT-G-01: 初期状態', () => {
    expect(createGame()).toEqual(makeState(INITIAL, BLACK))
  })

  it('UT-G-02: ゲームどうしで盤面を共有していない', () => {
    const a = createGame()
    const b = createGame()
    expect(a.board).not.toBe(b.board)
    a.board[0][0] = BLACK
    expect(b.board[0][0]).toBe(EMPTY)
  })
})

describe('play', () => {
  it('UT-G-03: 通常の手を打つと石が裏返り、白の番になる', () => {
    const next = play(createGame(), 2, 3)
    expect(next.board).toEqual(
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
    expect(next.currentPlayer).toBe(WHITE)
    expect(next.status).toBe('playing')
    expect(next.passed).toBeNull()
    expect(next.history).toHaveLength(1)
  })

  it('UT-G-04: 置けないマスなら同じ state を返す', () => {
    const state = createGame()
    expect(play(state, 0, 0)).toBe(state)
  })

  it('UT-G-05: 終局後は同じ state を返す', () => {
    const state = makeState(INITIAL, BLACK, { status: 'finished' })
    expect(play(state, 2, 3)).toBe(state)
  })

  it('UT-G-06: 元の state は変更しない', () => {
    const state = createGame()
    const before = structuredClone(state)
    play(state, 2, 3)
    expect(state).toEqual(before)
  })

  it('UT-G-07: 相手が置けず自分は置けるとき、相手はパスして自分の番のまま', () => {
    // 黒が (0,0) に打つと、白は (7,6) だけになり置ける場所がない。
    // 黒は (7,5) に置ける。
    const state = makeState(`
      .○●.....
      ........
      ........
      ........
      ........
      ........
      ........
      ......○●
    `)
    const next = play(state, 0, 0)
    expect(next.currentPlayer).toBe(BLACK)
    expect(next.passed).toBe(WHITE)
    expect(next.status).toBe('playing')
  })

  it('UT-G-08: 通常の手を打つとパスの表示が消える', () => {
    const state = makeState(INITIAL, BLACK, { passed: WHITE })
    expect(play(state, 2, 3).passed).toBeNull()
  })

  it('UT-G-09: 最後の1マスに打って盤が埋まると終局', () => {
    const state = makeState(`
      .○●●●●●●
      ●●●●●●●●
      ●●●●●●●●
      ●●●●●●●●
      ●●●●●●●●
      ●●●●●●●●
      ●●●●●●●●
      ●●●●●●●●
    `)
    const next = play(state, 0, 0)
    expect(next.status).toBe('finished')
    expect(next.passed).toBeNull()
  })

  it('UT-G-10: 空きマスがあっても両者置けなければ終局', () => {
    // 黒が (0,0) に打つと盤上は黒だけになり、どちらも置けない
    const state = makeState(`
      .○●.....
      ........
      ........
      ........
      ........
      ........
      ........
      ........
    `)
    const next = play(state, 0, 0)
    expect(next.status).toBe('finished')
  })
})

describe('undo', () => {
  it('UT-G-11: 1手戻すと打つ前の状態になる', () => {
    const afterOne = play(createGame(), 2, 3)
    expect(undo(afterOne)).toEqual(createGame())
  })

  it('UT-G-12: 2手打って2回戻すと初期状態になる', () => {
    const s1 = play(createGame(), 2, 3)
    const [row, col] = getValidMoves(s1.board, WHITE)[0]
    const s2 = play(s1, row, col)
    expect(s2.history).toHaveLength(2)

    const back1 = undo(s2)
    expect(back1).toEqual(s1)
    expect(undo(back1)).toEqual(createGame())
  })

  it('UT-G-13: 履歴がなければ同じ state を返す', () => {
    const state = createGame()
    expect(undo(state)).toBe(state)
  })
})

describe('getWinner', () => {
  it('UT-G-14: 黒が多ければ BLACK', () => {
    const state = makeState(`
      ●●●○....
      ........
      ........
      ........
      ........
      ........
      ........
      ........
    `)
    expect(getWinner(state)).toBe(BLACK)
  })

  it('UT-G-15: 白が多ければ WHITE', () => {
    const state = makeState(`
      ●○○○....
      ........
      ........
      ........
      ........
      ........
      ........
      ........
    `)
    expect(getWinner(state)).toBe(WHITE)
  })

  it('UT-G-16: 同数なら EMPTY（引き分け）', () => {
    expect(getWinner(makeState(INITIAL))).toBe(EMPTY)
  })
})

// ---------- 改善2: 最後の手の強調（詳細設計書 14章の UT-G-17〜20） ----------

describe('lastMove（F-14）', () => {
  it('UT-G-17: 初期状態では lastMove は null', () => {
    expect(createGame().lastMove).toBeNull()
  })

  it('UT-G-18: 通常の手を打つと lastMove が打ったマスになる', () => {
    expect(play(createGame(), 2, 3).lastMove).toEqual([2, 3])
  })

  it('UT-G-19: 相手がパスになる手でも lastMove が打ったマスになる', () => {
    // UT-G-07 と同じ局面
    const state = makeState(`
      .○●.....
      ........
      ........
      ........
      ........
      ........
      ........
      ......○●
    `)
    const next = play(state, 0, 0)
    expect(next.passed).toBe(WHITE)
    expect(next.lastMove).toEqual([0, 0])
  })

  it('UT-G-20: 2手打って1回戻すと lastMove が1手目のマスに戻る', () => {
    const s1 = play(createGame(), 2, 3)
    const [row, col] = getValidMoves(s1.board, WHITE)[0]
    const s2 = play(s1, row, col)
    expect(s2.lastMove).toEqual([row, col])
    expect(undo(s2).lastMove).toEqual([2, 3])
  })
})
