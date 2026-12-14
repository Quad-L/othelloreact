// メッセージの表示（詳細設計書 13 章、25.6）。パスがあったときは目立たせる（F-13）。

/**
 * @param {{ text: string, pass: boolean, moveNumber: number }} props
 *   moveNumber は手の番号（何手目か）
 */
export default function Message({ text, pass, moveNumber }) {
  return (
    // role="status": 中身が変わると、読み上げソフトが読み上げる。
    // この要素は作り直さない（作り直すと、読み上げソフトが変化に気づけないことがある）
    <p className={pass ? 'message message--pass' : 'message'} role="status">
      {/* 中の文字だけを手ごとに作り直し、パスの強調の動きを始まり直させる */}
      <span key={moveNumber} className="message__text">
        {text}
      </span>
    </p>
  )
}
