// アプリ全体（詳細設計書 9 章、15 章）。state を持つ唯一の部品。
// Step 3 では、2人で最後まで遊べる。

import { useState } from 'react'
import { createGame, play } from './game/game.js'
import { getValidMoves, countStones } from './game/board.js'
import { getMessage } from './match/message.js'
import ScoreBoard from './components/ScoreBoard.jsx'
import Message from './components/Message.jsx'
import Board from './components/Board.jsx'

export default function App() {
  // createGame() ではなく createGame を渡す。最初の 1 回だけ呼ばれる（初期化の関数）
  const [game, setGame] = useState(createGame)

  /** マスが押されたとき。game は書き換えず、play() が返した新しい game を渡す */
  function handlePlay(row, col) {
    setGame(play(game, row, col))
  }

  // ここから下は state にせず、描くたびに game から計算する
  const playing = game.status === 'playing'
  const { black, white } = countStones(game.board)
  const validMoves = playing ? getValidMoves(game.board, game.currentPlayer) : []

  return (
    <main className="app">
      <h1 className="title">オセロ</h1>
      <ScoreBoard black={black} white={white} turn={playing ? game.currentPlayer : null} />
      {/* 対戦モードは Step 5 で state にする。それまでは 2人対戦 */}
      <Message text={getMessage(game, 'pvp')} pass={playing && game.passed !== null} />
      <Board
        board={game.board}
        validMoves={validMoves}
        lastMove={game.lastMove}
        onPlay={handlePlay}
      />
    </main>
  )
}
