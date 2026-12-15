// システムテスト（docs/04_system_test.md の ST-01〜03）
// 関数や部品ごとではなく、「画面から最初から最後まで遊べるか」をアプリ全体で確かめる。
// 画面の 64 マスのラベルから盤を読み取り、写したルールの関数で計算し直して、画面と食い違わないかを調べる。

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, act, fireEvent } from '@testing-library/react'
import { SIZE, EMPTY, BLACK, WHITE } from './game/constants.js'
import { getValidMoves, countStones } from './game/board.js'
import { CPU_DELAY } from './match/match.js'
import App from './App.jsx'

const COLOR_OF = { 黒: BLACK, 白: WHITE }
const NAME_OF = { [BLACK]: '黒', [WHITE]: '白' }

/**
 * 盤の 64 マスのボタン。
 * 毎手 64 マスを読むので、重い getByRole ではなく querySelectorAll で探す（04_system_test.md 2.1）。
 * 「役割と名前で見えているか」は、部品と結合のテストで確かめてある
 */
function getCells() {
  return [...document.querySelectorAll('.board .cell')]
}

/**
 * 画面のラベル（例: 「4行4列 白 最後の手」）から盤を読み取る。
 * 画面に見えているものだけから、盤の 2 次元配列を作り直す。
 */
function readBoard() {
  const board = Array.from({ length: SIZE }, () => Array(SIZE).fill(EMPTY))
  for (const cell of getCells()) {
    const [, row, col, word] = cell.getAttribute('aria-label').match(/^(\d)行(\d)列 ?(\S*)/)
    board[row - 1][col - 1] = COLOR_OF[word] ?? EMPTY
  }
  return board
}

/** 押せるマスを [row, col] の並びで返す（盤の並び順） */
function readEnabledMoves() {
  return getCells()
    .map((cell, index) => ({ cell, row: Math.floor(index / SIZE), col: index % SIZE }))
    .filter(({ cell }) => !cell.disabled)
    .map(({ row, col }) => [row, col])
}

/** 石数の表示（[黒, 白]） */
function readScore() {
  return [...document.querySelectorAll('.score__item strong')].map((strong) => Number(strong.textContent))
}

/** メッセージの文 */
function readMessage() {
  return document.querySelector('.message').textContent
}

/** 終局しているか（メッセージで判断する） */
function isFinished() {
  return /勝ち|引き分け/.test(readMessage())
}

/** マスを押す（たくさん打つので、速い fireEvent を使う） */
function clickCell(row, col) {
  fireEvent.click(getCells()[row * SIZE + col])
}

/** 偽のタイマーを進め、結果を画面に反映させる */
function advance(ms) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

/**
 * 画面とルールが食い違っていないかを調べる（ST-03 の決まり 1〜4）。
 * 画面から読んだ盤で、写したルールの関数を使って計算し直す。
 */
function expectConsistentView() {
  const board = readBoard()
  const { black, white } = countStones(board)

  // 決まり 1: 石数の表示が、盤の石の数と同じ
  expect(readScore()).toEqual([black, white])

  if (isFinished()) return

  const message = readMessage()
  // 手番はメッセージの最後（「黒の番です」/「白の番です」）で分かる
  const turn = /黒の番です$/.test(message) ? BLACK : WHITE
  // 決まり 2: 対局中なら、押せるマスは、手番の色がルール上置けるマスとちょうど同じ
  expect(readEnabledMoves()).toEqual(getValidMoves(board, turn))
  // 決まり 3: 対局中なら、手番の色には置ける場所が必ずある
  expect(getValidMoves(board, turn).length).toBeGreaterThan(0)
  // 決まり 4: パスの文が出ているなら、パスした色は本当に置ける場所がない
  const pass = message.match(/^(黒|白)は置ける場所がないのでパスです/)
  if (pass) {
    expect(getValidMoves(board, COLOR_OF[pass[1]])).toHaveLength(0)
  }
}

