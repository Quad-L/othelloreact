// Cell の単体テスト（詳細設計書 10.2 の UT-CELL-01〜04、16.3 の UT-CELL-05〜07、27.2 の UT-CELL-08〜10）

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EMPTY, BLACK, WHITE } from '../game/constants.js'
import Cell from './Cell.jsx'

describe('Cell（表示）', () => {
  it('UT-CELL-01: 空で置けないマスは、位置だけのラベルで押せない', () => {
    const { container } = render(<Cell row={0} col={0} color={EMPTY} valid={false} last={false} flip={false} moveNumber={0} />)
    const cell = screen.getByRole('button', { name: '1行1列' })
    expect(cell).toBeDisabled()
    expect(cell).not.toHaveClass('cell--valid')
    expect(container.querySelector('.stone')).not.toBeInTheDocument()
  })

  it('UT-CELL-02: 空で置けるマスは「置けます」のラベルで押せる', () => {
    render(<Cell row={2} col={3} color={EMPTY} valid={true} last={false} flip={false} moveNumber={0} />)
    const cell = screen.getByRole('button', { name: '3行4列 置けます' })
    expect(cell).toBeEnabled()
    expect(cell).toHaveClass('cell', 'cell--valid')
  })

  it('UT-CELL-03: 白い石があるマスは、色のラベルで押せない', () => {
    render(<Cell row={3} col={3} color={WHITE} valid={false} last={false} flip={false} moveNumber={0} />)
    const cell = screen.getByRole('button', { name: '4行4列 白' })
    expect(cell).toBeDisabled()
    expect(cell.querySelector('.stone--white')).toBeInTheDocument()
  })

  it('UT-CELL-04: 右下の端の黒い石は「8行8列 黒」', () => {
    render(<Cell row={7} col={7} color={BLACK} valid={false} last={false} flip={false} moveNumber={0} />)
    const cell = screen.getByRole('button', { name: '8行8列 黒' })
    expect(cell.querySelector('.stone--black')).toBeInTheDocument()
  })

  it('UT-CELL-05: 最後の手のマスは、ラベルに「最後の手」が付き、強調する', () => {
    render(<Cell row={3} col={3} color={WHITE} valid={false} last={true} flip={false} moveNumber={0} />)
    const cell = screen.getByRole('button', { name: '4行4列 白 最後の手' })
    expect(cell).toHaveClass('cell--last')
  })
})

describe('Cell（押す）', () => {
  it('UT-CELL-06: 置けるマスを押すと、onPlay が位置付きで 1 回呼ばれる', async () => {
    const user = userEvent.setup()
    const onPlay = vi.fn()
    render(<Cell row={2} col={3} color={EMPTY} valid={true} last={false} flip={false} moveNumber={0} onPlay={onPlay} />)

    await user.click(screen.getByRole('button', { name: '3行4列 置けます' }))

    expect(onPlay).toHaveBeenCalledTimes(1)
    expect(onPlay).toHaveBeenCalledWith(2, 3)
  })

  it('UT-CELL-07: 置けないマスを押しても、onPlay は呼ばれない', async () => {
    const user = userEvent.setup()
    const onPlay = vi.fn()
    render(<Cell row={0} col={0} color={EMPTY} valid={false} last={false} flip={false} moveNumber={0} onPlay={onPlay} />)

    await user.click(screen.getByRole('button', { name: '1行1列' }))

    expect(onPlay).not.toHaveBeenCalled()
  })
})

describe('Cell（裏返りの動き）', () => {
  /** 黒い石のマスを、裏返りと手の番号を変えて表示する */
  function blackCell(flip, moveNumber) {
    return <Cell row={3} col={3} color={BLACK} valid={false} last={false} flip={flip} moveNumber={moveNumber} />
  }

  it('UT-CELL-08: 裏返った石には動きの class が付く', () => {
    const { container } = render(blackCell(true, 1))
    expect(container.querySelector('.stone')).toHaveClass('stone--black', 'stone--flip')
  })

  it('UT-CELL-09: 続けて裏返ると、石の要素が作り直される（動きが始まり直す）', () => {
    const { container, rerender } = render(blackCell(true, 1))
    const before = container.querySelector('.stone')

    rerender(blackCell(true, 2))

    const after = container.querySelector('.stone')
    expect(after).not.toBe(before)
    expect(after).toHaveClass('stone--flip')
  })

  it('UT-CELL-10: 裏返っていない石は、手が進んでも作り直さない', () => {
    const { container, rerender } = render(blackCell(false, 1))
    const before = container.querySelector('.stone')

    rerender(blackCell(false, 2))

    expect(container.querySelector('.stone')).toBe(before)
  })
})
