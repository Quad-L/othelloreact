// 盤の 1 マス（詳細設計書 7 章）。置けるときだけ押せるボタンにする。

import { EMPTY } from '../game/constants.js'
import { NAME } from '../match/message.js'
import Stone from './Stone.jsx'

/** 読み上げ用のラベル。位置は 1 から数える（例: 「4行4列 白」「3行4列 置けます」） */
function getLabel(row, col, color, valid) {
  const position = `${row + 1}行${col + 1}列`
  if (color !== EMPTY) return `${position} ${NAME[color]}`
  if (valid) return `${position} 置けます`
  return position
}

/**
 * @param {{ row: number, col: number, color: number, valid: boolean }} props
 */
export default function Cell({ row, col, color, valid }) {
  return (
    <button
      className={valid ? 'cell cell--valid' : 'cell'}
      aria-label={getLabel(row, col, color, valid)}
      disabled={!valid}
    >
      {color !== EMPTY && <Stone color={color} />}
    </button>
  )
}
