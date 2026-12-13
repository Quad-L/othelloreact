// App の結合テスト（詳細設計書 10.4 の IT-01〜02、16.5 の IT-03〜07、19.2 の IT-08〜13）
// 本物の game/ の関数と部品を組み合わせて、起動したときの画面と、クリックしたあとの画面を確かめる。

import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'

/** 「盤面」という名前のまとまりの中のボタン（マス）をすべて返す */
function getCells() {
  const board = screen.getByRole('group', { name: '盤面' })
  return within(board).getAllByRole('button')
}

describe('App（起動したとき）', () => {
  it('IT-01: 見出し、64 マス、黒 2 個・白 2 個', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'オセロ' })).toBeInTheDocument()
    expect(getCells()).toHaveLength(64)
    expect(screen.getAllByRole('button', { name: /黒$/ })).toHaveLength(2)
    expect(screen.getAllByRole('button', { name: /白$/ })).toHaveLength(2)
  })

  it('IT-02: 黒が置ける 4 マスだけに「置けます」が付き、そこだけ押せる', () => {
    render(<App />)
    const enabled = getCells().filter((cell) => !cell.disabled)
    expect(enabled.map((cell) => cell.getAttribute('aria-label'))).toEqual([
      '3行4列 置けます',
      '4行3列 置けます',
      '5行6列 置けます',
      '6行5列 置けます',
    ])
  })
})

/** 「石の数」のリストの項目を返す（1 つ目が黒、2 つ目が白） */
function getScoreItems() {
  const list = screen.getByRole('list', { name: '石の数' })
  return within(list).getAllByRole('listitem')
}

/**
 * [row, col] の手を順にクリックする。
 * 各手で「置けます」のボタンを探すので、ルールに合わない手があれば、そこで見つからずに失敗する。
 */
async function playMoves(user, moves) {
  for (const [row, col] of moves) {
    await user.click(screen.getByRole('button', { name: `${row + 1}行${col + 1}列 置けます` }))
  }
}

// 初期状態から最短でパスになる手順（12 手）と、終局になる手順（9 手）。詳細設計書 16.5
const PASS_MOVES = [
  [2, 3], [2, 2], [2, 1], [1, 1], [0, 1], [0, 0],
  [4, 5], [1, 3], [0, 3], [0, 2], [3, 1], [0, 4],
]
const FINISH_MOVES = [[2, 3], [2, 2], [2, 1], [1, 3], [0, 4], [5, 3], [6, 3], [2, 4], [3, 5]]

describe('App（2人で遊ぶ）', () => {
  it('IT-03: 起動すると、黒 2・白 2 で黒の側が強調され、黒の番', () => {
    render(<App />)
    const [black, white] = getScoreItems()
    expect(black).toHaveTextContent('黒 2')
    expect(black).toHaveClass('is-turn')
    expect(white).toHaveTextContent('白 2')
    expect(white).not.toHaveClass('is-turn')
    expect(screen.getByRole('status')).toHaveTextContent('黒の番です')
  })

  it('IT-04: 3行4列に打つと、石が裏返り、白の番になる', async () => {
    const user = userEvent.setup()
    render(<App />)

    await playMoves(user, [[2, 3]])

    const [black, white] = getScoreItems()
    expect(black).toHaveTextContent('黒 4')
    expect(black).not.toHaveClass('is-turn')
    expect(white).toHaveTextContent('白 1')
    expect(white).toHaveClass('is-turn')
    expect(screen.getByRole('status')).toHaveTextContent('白の番です')
    expect(screen.getByRole('button', { name: '3行4列 黒 最後の手' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '4行4列 黒' })).toBeInTheDocument()
  })

  it('IT-05: 3行4列に打つと、白の置ける 3 マスだけ押せる', async () => {
    const user = userEvent.setup()
    render(<App />)

    await playMoves(user, [[2, 3]])

    const enabled = getCells().filter((cell) => !cell.disabled)
    expect(enabled.map((cell) => cell.getAttribute('aria-label'))).toEqual([
      '3行3列 置けます',
      '3行5列 置けます',
      '5行3列 置けます',
    ])
  })

  it('IT-06: 黒が置けなくなると、パスを知らせて白が続けて打つ', async () => {
    const user = userEvent.setup()
    render(<App />)

    await playMoves(user, PASS_MOVES)

    const message = screen.getByRole('status')
    expect(message).toHaveTextContent('黒は置ける場所がないのでパスです。白の番です')
    expect(message).toHaveClass('message--pass')
    const [black, white] = getScoreItems()
    expect(black).toHaveTextContent('黒 10')
    expect(white).toHaveTextContent('白 6')
  })

  it('IT-07: 両者とも置けなくなると、勝敗を出して終わる', async () => {
    const user = userEvent.setup()
    render(<App />)

    await playMoves(user, FINISH_MOVES)

    const message = screen.getByRole('status')
    expect(message).toHaveTextContent('黒の勝ちです（黒 13 - 白 0）')
    expect(message).not.toHaveClass('message--pass')
    expect(getCells().filter((cell) => !cell.disabled)).toHaveLength(0)
    for (const item of getScoreItems()) {
      expect(item).not.toHaveClass('is-turn')
    }
  })
})

