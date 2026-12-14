// 石 1 つ（詳細設計書 6 章、25.3）。中身のない飾りで、色は class 名で表す。

import { BLACK } from '../game/constants.js'

/**
 * @param {{ color: number, flip: boolean }} props
 *   color は BLACK か WHITE。flip は直前の手で裏返ったか（裏返りの動きを付ける）
 */
export default function Stone({ color, flip }) {
  const colorName = color === BLACK ? 'black' : 'white'
  return <span className={`stone stone--${colorName}${flip ? ' stone--flip' : ''}`} />
}
