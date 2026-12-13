// 操作のボタンと対戦モード（詳細設計書 17 章、21 章）。
// 押されたこと・選ばれたことを知らせるだけで、何をするかは App が決める。

/**
 * @param {{
 *   canUndo: boolean, mode: 'pvp' | 'cpu',
 *   onUndo: () => void, onRestart: () => void, onModeChange: (mode: 'pvp' | 'cpu') => void,
 * }} props
 */
export default function Controls({ canUndo, mode, onUndo, onRestart, onModeChange }) {
  return (
    <div className="controls">
      <button className="btn" disabled={!canUndo} onClick={onUndo}>
        待った
      </button>
      <button className="btn" onClick={onRestart}>
        最初から
      </button>
      {/* 選ばれている値は props の mode で決める（制御されたコンポーネント） */}
      <select
        className="mode"
        aria-label="対戦モード"
        value={mode}
        onChange={(event) => onModeChange(event.target.value)}
      >
        <option value="pvp">2人で対戦</option>
        <option value="cpu">CPUと対戦（あなたが黒）</option>
      </select>
    </div>
  )
}
