// メッセージの表示（詳細設計書 13 章）。パスがあったときは目立たせる（F-13）。

/**
 * @param {{ text: string, pass: boolean }} props
 */
export default function Message({ text, pass }) {
  return (
    // role="status": 中身が変わると、読み上げソフトが読み上げる
    <p className={pass ? 'message message--pass' : 'message'} role="status">
      {text}
    </p>
  )
}
