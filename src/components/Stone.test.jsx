// Stone の単体テスト（詳細設計書 10.1 の UT-STONE-01〜02）
// 石は役割も文字もない飾りなので、class 名で探す（詳細設計書 5.3）。

import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { BLACK, WHITE } from '../game/constants.js'
import Stone from './Stone.jsx'

describe('Stone', () => {
  it('UT-STONE-01: 黒い石', () => {
    const { container } = render(<Stone color={BLACK} />)
    expect(container.querySelector('.stone.stone--black')).toBeInTheDocument()
  })

  it('UT-STONE-02: 白い石', () => {
    const { container } = render(<Stone color={WHITE} />)
    expect(container.querySelector('.stone.stone--white')).toBeInTheDocument()
  })
})
