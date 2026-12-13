// App の結合テスト（詳細設計書 10.4 の IT-01〜02）
// 本物の game/ の関数と部品を組み合わせて、起動したときの画面を確かめる。

import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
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
