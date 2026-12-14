// アプリ全体（詳細設計書 9 章、15 章、18 章、22 章、24 章）。state を持つ唯一の部品。
// 2人対戦と CPU 対戦ができ、裏返った石が動く。

import { useState, useEffect } from 'react'
import { createGame } from './game/game.js'
import { getValidMoves, countStones } from './game/board.js'
import { chooseMove } from './ai/cpu.js'
import {
  CPU,
  CPU_DELAY,
  isCpuTurn,
  undoForMode,
  playMove,
  withoutFlips,
} from './match/match.js'
import { getMessage } from './match/message.js'
import ScoreBoard from './components/ScoreBoard.jsx'
import Message from './components/Message.jsx'
import Board from './components/Board.jsx'
import Controls from './components/Controls.jsx'

export default function App() {
  // game と、直前の手で裏返った石（flipped）は、いつも一緒に変わるので 1 つの state にまとめる（24.1）。
  // 初期化の関数を渡すので、最初の 1 回だけ呼ばれる
  const [{ game, flipped }, setPlayState] = useState(() => withoutFlips(createGame()))
  const [mode, setMode] = useState('pvp')

  // CPU の番なら、少し待ってから打つ（22.3）。
  // game か mode が変わると、React は前の後片付け（clearTimeout）を呼んでから、もう一度この関数を呼ぶ。
  // そのため、待っている間に「待った」などで game が変わっても、古い game に CPU が打つことはない。
  useEffect(() => {
    if (!isCpuTurn(game, mode)) return

    const timerId = setTimeout(() => {
      // CPU の番なら必ず置ける場所がある。null ならプログラムの誤りなので、ここでエラーになる
      const [row, col] = chooseMove(game.board, CPU)
      setPlayState(playMove(game, row, col))
    }, CPU_DELAY)

    return () => clearTimeout(timerId)
  }, [game, mode])

  // state を変える関数。どれも game は書き換えず、新しい game を作って渡す。
  // 石を打つときは playMove（裏返った石も求める）、それ以外は withoutFlips（裏返りなし）を通す

  /** マスが押されたとき */
  function handlePlay(row, col) {
    setPlayState(playMove(game, row, col))
  }

  /** 「待った」が押されたとき。CPU 対戦なら人間の番まで戻す */
  function handleUndo() {
    setPlayState(withoutFlips(undoForMode(game, mode)))
  }

  /** 「最初から」が押されたとき */
  function handleRestart() {
    setPlayState(withoutFlips(createGame()))
  }

  /** 対戦モードが選び直されたとき。モードを変えたら最初から */
  function handleModeChange(nextMode) {
    setMode(nextMode)
    setPlayState(withoutFlips(createGame()))
  }

  // ここから下は state にせず、描くたびに game と mode から計算する
  const playing = game.status === 'playing'
  const thinking = isCpuTurn(game, mode)
  const { black, white } = countStones(game.board)
  // 考え中は、どのマスも押せなくする
  const validMoves =
    playing && !thinking ? getValidMoves(game.board, game.currentPlayer) : []
  // 手の番号（何手目か）。動きを始まり直させる key に使う（25.2）
  const moveNumber = game.history.length

  return (
    <main className="app">
      <h1 className="title">オセロ</h1>
      <ScoreBoard black={black} white={white} turn={playing ? game.currentPlayer : null} />
      <Message
        text={getMessage(game, mode)}
        pass={playing && game.passed !== null}
        moveNumber={moveNumber}
      />
      <Board
        board={game.board}
        validMoves={validMoves}
        lastMove={game.lastMove}
        flipped={flipped}
        moveNumber={moveNumber}
        onPlay={handlePlay}
      />
      <Controls
        canUndo={game.history.length > 0}
        mode={mode}
        onUndo={handleUndo}
        onRestart={handleRestart}
        onModeChange={handleModeChange}
      />
    </main>
  )
}
