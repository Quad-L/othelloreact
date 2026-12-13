// ゲーム全体で使う定数。
// 数値を直接書かず、必ずここの名前を使う（詳細設計書 2章）。

/** 盤の一辺のマス数 */
export const SIZE = 8

/** マスの状態（石の色） */
export const EMPTY = 0
export const BLACK = 1
export const WHITE = -1 // BLACK の符号を反転したもの。相手の色は -player で求められる

/**
 * 8方向 [dRow, dCol]。上から時計回り。
 * 誤って書き換えられないよう、外側の配列も中の配列も凍結する。
 */
export const DIRECTIONS = Object.freeze(
  [
    [-1, 0], // 上
    [-1, 1], // 右上
    [0, 1], // 右
    [1, 1], // 右下
    [1, 0], // 下
    [1, -1], // 左下
    [0, -1], // 左
    [-1, -1], // 左上
  ].map((dir) => Object.freeze(dir)),
)
