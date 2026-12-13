// アプリ全体（詳細設計書 9 章、15 章、18 章）。state を持つ唯一の部品。
// Step 4 では、2人で最後まで遊べて、待った・最初からができる。

import { useState } from 'react'
import { createGame, play } from './game/game.js'
import { getValidMoves, countStones } from './game/board.js'
import { undoForMode } from './match/match.js'
import { getMessage } from './match/message.js'
import ScoreBoard from './components/ScoreBoard.jsx'
import Message from './components/Message.jsx'
import Board from './components/Board.jsx'
import Controls from './components/Controls.jsx'

export default function App() {
  // createGame() ではなく createGame を渡す。最初の 1 回だけ呼ばれる（初期化の関数）
  const [game, setGame] = useState(createGame)

  // state を変える関数。どれも game は書き換えず、新しい game を作って渡す

  /** マスが押されたとき */
  function handlePlay(row, col) {
    setGame(play(game, row, col))
  }

  /** 「待った」が押されたとき。対戦モードは Step 5 で state にする。それまでは 2人対戦 */
  function handleUndo() {
    setGame(undoForMode(game, 'pvp'))
  }

  /** 「最初から」が押されたとき */
  function handleRestart() {
    setGame(createGame())
  }

  // ここから下は state にせず、描くたびに game から計算する
  const playing = game.status === 'playing'
  const { black, white } = countStones(game.board)
  const validMoves = playing ? getValidMoves(game.board, game.currentPlayer) : []

  return (
    <main className="app">
      <h1 className="title">オセロ</h1>
      <ScoreBoard black={black} white={white} turn={playing ? game.currentPlayer : null} />
      <Message text={getMessage(game, 'pvp')} pass={playing && game.passed !== null} />
      <Board
        board={game.board}
        validMoves={validMoves}
        lastMove={game.lastMove}
        onPlay={handlePlay}
      />
      <Controls
        canUndo={game.history.length > 0}
        onUndo={handleUndo}
        onRestart={handleRestart}
      />
    </main>
  )
}
