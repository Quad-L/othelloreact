// match/message.js の単体テスト（詳細設計書 4.2 の UT-MSG-01〜10）
// UT-MSG-01〜06 は、素の JS 版の getMessage のテストと同じ観点（文言が同じであることの確認）。

import { describe, it, expect } from 'vitest'
import { BLACK, WHITE } from '../game/constants.js'
import { createGame } from '../game/game.js'
import { parseBoard } from '../test/parseBoard.js'
import { NAME, getMessage } from './message.js'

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

/** 盤面を文字で渡し、テストで変えたい所だけを上書きした game を作る */
function makeGame(boardText, extra = {}) {
  return { ...createGame(), board: parseBoard(boardText), ...extra }
}

describe('getMessage（2人対戦）', () => {
  it('UT-MSG-01: 初期状態は黒の番', () => {
    expect(getMessage(createGame(), 'pvp')).toBe('黒の番です')
  })

  it('UT-MSG-02: 白番', () => {
    expect(getMessage(makeGame(INITIAL, { currentPlayer: WHITE }), 'pvp')).toBe('白の番です')
  })

  it('UT-MSG-03: 白がパスして黒の番', () => {
    expect(getMessage(makeGame(INITIAL, { passed: WHITE }), 'pvp')).toBe(
      '白は置ける場所がないのでパスです。黒の番です',
    )
  })

  it('UT-MSG-04: 終局・黒の勝ち', () => {
    const game = makeGame(
      `
      ●●●○....
      ........
      ........
      ........
      ........
      ........
      ........
      ........
    `,
      { status: 'finished' },
    )
    expect(getMessage(game, 'pvp')).toBe('黒の勝ちです（黒 3 - 白 1）')
  })

  it('UT-MSG-05: 終局・引き分け', () => {
    expect(getMessage(makeGame(INITIAL, { status: 'finished' }), 'pvp')).toBe(
      '引き分けです（黒 2 - 白 2）',
    )
  })
})

describe('getMessage（CPU 対戦）', () => {
  it('UT-MSG-06: CPU が考え中でも、人間のパスを知らせる', () => {
    const game = makeGame(INITIAL, { currentPlayer: WHITE, passed: BLACK })
    expect(getMessage(game, 'cpu')).toBe(
      '黒は置ける場所がないのでパスです。CPU（白）が考えています…',
    )
  })

  it('UT-MSG-07: 白番は CPU が考え中', () => {
    expect(getMessage(makeGame(INITIAL, { currentPlayer: WHITE }), 'cpu')).toBe(
      'CPU（白）が考えています…',
    )
  })

  it('UT-MSG-08: 人間の番は「黒の番です」', () => {
    expect(getMessage(createGame(), 'cpu')).toBe('黒の番です')
  })

  it('UT-MSG-09: 終局したら、手番が白でも考え中にせず勝敗を出す（白の勝ち）', () => {
    const game = makeGame(
      `
      ●○○○....
      ........
      ........
      ........
      ........
      ........
      ........
      ........
    `,
      { currentPlayer: WHITE, status: 'finished' },
    )
    expect(getMessage(game, 'cpu')).toBe('白の勝ちです（黒 1 - 白 3）')
  })
})

describe('NAME', () => {
  it('UT-MSG-10: 色の名前を返し、書き換えられない', () => {
    expect(NAME[BLACK]).toBe('黒')
    expect(NAME[WHITE]).toBe('白')
    expect(Object.isFrozen(NAME)).toBe(true)
  })
})
