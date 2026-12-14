// match/match.js の単体テスト（詳細設計書 4.1 の UT-M-01〜11、27.1 の UT-M-12〜14）

import { describe, it, expect } from 'vitest'
import { BLACK, WHITE } from '../game/constants.js'
import { createGame, play } from '../game/game.js'
import {
  HUMAN,
  CPU,
  CPU_DELAY,
  isCpuTurn,
  undoForMode,
  playMove,
  withoutFlips,
} from './match.js'

/** 初期状態の game に、テストで変えたい所だけを上書きする */
function makeGame(extra = {}) {
  return { ...createGame(), ...extra }
}

/** 初期状態から、手を順に打った game を返す */
function playMoves(moves) {
  return moves.reduce((game, [row, col]) => play(game, row, col), createGame())
}

// 黒が (2,3)、白が (2,2) に打つ。どちらも初期局面から打てる手
const BLACK_MOVE = [2, 3]
const WHITE_MOVE = [2, 2]

describe('定数', () => {
  it('UT-M-01: 人間は黒、CPU は白、待ち時間は 600 ミリ秒', () => {
    expect(HUMAN).toBe(BLACK)
    expect(CPU).toBe(WHITE)
    expect(CPU_DELAY).toBe(600)
  })
})

describe('isCpuTurn', () => {
  it('UT-M-02: CPU 対戦・対局中・白番なら true', () => {
    expect(isCpuTurn(makeGame({ currentPlayer: WHITE }), 'cpu')).toBe(true)
  })

  it('UT-M-03: 2人対戦なら白番でも false', () => {
    expect(isCpuTurn(makeGame({ currentPlayer: WHITE }), 'pvp')).toBe(false)
  })

  it('UT-M-04: CPU 対戦でも黒番なら false', () => {
    expect(isCpuTurn(makeGame({ currentPlayer: BLACK }), 'cpu')).toBe(false)
  })

  it('UT-M-05: 終局したら、手番が白でも false', () => {
    expect(isCpuTurn(makeGame({ currentPlayer: WHITE, status: 'finished' }), 'cpu')).toBe(false)
  })
})

describe('undoForMode', () => {
  it('UT-M-06: 2人対戦では 1 手だけ戻る', () => {
    const afterOne = playMoves([BLACK_MOVE])
    const afterTwo = playMoves([BLACK_MOVE, WHITE_MOVE])
    expect(undoForMode(afterTwo, 'pvp')).toEqual(afterOne)
  })

  it('UT-M-07: CPU 対戦で黒・白と打ったあとは、2 手戻って初期状態になる', () => {
    const afterTwo = playMoves([BLACK_MOVE, WHITE_MOVE])
    expect(undoForMode(afterTwo, 'cpu')).toEqual(createGame())
  })

  it('UT-M-08: CPU 対戦で黒が打った直後（考え中）は、1 手戻って初期状態になる', () => {
    const afterOne = playMoves([BLACK_MOVE])
    expect(undoForMode(afterOne, 'cpu')).toEqual(createGame())
  })

  it('UT-M-09: 人間のパスをはさんで CPU が 2 手続けたあとは、3 手戻って人間の番になる', () => {
    // undo は history の最後を取り出すだけなので、記録は手番が分かれば足りる
    const humanTurn = { currentPlayer: BLACK, tag: '人間が打つ前' }
    const cpuFirst = { currentPlayer: WHITE, tag: 'CPU の 1 手目の前' }
    const cpuSecond = { currentPlayer: WHITE, tag: 'CPU の 2 手目の前（人間はパス）' }
    const game = makeGame({ currentPlayer: BLACK, history: [humanTurn, cpuFirst, cpuSecond] })

    const result = undoForMode(game, 'cpu')

    expect(result.tag).toBe('人間が打つ前')
    expect(result.currentPlayer).toBe(HUMAN)
    expect(result.history).toEqual([])
  })

  it('UT-M-10: 履歴がなければ、受け取った game をそのまま返す（両方のモード）', () => {
    const game = createGame()
    expect(undoForMode(game, 'pvp')).toBe(game)
    expect(undoForMode(game, 'cpu')).toBe(game)
  })

  it('UT-M-11: 受け取った game を書き換えない', () => {
    const game = playMoves([BLACK_MOVE, WHITE_MOVE])
    const before = structuredClone(game)
    undoForMode(game, 'cpu')
    expect(game).toEqual(before)
  })
})

describe('playMove / withoutFlips', () => {
  it('UT-M-12: 打った後の game と、裏返った石を返す', () => {
    const game = createGame()
    const result = playMove(game, 2, 3)
    expect(result.game).toEqual(play(game, 2, 3))
    expect(result.flipped).toEqual([[3, 3]])
  })

  it('UT-M-13: 置けないマスなら、game はそのまま、裏返った石はない', () => {
    const game = createGame()
    const result = playMove(game, 0, 0)
    expect(result.game).toBe(game)
    expect(result.flipped).toEqual([])
  })

  it('UT-M-14: withoutFlips は、受け取った game と空の裏返りを返す', () => {
    const game = playMoves([BLACK_MOVE])
    const result = withoutFlips(game)
    expect(result.game).toBe(game)
    expect(result.flipped).toEqual([])
  })
})
