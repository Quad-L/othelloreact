// App の結合テスト（詳細設計書 10.4 の IT-01〜02、16.5 の IT-03〜07、19.2 の IT-08〜13、23.2 の IT-14〜25、
// 27.3 の IT-26〜29）
// 本物の game/ の関数と部品を組み合わせて、起動したときの画面と、クリックしたあとの画面を確かめる。

import { StrictMode } from 'react'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, within, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CPU_DELAY } from './match/match.js'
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

// ---------- 裏返りの動き（詳細設計書 27.3） ----------

/** 動きの class が付いている石の、マスのラベルを返す */
function getFlippingLabels() {
  return [...document.querySelectorAll('.stone--flip')].map((stone) =>
    stone.closest('button').getAttribute('aria-label'),
  )
}

/** 位置（例: '4行4列'）のマスにある石の要素を返す */
function getStoneAt(position) {
  const cell = screen.getByRole('button', { name: new RegExp(`^${position} `) })
  return cell.querySelector('.stone')
}

describe('App（裏返りの動き）', () => {
  it('IT-26: 打つと、裏返った石だけに動きの class が付く（置いた石には付かない）', async () => {
    const user = userEvent.setup()
    render(<App />)

    await playMoves(user, [[2, 3]])

    expect(getFlippingLabels()).toEqual(['4行4列 黒'])
  })

  it('IT-27: 「待った」のあとは、動きの class が付いた石がない', async () => {
    const user = userEvent.setup()
    render(<App />)

    await playMoves(user, [[2, 3]])
    await user.click(screen.getByRole('button', { name: '待った' }))

    expect(getFlippingLabels()).toEqual([])
  })

  it('IT-28: 同じ石が 2 手続けて裏返ると、石の要素が作り直される', async () => {
    const user = userEvent.setup()
    render(<App />)

    await playMoves(user, [[2, 3]])
    const before = getStoneAt('4行4列')
    await playMoves(user, [[2, 2]])
    const after = getStoneAt('4行4列')

    expect(after).not.toBe(before)
    expect(after).toHaveClass('stone--white', 'stone--flip')
  })
})

// ---------- CPU 対戦（詳細設計書 23.2） ----------

const CPU_LABEL = 'CPUと対戦（あなたが黒）'
const PVP_LABEL = '2人で対戦'

/** 対戦モードの選択欄 */
function getModeSelect() {
  return screen.getByRole('combobox', { name: '対戦モード' })
}

/**
 * 偽のタイマーを ms ミリ秒進める。
 * 進めた間に CPU が打った結果を画面に反映させるため、act で包む（詳細設計書 20 章）
 */
function advance(ms) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

/** CPU 対戦で人間がパスする手順（人間の 7 手）。詳細設計書 23.2 */
const CPU_PASS_MOVES = [[2, 3], [5, 1], [3, 2], [5, 4], [2, 1], [1, 5], [4, 1]]