/** 押せるマスのラベルを、盤の並び順で返す */
function getEnabledLabels() {
  return getCells()
    .filter((cell) => !cell.disabled)
    .map((cell) => cell.getAttribute('aria-label'))
}

/** 初期状態の表示になっていることを確かめる（詳細設計書 19.2） */
function expectInitialView() {
  const [black, white] = getScoreItems()
  expect(black).toHaveTextContent('黒 2')
  expect(white).toHaveTextContent('白 2')
  expect(screen.getByRole('status')).toHaveTextContent('黒の番です')
  expect(getEnabledLabels()).toEqual([
    '3行4列 置けます',
    '4行3列 置けます',
    '5行6列 置けます',
    '6行5列 置けます',
  ])
  expect(screen.queryByRole('button', { name: /最後の手$/ })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: '待った' })).toBeDisabled()
}

describe('App（待った・最初から）', () => {
  it('IT-08: 起動直後は「待った」を押せず、「最初から」は押せる', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: '待った' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '最初から' })).toBeEnabled()
  })

  it('IT-09: 1 手打って「待った」を押すと、初期状態に戻る', async () => {
    const user = userEvent.setup()
    render(<App />)

    await playMoves(user, [[2, 3]])
    await user.click(screen.getByRole('button', { name: '待った' }))

    expectInitialView()
  })

  it('IT-10: 2人対戦の「待った」は 1 手だけ戻す', async () => {
    const user = userEvent.setup()
    render(<App />)

    await playMoves(user, [[2, 3], [2, 2]])
    await user.click(screen.getByRole('button', { name: '待った' }))

    const [black, white] = getScoreItems()
    expect(black).toHaveTextContent('黒 4')
    expect(white).toHaveTextContent('白 1')
    expect(screen.getByRole('status')).toHaveTextContent('白の番です')
    expect(screen.getByRole('button', { name: '3行4列 黒 最後の手' })).toBeInTheDocument()
  })

  it('IT-11: 1 手打って「最初から」を押すと、初期状態に戻る', async () => {
    const user = userEvent.setup()
    render(<App />)

    await playMoves(user, [[2, 3]])
    await user.click(screen.getByRole('button', { name: '最初から' }))

    expectInitialView()
  })

  it('IT-12: 終局したあと「最初から」を押すと、初期状態に戻る', async () => {
    const user = userEvent.setup()
    render(<App />)

    await playMoves(user, FINISH_MOVES)
    await user.click(screen.getByRole('button', { name: '最初から' }))

    expectInitialView()
  })

  it('IT-13: 終局したあと「待った」を押すと、対局中に戻って続きを打てる', async () => {
    const user = userEvent.setup()
    render(<App />)

    await playMoves(user, FINISH_MOVES)
    await user.click(screen.getByRole('button', { name: '待った' }))

    const [black, white] = getScoreItems()
    expect(black).toHaveTextContent('黒 9')
    expect(white).toHaveTextContent('白 3')
    expect(screen.getByRole('status')).toHaveTextContent('黒の番です')
    expect(screen.getByRole('button', { name: '3行5列 白 最後の手' })).toBeInTheDocument()
    expect(getEnabledLabels().length).toBeGreaterThan(0)
  })
})
