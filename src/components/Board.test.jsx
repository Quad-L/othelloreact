// Board の単体テスト（詳細設計書 10.3 の UT-BOARD-01〜04）

import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { createInitialBoard } from '../game/board.js'
import Board from './Board.jsx'

/** 「盤面」という名前のまとまりの中のボタン（マス）をすべて返す */
function getCells() {
  const board = screen.getByRole('group', { name: '盤面' })
  return within(board).getAllByRole('button')
}

describe('Board', () => {
  it('UT-BOARD-01: 「盤面」の中にマスが 64 個ある', () => {
    render(<Board board={createInitialBoard()} validMoves={[]} />)
    expect(getCells()).toHaveLength(64)
  })

  it('UT-BOARD-02: 1 行目の左から右、2 行目の左から右…の順に並ぶ', () => {
    render(<Board board={createInitialBoard()} validMoves={[]} />)
    const cells = getCells()
    expect(cells[0]).toHaveAccessibleName('1行1列')
    expect(cells[7]).toHaveAccessibleName('1行8列')
    expect(cells[8]).toHaveAccessibleName('2行1列')
    expect(cells[63]).toHaveAccessibleName('8行8列')
  })

  it('UT-BOARD-03: 初期の盤では黒 2 個、白 2 個', () => {
    render(<Board board={createInitialBoard()} validMoves={[]} />)
    expect(screen.getAllByRole('button', { name: /黒$/ })).toHaveLength(2)
    expect(screen.getAllByRole('button', { name: /白$/ })).toHaveLength(2)
  })

  it('UT-BOARD-04: 渡された validMoves のマスだけ押せる（自分では計算しない）', () => {
    // ルールでは置けない位置をわざと渡す
    render(<Board board={createInitialBoard()} validMoves={[[0, 0], [7, 7]]} />)
    const enabled = getCells().filter((cell) => !cell.disabled)
    expect(enabled.map((cell) => cell.getAttribute('aria-label'))).toEqual([
      '1行1列 置けます',
      '8行8列 置けます',
    ])
  })
})
