// アプリ全体（詳細設計書 9 章）。state を持つ唯一の部品。
// Step 2 では、game を持って盤を表示するところまで。押しても何も起きない。

import { useState } from 'react'
import { createGame } from './game/game.js'
import { getValidMoves } from './game/board.js'
import Board from './components/Board.jsx'

export default function App() {
  // createGame() ではなく createGame を渡す。最初の 1 回だけ呼ばれる（初期化の関数）
  const [game] = useState(createGame)

  // 置けるマスは state にせず、描くたびに game から計算する
  const validMoves =
    game.status === 'playing' ? getValidMoves(game.board, game.currentPlayer) : []

  return (
    <main className="app">
      <h1 className="title">オセロ</h1>
      <Board board={game.board} validMoves={validMoves} />
    </main>
  )
}
