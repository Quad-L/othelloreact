// テスト用の補助関数（詳細設計書 4.1）。
// 文字列で書いた盤面を、board（2次元配列）に変換する。
//   . = EMPTY   ● = BLACK   ○ = WHITE

import { SIZE, EMPTY, BLACK, WHITE } from '../game/constants.js'

const CELL = { '.': EMPTY, '●': BLACK, '○': WHITE }

/**
 * @param {string} text 8行 × 8文字の盤面。前後の空白・空行は無視する
 * @returns {number[][]}
 */
export function parseBoard(text) {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')

  if (lines.length !== SIZE) {
    throw new Error(`parseBoard: ${SIZE} 行必要ですが ${lines.length} 行でした`)
  }

  return lines.map((line, row) => {
    const chars = [...line] // ● や ○ も1文字として分割する
    if (chars.length !== SIZE) {
      throw new Error(`parseBoard: ${row} 行目が ${chars.length} 文字でした`)
    }
    return chars.map((ch) => {
      if (!(ch in CELL)) {
        throw new Error(`parseBoard: 使えない文字 "${ch}" があります`)
      }
      return CELL[ch]
    })
  })
}
