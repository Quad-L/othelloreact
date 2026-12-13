// Controls の単体テスト（詳細設計書 19.1 の UT-CONTROLS-01〜04）

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Controls from './Controls.jsx'

describe('Controls', () => {
  it('UT-CONTROLS-01: 履歴がなければ「待った」は押せず、「最初から」は押せる', () => {
    render(<Controls canUndo={false} onUndo={vi.fn()} onRestart={vi.fn()} />)
    expect(screen.getByRole('button', { name: '待った' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '最初から' })).toBeEnabled()
  })

  it('UT-CONTROLS-02: 履歴があれば「待った」を押せる', () => {
    render(<Controls canUndo={true} onUndo={vi.fn()} onRestart={vi.fn()} />)
    expect(screen.getByRole('button', { name: '待った' })).toBeEnabled()
  })

  it('UT-CONTROLS-03: 「待った」を押すと onUndo だけが呼ばれる', async () => {
    const user = userEvent.setup()
    const onUndo = vi.fn()
    const onRestart = vi.fn()
    render(<Controls canUndo={true} onUndo={onUndo} onRestart={onRestart} />)

    await user.click(screen.getByRole('button', { name: '待った' }))

    expect(onUndo).toHaveBeenCalledTimes(1)
    expect(onRestart).not.toHaveBeenCalled()
  })

  it('UT-CONTROLS-04: 「最初から」を押すと onRestart だけが呼ばれる', async () => {
    const user = userEvent.setup()
    const onUndo = vi.fn()
    const onRestart = vi.fn()
    render(<Controls canUndo={true} onUndo={onUndo} onRestart={onRestart} />)

    await user.click(screen.getByRole('button', { name: '最初から' }))

    expect(onRestart).toHaveBeenCalledTimes(1)
    expect(onUndo).not.toHaveBeenCalled()
  })
})
