// 盤の 1 マス（詳細設計書 7 章、14.1）。置けるときだけ押せるボタンにする。

import { EMPTY } from '../game/constants.js'
import { NAME } from '../match/message.js'
import Stone from './Stone.jsx'

/** 読み上げ用のラベル。位置は 1 から数える（例: 「4行4列 白」「3行4列 置けます」「3行4列 黒 最後の手」） */
function getLabel(row, col, color, valid, last) {
  const position = `${row + 1}行${col + 1}列`
  let label = position
  if (color !== EMPTY) label = `${position} ${NAME[color]}`
  else if (valid) label = `${position} 置けます`
  return last ? `${label} 最後の手` : label
}

/**
 * @param {{
 *   row: number, col: number, color: number, valid: boolean, last: boolean,
 *   onPlay: (row: number, col: number) => void,
 * }} props
 */
export default function Cell({ row, col, color, valid, last, onPlay }) {
  const classNames = ['cell']
  if (valid) classNames.push('cell--valid')
  if (last) classNames.push('cell--last')

  return (
    <button
      className={classNames.join(' ')}
      aria-label={getLabel(row, col, color, valid, last)}
      disabled={!valid}
      onClick={() => onPlay(row, col)}
    >
      {color !== EMPTY && <Stone color={color} />}
    </button>
  )
}
