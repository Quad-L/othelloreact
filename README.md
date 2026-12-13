# othelloreact

ブラウザで遊ぶオセロを、React で作り直すプロジェクトです。

盤面とルール（`src/game/`）と CPU（`src/ai/`）は、同じ機能を素の JavaScript で作った版から写しています。画面は React で作り直します。

## 使い方

```sh
npm install
npm run dev       # 開発用サーバーを起動する
npm run test:run  # テストを 1 回実行する
npm run build     # 公開用のファイルを dist/ に作る
```

## 技術

React 19 / Vite / Vitest / React Testing Library / jsdom
