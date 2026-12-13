// Controls の単体テスト（詳細設計書 19.1 の UT-CONTROLS-01〜04、23.1 の UT-CONTROLS-05〜06）

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Controls from './Controls.jsx'

/** テストで変えたい props だけを渡して表示する。ほかは何もしない関数と 2人対戦 */
function renderControls(props = {}) {
  return render(
    <Controls
      canUndo={false}
      mode="pvp"
      onUndo={vi.fn()}
      onRestart={vi.fn()}
      onModeChange={vi.fn()}
      {...props}
    />,
  )
}

describe('Controls（待った・最初から）', () => {
  it('UT-CONTROLS-01: 履歴がなければ「待った」は押せず、「最初から」は押せる', () => {
    renderControls({ canUndo: false })
    expect(screen.getByRole('button', { name: '待った' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '最初から' })).toBeEnabled()
  })

  it('UT-CONTROLS-02: 履歴があれば「待った」を押せる', () => {
    renderControls({ canUndo: true })
    expect(screen.getByRole('button', { name: '待った' })).toBeEnabled()
  })

  it('UT-CONTROLS-03: 「待った」を押すと onUndo だけが呼ばれる', async () => {
    const user = userEvent.setup()
    const onUndo = vi.fn()
    const onRestart = vi.fn()
    renderControls({ canUndo: true, onUndo, onRestart })

    await user.click(screen.getByRole('button', { name: '待った' }))

    expect(onUndo).toHaveBeenCalledTimes(1)
    expect(onRestart).not.toHaveBeenCalled()
  })

  it('UT-CONTROLS-04: 「最初から」を押すと onRestart だけが呼ばれる', async () => {
    const user = userEvent.setup()
    const onUndo = vi.fn()
    const onRestart = vi.fn()
    renderControls({ canUndo: true, onUndo, onRestart })

    await user.click(screen.getByRole('button', { name: '最初から' }))

    expect(onRestart).toHaveBeenCalledTimes(1)
    expect(onUndo).not.toHaveBeenCalled()
  })
})

describe('Controls（対戦モード）', () => {
  it('UT-CONTROLS-05: 渡された mode の選択肢が選ばれている', () => {
    renderControls({ mode: 'cpu' })
    const select = screen.getByRole('combobox', { name: '対戦モード' })
    expect(select).toHaveValue('cpu')
    expect(screen.getByRole('option', { name: 'CPUと対戦（あなたが黒）' }).selected).toBe(true)
  })

  it('UT-CONTROLS-06: 選び直すと、選ばれた値で onModeChange が 1 回呼ばれる', async () => {
    const user = userEvent.setup()
    const onModeChange = vi.fn()
    renderControls({ mode: 'pvp', onModeChange })

    await user.selectOptions(
      screen.getByRole('combobox', { name: '対戦モード' }),
      'CPUと対戦（あなたが黒）',
    )

    expect(onModeChange).toHaveBeenCalledTimes(1)
    expect(onModeChange).toHaveBeenCalledWith('cpu')
  })
})
