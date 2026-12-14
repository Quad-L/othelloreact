// 8×8 の盤（詳細設計書 8 章、14.2、25.5）。64 マスを並べるだけで、置けるかは自分で計算しない。

import Cell from './Cell.jsx'

/** [row, col] の並びを、各マスで素早く調べられる "row,col" の集まりにする */
function toKeySet(cells) {
  return new Set(cells.map(([row, col]) => `${row},${col}`))
}

/**
 * @param {{
 *   board: number[][], validMoves: [number, number][], lastMove: [number, number] | null,
 *   flipped: [number, number][], moveNumber: number,
 *   onPlay: (row: number, col: number) => void,
 * }} props
 *   flipped は直前の手で裏返った石、moveNumber は手の番号（何手目か）
 */
export default function Board({ board, validMoves, lastMove, flipped, moveNumber, onPlay }) {
  const valid = toKeySet(validMoves)
  const flipping = toKeySet(flipped)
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
            flip={flipping.has(`${row},${col}`)}
            moveNumber={moveNumber}
            onPlay={onPlay}
          />
        )),
      )}
    </div>
  )
}
