// すべてのテストの前に読み込まれる準備のファイル（詳細設計書 5.2）

import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// テストで描いた画面を、テストごとに消す。
// React Testing Library が自動で消すのは afterEach がグローバルにあるときだけで、
// Vitest は初期設定ではグローバルにしないため、ここで呼ぶ。
afterEach(() => {
  cleanup()
})
