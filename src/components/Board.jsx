// 8×8 の盤（詳細設計書 8 章、14.2）。64 マスを並べるだけで、置けるかは自分で計算しない。

import Cell from './Cell.jsx'

/**
 * @param {{
 *   board: number[][], validMoves: [number, number][], lastMove: [number, number] | null,
 *   onPlay: (row: number, col: number) => void,
 * }} props
 */
export default function Board({ board, validMoves, lastMove, onPlay }) {
  // 各マスで素早く調べられるよう、"row,col" の集まりにしておく
  const valid = new Set(validMoves.map(([row, col]) => `${row},${col}`))
  const [lastRow, lastCol] = lastMove ?? [null, null]

  return (
    <div className="board" role="group" aria-label="盤面">
      {board.flatMap((line, row) =>
        line.map((color, col) => (
          <Cell
            key={`${row}-${col}`}
            row={row}
            col={col}
            color={color}
            valid={valid.has(`${row},${col}`)}
            last={row === lastRow && col === lastCol}
            onPlay={onPlay}
          />
        )),
      )}
    </div>
  )
}