describe('App（CPU 対戦）', () => {
  let user

  beforeEach(() => {
    // setTimeout を偽物に置き換え、時間を一瞬で進められるようにする
    vi.useFakeTimers()
    // React Testing Library は、操作のあと setTimeout(0) で一瞬待つ。偽のタイマーのときに
    // 自分で時間を進める処理は、jest というグローバルがあるときしか動かないので、
    // この describe の間だけ、同じ名前で Vitest の機能を置く（詳細設計書 20 章）
    vi.stubGlobal('jest', { advanceTimersByTime: (ms) => vi.advanceTimersByTime(ms) })
    // user-event も中で時間を待つので、偽のタイマーの進め方を教える
    user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  /** 対戦モードを選ぶ */
  async function selectMode(label) {
    await user.selectOptions(getModeSelect(), label)
  }

  it('IT-14: 起動時の対戦モードは「2人で対戦」', () => {
    render(<App />)
    expect(getModeSelect()).toHaveValue('pvp')
  })

  it('IT-15: CPU 対戦で黒が打つと、CPU が考え中になり盤を押せない', async () => {
    render(<App />)
    await selectMode(CPU_LABEL)

    await playMoves(user, [[2, 3]])

    expect(screen.getByRole('status')).toHaveTextContent('CPU（白）が考えています…')
    expect(getEnabledLabels()).toEqual([])
    expect(screen.getByRole('button', { name: '待った' })).toBeEnabled()
  })

  it('IT-16: 599 ミリ秒では、CPU はまだ打たない', async () => {
    render(<App />)
    await selectMode(CPU_LABEL)
    await playMoves(user, [[2, 3]])

    advance(CPU_DELAY - 1)

    expect(screen.getByRole('status')).toHaveTextContent('CPU（白）が考えています…')
    const [black, white] = getScoreItems()
    expect(black).toHaveTextContent('黒 4')
    expect(white).toHaveTextContent('白 1')
  })

  it('IT-17: 600 ミリ秒たつと CPU が打ち、黒の番に戻る', async () => {
    render(<App />)
    await selectMode(CPU_LABEL)
    await playMoves(user, [[2, 3]])

    advance(CPU_DELAY)

    expect(screen.getByRole('button', { name: '5行3列 白 最後の手' })).toBeInTheDocument()
    const [black, white] = getScoreItems()
    const total = Number(black.textContent.match(/\d+/)[0]) + Number(white.textContent.match(/\d+/)[0])
    expect(total).toBe(6)
    expect(screen.getByRole('status')).toHaveTextContent('黒の番です')
    expect(getEnabledLabels().length).toBeGreaterThan(0)
    expect(getModeSelect()).toHaveValue('cpu')
  })

  it('IT-18: CPU が打ったあと「待った」を押すと、2 手戻って初期状態になる', async () => {
    render(<App />)
    await selectMode(CPU_LABEL)
    await playMoves(user, [[2, 3]])
    advance(CPU_DELAY)

    await user.click(screen.getByRole('button', { name: '待った' }))

    expectInitialView()
  })

  it('IT-19: 考え中に「最初から」を押すと、CPU は打たない', async () => {
    render(<App />)
    await selectMode(CPU_LABEL)
    await playMoves(user, [[2, 3]])

    await user.click(screen.getByRole('button', { name: '最初から' }))
    advance(CPU_DELAY * 2)

    expectInitialView()
  })

  it('IT-20: 考え中に「待った」を押すと、1 手戻り、CPU は打たない', async () => {
    render(<App />)
    await selectMode(CPU_LABEL)
    await playMoves(user, [[2, 3]])

    await user.click(screen.getByRole('button', { name: '待った' }))
    advance(CPU_DELAY * 2)

    expectInitialView()
  })

  it('IT-21: 考え中に「2人で対戦」に変えると、最初からになり、CPU は打たない', async () => {
    render(<App />)
    await selectMode(CPU_LABEL)
    await playMoves(user, [[2, 3]])

    await selectMode(PVP_LABEL)
    advance(CPU_DELAY * 2)

    expectInitialView()
    expect(getModeSelect()).toHaveValue('pvp')
  })

  it('IT-22: 2人対戦で 1 手打ってから CPU 対戦に変えると、最初からになる', async () => {
    render(<App />)
    await playMoves(user, [[2, 3]])

    await selectMode(CPU_LABEL)

    expectInitialView()
    expect(getModeSelect()).toHaveValue('cpu')
  })

  it('IT-23: 人間がパスすると、考え中でもパスを知らせる', async () => {
    render(<App />)
    await selectMode(CPU_LABEL)
    // 人間の手を打つたびに 600 ミリ秒進めて、CPU の応手を待つ
    for (const move of CPU_PASS_MOVES) {
      await playMoves(user, [move])
      advance(CPU_DELAY)
    }

    const message = screen.getByRole('status')
    expect(message).toHaveTextContent('黒は置ける場所がないのでパスです。CPU（白）が考えています…')
    expect(message).toHaveClass('message--pass')
    expect(getEnabledLabels()).toEqual([])
    const [black, white] = getScoreItems()
    expect(black).toHaveTextContent('黒 5')
    expect(white).toHaveTextContent('白 13')
  })

  it('IT-24: 人間がパスしたあと、CPU が続けて打ち、黒の番に戻る', async () => {
    render(<App />)
    await selectMode(CPU_LABEL)
    for (const move of CPU_PASS_MOVES) {
      await playMoves(user, [move])
      advance(CPU_DELAY)
    }

    advance(CPU_DELAY)

    expect(screen.getByRole('status')).toHaveTextContent('黒の番です')
    const [black, white] = getScoreItems()
    expect(black).toHaveTextContent('黒 4')
    expect(white).toHaveTextContent('白 15')
    expect(screen.getByRole('button', { name: '3行1列 白 最後の手' })).toBeInTheDocument()
  })

  it('IT-25: main.jsx と同じく StrictMode で包んでも、CPU 対戦が普通に動く', async () => {
    // StrictMode が useEffect を 2 回動かすのは、最初に画面に出たときだけ（詳細設計書 22.4）。
    // 後片付けを忘れた間違いは、このテストではなく IT-19〜21 が見つける
    render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
    await selectMode(CPU_LABEL)
    await playMoves(user, [[2, 3]])

    expect(vi.getTimerCount()).toBe(1)

    advance(CPU_DELAY)

    expect(screen.getByRole('button', { name: '5行3列 白 最後の手' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('黒の番です')
  })

  it('IT-29: CPU が打つと、CPU が裏返した石だけに動きの class が付く', async () => {
    render(<App />)
    await selectMode(CPU_LABEL)
    await playMoves(user, [[2, 3]])

    advance(CPU_DELAY)

    // 人間の手で裏返った 4行4列 からは外れ、CPU の手で裏返った 5行4列 だけになる
    expect(getFlippingLabels()).toEqual(['5行4列 白'])
  })
})
