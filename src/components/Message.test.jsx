// Message の単体テスト（詳細設計書 16.2 の UT-MESSAGE-01〜02、27.2 の UT-MESSAGE-03）

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Message from './Message.jsx'

describe('Message', () => {
  it('UT-MESSAGE-01: 文を状態の表示として出し、パスがなければ目立たせない', () => {
    render(<Message text="黒の番です" pass={false} moveNumber={0} />)
    const message = screen.getByRole('status')
    expect(message).toHaveTextContent('黒の番です')
    expect(message).not.toHaveClass('message--pass')
  })

  it('UT-MESSAGE-02: パスがあれば目立たせる', () => {
    render(<Message text="白は置ける場所がないのでパスです。黒の番です" pass={true} moveNumber={0} />)
    expect(screen.getByRole('status')).toHaveClass('message', 'message--pass')
  })

  it('UT-MESSAGE-03: 手が進むと、status は残したまま、中の文字だけ作り直す', () => {
    const text = '白は置ける場所がないのでパスです。黒の番です'
    const { rerender } = render(<Message text={text} pass={true} moveNumber={5} />)
    const status = screen.getByRole('status')
    const textBefore = status.firstElementChild

    rerender(<Message text={text} pass={true} moveNumber={6} />)

    // 読み上げのための status は同じ要素のまま（作り直すと、読み上げソフトが変化に気づけないことがある）
    expect(screen.getByRole('status')).toBe(status)
    // 動きを始まり直させるため、中の文字の要素は作り直す
    expect(status.firstElementChild).not.toBe(textBefore)
    expect(status.firstElementChild).toHaveClass('message__text')
  })
})
