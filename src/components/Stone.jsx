// 石 1 つ（詳細設計書 6 章）。中身のない飾りで、色は class 名で表す。

import { BLACK } from '../game/constants.js'

/**
 * @param {{ color: number }} props color は BLACK か WHITE
 */
export default function Stone({ color }) {
  const colorName = color === BLACK ? 'black' : 'white'
  return <span className={`stone stone--${colorName}`} />
}
