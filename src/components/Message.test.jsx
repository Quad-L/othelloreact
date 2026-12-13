// Message の単体テスト（詳細設計書 16.2 の UT-MESSAGE-01〜02）

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Message from './Message.jsx'

describe('Message', () => {
  it('UT-MESSAGE-01: 文を状態の表示として出し、パスがなければ目立たせない', () => {
    render(<Message text="黒の番です" pass={false} />)
    const message = screen.getByRole('status')
    expect(message).toHaveTextContent('黒の番です')
    expect(message).not.toHaveClass('message--pass')
  })

  it('UT-MESSAGE-02: パスがあれば目立たせる', () => {
    render(<Message text="白は置ける場所がないのでパスです。黒の番です" pass={true} />)
    expect(screen.getByRole('status')).toHaveClass('message', 'message--pass')
  })
})
