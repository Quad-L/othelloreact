// Cell の単体テスト（詳細設計書 10.2 の UT-CELL-01〜04、16.3 の UT-CELL-05〜07）

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EMPTY, BLACK, WHITE } from '../game/constants.js'
import Cell from './Cell.jsx'

describe('Cell（表示）', () => {
  it('UT-CELL-01: 空で置けないマスは、位置だけのラベルで押せない', () => {
    const { container } = render(<Cell row={0} col={0} color={EMPTY} valid={false} last={false} />)
    const cell = screen.getByRole('button', { name: '1行1列' })
    expect(cell).toBeDisabled()
    expect(cell).not.toHaveClass('cell--valid')
    expect(container.querySelector('.stone')).not.toBeInTheDocument()
  })

  it('UT-CELL-02: 空で置けるマスは「置けます」のラベルで押せる', () => {
    render(<Cell row={2} col={3} color={EMPTY} valid={true} last={false} />)
    const cell = screen.getByRole('button', { name: '3行4列 置けます' })
    expect(cell).toBeEnabled()
    expect(cell).toHaveClass('cell', 'cell--valid')
  })

  it('UT-CELL-03: 白い石があるマスは、色のラベルで押せない', () => {
    render(<Cell row={3} col={3} color={WHITE} valid={false} last={false} />)
    const cell = screen.getByRole('button', { name: '4行4列 白' })
    expect(cell).toBeDisabled()
    expect(cell.querySelector('.stone--white')).toBeInTheDocument()
  })

  it('UT-CELL-04: 右下の端の黒い石は「8行8列 黒」', () => {
    render(<Cell row={7} col={7} color={BLACK} valid={false} last={false} />)
    const cell = screen.getByRole('button', { name: '8行8列 黒' })
    expect(cell.querySelector('.stone--black')).toBeInTheDocument()
  })

  it('UT-CELL-05: 最後の手のマスは、ラベルに「最後の手」が付き、強調する', () => {
    render(<Cell row={3} col={3} color={WHITE} valid={false} last={true} />)
    const cell = screen.getByRole('button', { name: '4行4列 白 最後の手' })
    expect(cell).toHaveClass('cell--last')
  })
})

describe('Cell（押す）', () => {
  it('UT-CELL-06: 置けるマスを押すと、onPlay が位置付きで 1 回呼ばれる', async () => {
    const user = userEvent.setup()
    const onPlay = vi.fn()
    render(<Cell row={2} col={3} color={EMPTY} valid={true} last={false} onPlay={onPlay} />)

    await user.click(screen.getByRole('button', { name: '3行4列 置けます' }))

    expect(onPlay).toHaveBeenCalledTimes(1)
    expect(onPlay).toHaveBeenCalledWith(2, 3)
  })

  it('UT-CELL-07: 置けないマスを押しても、onPlay は呼ばれない', async () => {
    const user = userEvent.setup()
    const onPlay = vi.fn()
    render(<Cell row={0} col={0} color={EMPTY} valid={false} last={false} onPlay={onPlay} />)

    await user.click(screen.getByRole('button', { name: '1行1列' }))

    expect(onPlay).not.toHaveBeenCalled()
  })
})
