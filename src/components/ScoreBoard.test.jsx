// ScoreBoard の単体テスト（詳細設計書 16.1 の UT-SCORE-01〜04）

import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { BLACK, WHITE } from '../game/constants.js'
import ScoreBoard from './ScoreBoard.jsx'

/** 「石の数」のリストの項目を返す（1 つ目が黒、2 つ目が白） */
function getItems() {
  const list = screen.getByRole('list', { name: '石の数' })
  return within(list).getAllByRole('listitem')
}

describe('ScoreBoard', () => {
  it('UT-SCORE-01: 黒 2・白 2・黒番なら、黒の側だけ強調する', () => {
    render(<ScoreBoard black={2} white={2} turn={BLACK} />)
    const [black, white] = getItems()
    expect(getItems()).toHaveLength(2)
    expect(black).toHaveTextContent('黒 2')
    expect(black).toHaveClass('is-turn')
    expect(white).toHaveTextContent('白 2')
    expect(white).not.toHaveClass('is-turn')
  })

  it('UT-SCORE-02: 白番なら、白の側だけ強調する', () => {
    render(<ScoreBoard black={4} white={1} turn={WHITE} />)
    const [black, white] = getItems()
    expect(black).toHaveTextContent('黒 4')
    expect(black).not.toHaveClass('is-turn')
    expect(white).toHaveTextContent('白 1')
    expect(white).toHaveClass('is-turn')
  })

  it('UT-SCORE-03: 手番がなければ（終局）、どちらも強調しない', () => {
    render(<ScoreBoard black={13} white={0} turn={null} />)
    const [black, white] = getItems()
    expect(black).not.toHaveClass('is-turn')
    expect(white).not.toHaveClass('is-turn')
  })

  it('UT-SCORE-04: 黒の項目に黒い石、白の項目に白い石がある', () => {
    render(<ScoreBoard black={13} white={0} turn={null} />)
    const [black, white] = getItems()
    expect(black.querySelector('.stone--black')).toBeInTheDocument()
    expect(white.querySelector('.stone--white')).toBeInTheDocument()
  })
})