/** 終局の画面が正しいか（ST-01〜03 で共通。決まり 5） */
function expectFinishedView() {
  const board = readBoard()
  const { black, white } = countStones(board)
  expect(readScore()).toEqual([black, white])

  const score = `（黒 ${black} - 白 ${white}）`
  if (black > white) expect(readMessage()).toBe(`黒の勝ちです${score}`)
  else if (white > black) expect(readMessage()).toBe(`白の勝ちです${score}`)
  else expect(readMessage()).toBe(`引き分けです${score}`)

  // どちらも置けない。押せるマスもない
  expect(getValidMoves(board, BLACK)).toHaveLength(0)
  expect(getValidMoves(board, WHITE)).toHaveLength(0)
  expect(readEnabledMoves()).toEqual([])
}

/** 種（seed）から同じ並びを作る乱数（mulberry32）。失敗したとき、同じ対局を再現できる */
function createRandom(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

describe('システムテスト（2人対戦）', () => {
  it('ST-01: 置けるマスの先頭を押し続けると、1 局を最後まで打てる', () => {
    render(<App />)
    let moves = 0
    while (!isFinished()) {
      expectConsistentView()
      const [row, col] = readEnabledMoves()[0]
      clickCell(row, col)
      moves++
      expect(moves).toBeLessThanOrEqual(60)
    }
    expectFinishedView()
  })

  /** ST-03 の局数と、最初の種。局数は、かかる時間を測って決めた（1 局 約 0.16 秒。04_system_test.md 2.1） */
  const GAMES = 50
  const FIRST_SEED = 1

  it(`ST-03: でたらめな手で ${GAMES} 局打ち、毎手、画面とルールが食い違わない`, () => {
    let gamesWithPass = 0
    for (let seed = FIRST_SEED; seed < FIRST_SEED + GAMES; seed++) {
      const random = createRandom(seed)
      const { unmount } = render(<App />)
      let moves = 0
      let sawPass = false
      while (!isFinished()) {
        expectConsistentView()
        if (/パスです/.test(readMessage())) sawPass = true
        const before = countStones(readBoard())
        const enabled = readEnabledMoves()
        const [row, col] = enabled[Math.floor(random() * enabled.length)]
        clickCell(row, col)
        moves++
        // 決まり 6: 1 手打つと、石の合計はちょうど 1 増える
        const after = countStones(readBoard())
        expect(after.black + after.white, `種 ${seed} の ${moves} 手目`).toBe(
          before.black + before.white + 1,
        )
        // 決まり 7: 1 局は 60 手以内
        expect(moves, `種 ${seed}`).toBeLessThanOrEqual(60)
      }
      expectFinishedView()
      if (sawPass) gamesWithPass++
      unmount()
    }
    // パスが起きる局が含まれていること（パスの決まりを確かめられたこと）
    expect(gamesWithPass).toBeGreaterThan(0)
    console.info(`ST-03: ${GAMES} 局中 ${gamesWithPass} 局でパスが起きた`)
  }, 30_000) // 50 局で約 8 秒かかるので、時間の上限を初期値の 5 秒から広げる
})

describe('システムテスト（CPU 対戦）', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('ST-02: 人間が置けるマスの先頭を押し、CPU が応じて、1 局を最後まで打てる', () => {
    render(<App />)
    fireEvent.change(screen.getByRole('combobox', { name: '対戦モード' }), {
      target: { value: 'cpu' },
    })
    let turns = 0
    while (!isFinished()) {
      if (/考えています/.test(readMessage())) {
        // CPU の番: 押せるマスはない。時間を進めて CPU に打たせる
        expect(readEnabledMoves()).toEqual([])
        advance(CPU_DELAY)
      } else {
        // 人間の番
        expectConsistentView()
        expect(readMessage()).toMatch(new RegExp(`${NAME_OF[BLACK]}の番です$`))
        const [row, col] = readEnabledMoves()[0]
        clickCell(row, col)
      }
      turns++
      expect(turns).toBeLessThanOrEqual(120)
    }
    expectFinishedView()
  })
})
