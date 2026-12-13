// 石数の表示（詳細設計書 12 章）。手番の側を強調する。

import { BLACK, WHITE } from '../game/constants.js'
import { NAME } from '../match/message.js'
import Stone from './Stone.jsx'

/**
 * @param {{ black: number, white: number, turn: number | null }} props
 *   turn は手番の色。対局中でなければ null
 */
export default function ScoreBoard({ black, white, turn }) {
  const items = [
    { color: BLACK, colorName: 'black', count: black },
    { color: WHITE, colorName: 'white', count: white },
  ]

  return (
    <ul className="score" aria-label="石の数">
      {items.map(({ color, colorName, count }) => (
        // 手番の側に is-turn を付ける
        <li
          key={colorName}
          className={`score__item score__item--${colorName}${turn === color ? ' is-turn' : ''}`}
        >
          <Stone color={color} />
          {NAME[color]} <strong>{count}</strong>
        </li>
      ))}
    </ul>
  )
}
