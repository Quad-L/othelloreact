// Board の単体テスト（詳細設計書 10.3 の UT-BOARD-01〜04、16.4 の UT-BOARD-05〜06、27.2 の UT-BOARD-07）

import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInitialBoard } from '../game/board.js'
import Board from './Board.jsx'

/** 「盤面」という名前のまとまりの中のボタン（マス）をすべて返す */
function getCells() {
  const board = screen.getByRole('group', { name: '盤面' })
  return within(board).getAllByRole('button')
}

describe('Board', () => {
  it('UT-BOARD-01: 「盤面」の中にマスが 64 個ある', () => {
    render(<Board board={createInitialBoard()} validMoves={[]} lastMove={null} flipped={[]} moveNumber={0} />)
    expect(getCells()).toHaveLength(64)
  })

  it('UT-BOARD-02: 1 行目の左から右、2 行目の左から右…の順に並ぶ', () => {
    render(<Board board={createInitialBoard()} validMoves={[]} lastMove={null} flipped={[]} moveNumber={0} />)
    const cells = getCells()
    expect(cells[0]).toHaveAccessibleName('1行1列')
    expect(cells[7]).toHaveAccessibleName('1行8列')
    expect(cells[8]).toHaveAccessibleName('2行1列')
    expect(cells[63]).toHaveAccessibleName('8行8列')
  })

  it('UT-BOARD-03: 初期の盤では黒 2 個、白 2 個', () => {
    render(<Board board={createInitialBoard()} validMoves={[]} lastMove={null} flipped={[]} moveNumber={0} />)
    expect(screen.getAllByRole('button', { name: /黒$/ })).toHaveLength(2)
    expect(screen.getAllByRole('button', { name: /白$/ })).toHaveLength(2)
  })

  it('UT-BOARD-04: 渡された validMoves のマスだけ押せる（自分では計算しない）', () => {
    // ルールでは置けない位置をわざと渡す
    render(<Board board={createInitialBoard()} validMoves={[[0, 0], [7, 7]]} lastMove={null} flipped={[]} moveNumber={0} />)
    const enabled = getCells().filter((cell) => !cell.disabled)
    expect(enabled.map((cell) => cell.getAttribute('aria-label'))).toEqual([
      '1行1列 置けます',
      '8行8列 置けます',
    ])
  })

  it('UT-BOARD-05: 最後の手のマスだけを強調する', () => {
    const { container } = render(
      <Board board={createInitialBoard()} validMoves={[]} lastMove={[3, 3]} flipped={[]} moveNumber={0} />,
    )
    const last = container.querySelectorAll('.cell--last')
    expect(last).toHaveLength(1)
    expect(last[0]).toHaveAccessibleName('4行4列 白 最後の手')
  })

  it('UT-BOARD-06: マスを押すと、そのマスの行と列で onPlay が呼ばれる', async () => {
    const user = userEvent.setup()
    const onPlay = vi.fn()
    // 行と列が違う値のマスを使う（取り違えても気づけるように）
    render(
      <Board board={createInitialBoard()} validMoves={[[5, 6]]} lastMove={null} flipped={[]} moveNumber={0} onPlay={onPlay} />,
    )

    await user.click(screen.getByRole('button', { name: '6行7列 置けます' }))

    expect(onPlay).toHaveBeenCalledWith(5, 6)
  })

  it('UT-BOARD-07: 裏返った石にだけ、動きの class が付く', () => {
    const { container } = render(
      <Board
        board={createInitialBoard()}
        validMoves={[]}
        lastMove={null}
        flipped={[[3, 3]]}
        moveNumber={1}
      />,
    )
    const flipping = container.querySelectorAll('.stone--flip')
    expect(flipping).toHaveLength(1)
    expect(flipping[0].closest('button')).toHaveAccessibleName('4行4列 白')
  })
})
