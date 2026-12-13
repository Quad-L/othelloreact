// 操作のボタン（詳細設計書 17 章）。押されたことを知らせるだけで、何をするかは App が決める。

/**
 * @param {{ canUndo: boolean, onUndo: () => void, onRestart: () => void }} props
 */
export default function Controls({ canUndo, onUndo, onRestart }) {
  return (
    <div className="controls">
      <button className="btn" disabled={!canUndo} onClick={onUndo}>
        待った
      </button>
      <button className="btn" onClick={onRestart}>
        最初から
      </button>
    </div>
  )
}
