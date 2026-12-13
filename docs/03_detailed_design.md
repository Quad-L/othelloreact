# 03. 詳細設計書

基本設計書（02_basic_design.md）で決めた部品と関数について、入力と出力、境界の扱い、テストの項目を決める。
部品や関数を作る直前に、その分をこの文書へ書き足していく。

| 章 | 内容 | 対応 Step | 状態 |
|----|------|-----------|------|
| 1 | 共通ルール | – | 作成済み |
| 2 | `match/match.js` | Step 1 | 作成済み |
| 3 | `match/message.js` | Step 1 | 作成済み |
| 4 | テストの観点（Step 1） | Step 1 | 作成済み |
| 5 | 部品の共通ルールとテストの準備 | Step 2 | 作成済み |
| 6 | `Stone` | Step 2 | 作成済み |
| 7 | `Cell` | Step 2 | 作成済み |
| 8 | `Board` | Step 2 | 作成済み |
| 9 | `App`（盤の表示まで）と `main.jsx` | Step 2 | 作成済み |
| 10 | テストの観点（Step 2） | Step 2 | 作成済み |
| 11 | 操作のテストの準備（Step 3） | Step 3 | 作成済み |
| 12 | `ScoreBoard` | Step 3 | 作成済み |
| 13 | `Message` | Step 3 | 作成済み |
| 14 | `Cell`・`Board` の変更（押す、最後の手） | Step 3 | 作成済み |
| 15 | `App` の変更（石を打つ） | Step 3 | 作成済み |
| 16 | テストの観点（Step 3） | Step 3 | 作成済み |
| 17 | `Controls`（待った、最初から） | Step 4 | 作成済み |
| 18 | `App` の変更（待った、最初から） | Step 4 | 作成済み |
| 19 | テストの観点（Step 4） | Step 4 | 作成済み |

---

## 1. 共通ルール

### 1.1 写した部分の書き方に合わせる

`match/` は React を使わない関数なので、写した `game/` と同じ決まりで書く。

- 引数で受け取った `game` を**書き換えない**。変えたいときは、新しいオブジェクトを返す（`game/` の関数を使えば自然にそうなる）。
- 利用者の操作で起こりうること（履歴がないのに「待った」など）は、エラーにせず、受け取った値をそのまま返す。
- 引数の型のチェックはしない。`game` は `createGame()` や `play()` が返したもの、`mode` は `'pvp'` か `'cpu'` とする。

### 1.2 言葉

| 言葉 | 意味 |
|------|------|
| `game` | `game/game.js` の `GameState`（盤、手番、状態、パス、最後の手、履歴）。素の JS 版の `state` と同じもの。React の state と区別するため、この名前で呼ぶ |
| `mode` | 対戦モード。`'pvp'`（2人で対戦）/ `'cpu'`（CPU と対戦） |

### 1.3 テストの ID

| 接頭辞 | 対象 | 備考 |
|--------|------|------|
| `UT-B`、`UT-G`、`UT-C` | `game/board.js`、`game/game.js`、`ai/cpu.js` | 素の JS 版から写したテスト。変えない |
| `UT-M` | `match/match.js` | 新しく作る |
| `UT-MSG` | `match/message.js` | 新しく作る |
| `UT-STONE`、`UT-CELL`、`UT-BOARD` など | 各部品（`components/`）の単体テスト | 部品の名前を大文字にしたもの。`UT-B`（`board.js`）と見分けるため、略さない |
| `IT` | `App` の結合テスト | 素の JS 版の `IT` とは別の番号として、01 から数え直す |

テストの名前は `'UT-M-01: 〇〇'` のように、ID と観点を書く（写したテストと同じ形）。

---

## 2. `match/match.js`

対局の進め方のうち、`game/` が知らないこと（対戦モード、CPU の担当）を扱う。

### 2.1 定数

| 名前 | 値 | 意味 |
|------|----|------|
| `HUMAN` | `BLACK` | CPU 対戦での人間の色（先手） |
| `CPU` | `WHITE` | CPU 対戦での CPU の色 |
| `CPU_DELAY` | `600` | CPU が打つまで待つ時間（ミリ秒）。すぐ打つと、人間が何が起きたか分からないため |

値は素の JS 版と同じ。

### 2.2 `isCpuTurn(game, mode)`

CPU の番か（＝ CPU が考え中か）を返す。次の 3 つがすべて成り立つときだけ `true`。

1. `mode === 'cpu'`
2. `game.status === 'playing'`（終局したら CPU は打たない）
3. `game.currentPlayer === CPU`

`App` は、これを「考え中の表示」「マスを押せなくする」「CPU のタイマーを予約する」の 3 つに使う。
1 つの関数で決めることで、3 つの判断がずれない。

### 2.3 `undoForMode(game, mode)`

「待った」で戻した `game` を返す。

| mode | 戻し方 |
|------|--------|
| `'pvp'` | `undo` を 1 回 |
| `'cpu'` | `undo` を 1 回したあと、**人間の番になるまで** `undo` を続ける |

```
next = undo(game)
mode が 'cpu' なら:
    next の手番が HUMAN でなく、かつ next.history が空でない間:
        next = undo(next)
return next
```

CPU 対戦で戻る手数の例:

| 押したとき | 戻る手数 | 理由 |
|------------|----------|------|
| 人間の番（CPU が打ったあと） | 2 手 | CPU の手と、その前の人間の手を戻す |
| CPU が考え中（人間が打った直後） | 1 手 | 人間の手を戻すと、もう人間の番 |
| 人間がパスし、CPU が 2 手続けて打ったあと | 3 手 | CPU の 2 手と、その前の人間の手を戻す |
| 履歴がない（対局の最初） | 0 手 | `undo` が受け取った `game` をそのまま返す（`game.js` の決まり） |

- 繰り返しは `history` が空になったら必ず止まる。対局の最初は黒（＝ `HUMAN`）の番なので、普通は人間の番で止まる。
- 「待った」ボタンを押せるか（履歴があるか）は、画面側で `game.history.length > 0` で決める。この関数では決めない。

---

## 3. `match/message.js`

### 3.1 `NAME`

石の色の名前。`{ [BLACK]: '黒', [WHITE]: '白' }`。

`getMessage` のほか、Step 2 以降で `Cell`（読み上げ用のラベル）と `ScoreBoard` でも使うので公開する。
変更できないように `Object.freeze` する（写した `constants.js` の `DIRECTIONS` と同じ）。

### 3.2 `getMessage(game, mode)`

画面に出すメッセージの文を返す。上から順に調べ、最初に当てはまったものにする。

| 順 | 状態 | 文 |
|----|------|----|
| 1 | 終局・石が多い側がある | `黒の勝ちです（黒 40 - 白 24）` |
| 2 | 終局・同数 | `引き分けです（黒 32 - 白 32）` |
| 3 | 対局中・CPU が考え中（`isCpuTurn(game, mode)`） | `CPU（白）が考えています…` |
| 4 | 対局中・それ以外 | `黒の番です` / `白の番です` |

対局中で `game.passed` が `null` でないときは、3 と 4 の文の前に `白は置ける場所がないのでパスです。` を付ける（パスした側の名前を入れる）。

- 例: 2人対戦で白がパス → `白は置ける場所がないのでパスです。黒の番です`
- 例: CPU 対戦で人間（黒）がパス → `黒は置ける場所がないのでパスです。CPU（白）が考えています…`

**考え中でもパスの文を消さない。** 素の JS 版で、CPU 対戦の人間のパスが表示されない不具合があり、この形に直した（基本設計 8 章 No.3）。

- 勝敗は `getWinner(game)`、石数は `countStones(game.board)`（どちらも写した `game/` の関数）で求める。
- 文言は素の JS 版と同じ。CPU 対戦の人間の番も「黒の番です」とする（「あなたの番です」にはしない。素の JS 版と同じにするため）。
- 「パスがあったか」で見た目を変える（F-13）のは画面側で決める。この関数は文だけを返す。

---

## 4. テストの観点（Step 1）

React を使わない関数なので、Vitest だけで書く（画面は使わない）。
盤面は写した `test/parseBoard.js` で文字から作る。`game` は、テストで必要なところだけ変えた形を作る関数を用意する（素の JS 版の `renderer.test.js` の `makeState` と同じ考え方）。

### 4.1 `match/match.js`（UT-M）

| ID | 対象 | 観点 | 期待結果 |
|----|------|------|----------|
| UT-M-01 | 定数 | 値 | `HUMAN` が `BLACK`、`CPU` が `WHITE`、`CPU_DELAY` が `600` |
| UT-M-02 | isCpuTurn | CPU 対戦・対局中・白番 | `true` |
| UT-M-03 | isCpuTurn | 2人対戦・対局中・白番 | `false` |
| UT-M-04 | isCpuTurn | CPU 対戦・対局中・黒番 | `false` |
| UT-M-05 | isCpuTurn | CPU 対戦・終局・手番が白 | `false` |
| UT-M-06 | undoForMode | 2人対戦で 2 手打ったあと | 1 手だけ戻る（1 手打った直後と同じ） |
| UT-M-07 | undoForMode | CPU 対戦で黒・白と打ったあと | 2 手戻り、初期状態と同じになる |
| UT-M-08 | undoForMode | CPU 対戦で黒が打った直後（CPU が考え中） | 1 手戻り、初期状態と同じになる |
| UT-M-09 | undoForMode | CPU 対戦で、人間のパスをはさんで CPU が 2 手続けたあと | 3 手戻り、人間の番になる |
| UT-M-10 | undoForMode | 履歴がない（両方のモード） | 受け取った `game` をそのまま返す（同じオブジェクト） |
| UT-M-11 | undoForMode | 引数を書き換えない | 呼ぶ前と後で、受け取った `game` の中身が同じ |

- UT-M-06〜08 は、本物の `createGame()` と `play()` で手を進めて作る。
- UT-M-09 は、実際の盤面でパスが起きる局面を作るのが大変なので、`history` に「その時点の記録」を手で並べて作る。
  `undo` は `history` の最後を取り出すだけなので、盤面が本物でなくても、戻し方の確認には足りる。

### 4.2 `match/message.js`（UT-MSG）

UT-MSG-01〜06 は、素の JS 版の UT-R-01〜06 と同じ観点（文言が同じであることの確認）。07〜10 は新しく足した観点。

| ID | mode | 状態 | 期待結果 |
|----|------|------|----------|
| UT-MSG-01 | pvp | 初期状態 | `黒の番です` |
| UT-MSG-02 | pvp | 白番・パスなし | `白の番です` |
| UT-MSG-03 | pvp | 黒番・白がパス | `白は置ける場所がないのでパスです。黒の番です` |
| UT-MSG-04 | pvp | 終局・黒が多い | `黒の勝ちです（黒 3 - 白 1）` |
| UT-MSG-05 | pvp | 終局・同数 | `引き分けです（黒 2 - 白 2）` |
| UT-MSG-06 | cpu | 白番・黒がパス（考え中） | `黒は置ける場所がないのでパスです。CPU（白）が考えています…` |
| UT-MSG-07 | cpu | 白番・パスなし（考え中） | `CPU（白）が考えています…` |
| UT-MSG-08 | cpu | 黒番（人間の番） | `黒の番です` |
| UT-MSG-09 | cpu | 終局・手番が白・白が多い | `白の勝ちです（黒 1 - 白 3）`（終局後は考え中にしない） |
| UT-MSG-10 | – | `NAME` | 黒が `黒`、白が `白`。書き換えようとしても変わらない |

- UT-MSG-09 は、白の勝ちの文（素の JS 版のテストにはなかった）と、「終局のとき、CPU の番でも考え中の文にしない」の 2 つを 1 件で確かめる。
  後者を守っているのは **`getMessage` が終局を先に調べる順番**で、`isCpuTurn` の終局の条件ではない（`isCpuTurn` から終局の条件を消しても、このテストは通る）。`isCpuTurn` の終局の条件は UT-M-05 が守る。わざと壊して確かめた。

### 4.3 回帰テスト

写した `game/`、`ai/` のテスト（56 件）も毎回すべて実行し、合格することを確かめる。

---

## 5. 部品の共通ルールとテストの準備（Step 2）

### 5.1 部品の書き方

- 部品は**関数**で書き、props は引数の分割代入で受け取る（例: `function Cell({ row, col, color })`）。どの props を使うかが、1 行目で分かる。
- 1 ファイルに 1 部品。`export default` で公開する（ひな形の `App.jsx` と同じ）。
- **props には、その Step で使うものだけを持たせる。** 後の Step で要るもの（最後の手、裏返り、押されたときの関数）は、その Step で足す（各部品の章の末尾に書く）。
- class 名は素の JS 版と同じ BEM（`ブロック__要素--状態`。例: `stone--black`、`cell--valid`）。見た目は Step 6 で CSS を書くときに決めるので、class 名は今のうちに決めておく。

### 5.2 テストの準備

| ファイル | 内容 | 理由 |
|----------|------|------|
| `src/setupTests.js`（新しく作る） | `@testing-library/jest-dom/vitest` を読み込む。`afterEach` で `cleanup` を呼ぶ | 下の 2 点 |
| `vite.config.js` | `test.setupFiles` に `./src/setupTests.js` を加える | すべてのテストの前に読み込むため |

- **jest-dom**: `toBeDisabled()`（押せない）、`toHaveClass()`（class が付いている）などの確かめ方を足す道具。読みやすいテストになる。
- **`cleanup`**: テストで描いた画面を消す。React Testing Library は、`afterEach` がグローバルにあるときだけ自動で消す。Vitest は初期設定ではグローバルにしないので、自分で呼ぶ。忘れると、前のテストの画面が残って数がずれる。
- セットアップファイルは、写した `src/test/`（変えないフォルダ）には置かない。

### 5.3 部品のテストの書き方

React Testing Library は「**利用者から見えるもの**で探す」ことを勧めている。このリポジトリでも、次の順で探し方を選ぶ。

1. **役割と名前**（`getByRole('button', { name: '3行4列 置けます' })`）: 読み上げソフトに伝わる形で探す。読み上げ用のラベルが正しいことも同時に確かめられる。
2. **class 名**（`container.querySelector('.stone--black')`）: 役割も文字もない飾り（石）だけに使う。

- 1 回で 1 つの観点を確かめる。部品の単体テストでは、props を直接渡して状態を作る（ゲームを進めなくてよい）。

---

## 6. `Stone`（石）

| props | 型 | 意味 |
|-------|----|------|
| `color` | `BLACK` / `WHITE` | 石の色 |

```jsx
<span className="stone stone--black" />   // color が WHITE なら stone--white
```

- 中身のない飾り。読み上げ用の情報は持たない（色は、石を置いた `Cell` のラベルで伝える）。
- 裏返りの動き（`flip`）は Step 6 で足す。

---

## 7. `Cell`（1 マス）

| props | 型 | 意味 |
|-------|----|------|
| `row`、`col` | 0〜7 | 位置 |
| `color` | `EMPTY` / `BLACK` / `WHITE` | そのマスの石 |
| `valid` | boolean | 今の手番で置けるか |

```jsx
<button className="cell cell--valid" aria-label="3行4列 置けます">   // 置けるとき
<button className="cell" aria-label="4行4列 白" disabled>            // 石があるとき
  <Stone color={WHITE} />
</button>
```

**読み上げ用のラベル（`aria-label`）**: 素の JS 版と同じ。位置は人が数える形（1 から数える）にする。

| 状態 | ラベル |
|------|--------|
| 石がある | `4行4列 白`（色は `NAME` で求める） |
| 石がなく、置ける | `3行4列 置けます` |
| 石がなく、置けない | `1行1列` |

- `valid` が `false` のときは `disabled` にする。置けないマスは、押すこともキーボードで選ぶこともできない。
- 置けるときだけ `cell--valid` を付ける（Step 6 で目印の見た目を付ける）。
- **素の JS 版の `data-row`、`data-col` は付けない。** 素の JS 版は盤全体で 1 つのクリックの受け口を持ち（イベントの委譲）、どのマスかを `data-` 属性から読んでいた。React では、マスごとに押されたときの関数を渡せるので（Step 3）、属性で位置を伝える必要がない。
- 押されたときの関数（`onPlay`）は Step 3、最後の手（`last`）は Step 3、裏返り（`flip`）は Step 6 で足す。

---

## 8. `Board`（盤）

| props | 型 | 意味 |
|-------|----|------|
| `board` | `number[][]` | 盤面（`game.board`） |
| `validMoves` | `[row, col][]` | 置けるマス。置けるマスがないとき（終局、CPU が考え中）は空の配列 |

```jsx
<div className="board" role="group" aria-label="盤面">
  {/* 64 個の Cell。1 行目の左から右、2 行目の左から右…の順 */}
</div>
```

- `validMoves` を `"row,col"` の文字列の集まり（`Set`）に直してから、各マスで「置けるか」を調べる（素の JS 版と同じ）。64 マスそれぞれで配列を探し直さずに済む。
- `Cell` の `key` は `` `${row}-${col}` ``（基本設計 4.3）。
- 盤は 2 重の配列なので、`flatMap` で 1 列の `Cell` の並びにする（`<div>` を行ごとに入れない）。Step 6 の CSS で 8 列に並べる。

**役割を `grid` から `group` に変える:** 素の JS 版は `role="grid"`（表のように行と列で操作する部品）にしていた。
しかし `grid` は、中に「行」と「セル」の役割を持つ要素を入れ、矢印キーで動けるようにする決まりがある。素の JS 版はそうなっておらず、読み上げソフトに間違った形を伝えていた。
今回は、まとまりを表すだけの `role="group"` にし、名前（`盤面`）を付ける。見た目と動きは変わらない。

---

## 9. `App`（盤の表示まで）と `main.jsx`

Step 2 では、`game` を持って盤を表示するところまで作る。押しても何も起きない。

```jsx
function App() {
  const [game] = useState(createGame)
  const validMoves = game.status === 'playing' ? getValidMoves(game.board, game.currentPlayer) : []
  return (
    <main className="app">
      <h1 className="title">オセロ</h1>
      <Board board={game.board} validMoves={validMoves} />
    </main>
  )
}
```

- **`useState(createGame)` と、関数そのものを渡す。** `useState(createGame())` と書くと、描き直すたびに `createGame()` が動いて、使われない盤を毎回作る。関数を渡すと、React は最初の 1 回だけ呼ぶ（初期化の関数）。
- `setGame` は、使い始める Step 3 で受け取る。
- `validMoves` は state にせず、描くたびに `game` から計算する（基本設計 2.1）。Step 5 で「CPU が考え中なら空」の条件を足す。
- 全体を `<main>` で囲む。ページの主な内容であることを、読み上げソフトに伝えるため。
- `main.jsx` は Step 6 まで変えない（CSS は Step 6 で読み込む）。Step 2 の確認は自動テストで行い、ブラウザでの見た目は確かめない。

---

## 10. テストの観点（Step 2）

### 10.1 `Stone`（UT-STONE）

| ID | props | 期待結果 |
|----|-------|----------|
| UT-STONE-01 | `color={BLACK}` | `stone` と `stone--black` の class を持つ要素がある |
| UT-STONE-02 | `color={WHITE}` | `stone` と `stone--white` の class を持つ要素がある |

### 10.2 `Cell`（UT-CELL）

| ID | props | 期待結果 |
|----|-------|----------|
| UT-CELL-01 | 空・置けない（0, 0） | ラベル `1行1列`、押せない、石がない、`cell--valid` がない |
| UT-CELL-02 | 空・置ける（2, 3） | ラベル `3行4列 置けます`、押せる、`cell--valid` がある |
| UT-CELL-03 | 白い石（3, 3） | ラベル `4行4列 白`、押せない、白い石がある |
| UT-CELL-04 | 黒い石（7, 7） | ラベル `8行8列 黒`、黒い石がある（右下の端でも 1 から数えた位置になる） |

### 10.3 `Board`（UT-BOARD）

| ID | props | 期待結果 |
|----|-------|----------|
| UT-BOARD-01 | 初期の盤・置けるマスなし | `盤面` という名前のまとまりの中に、ボタンが 64 個ある |
| UT-BOARD-02 | 同上 | 並び順: 1 個目が `1行1列`、8 個目が `1行8列`、9 個目が `2行1列`、64 個目が `8行8列` |
| UT-BOARD-03 | 同上 | 石の数と色: ラベルが `黒` で終わるマスが 2 個、`白` で終わるマスが 2 個 |
| UT-BOARD-04 | 置けるマス 2 つ（(0,0)、(7,7)） | 押せるボタンはその 2 つだけ（ラベル `1行1列 置けます`、`8行8列 置けます`） |

- UT-BOARD-04 は、盤のルールとは関係のない位置を渡す。`Board` が自分で置ける場所を計算せず、渡された `validMoves` だけを使うこと（基本設計 4.2 の決まり 4）を確かめるため。

### 10.4 `App`（IT）

| ID | 操作 | 期待結果 |
|----|------|----------|
| IT-01 | 起動する | 見出し `オセロ`、盤のボタンが 64 個、黒 2 個・白 2 個（ラベルで数える） |
| IT-02 | 起動する | 置けるマスは `3行4列`、`4行3列`、`5行6列`、`6行5列` の 4 つで、押せるボタンはその 4 つだけ |

IT-02 は、`App` が `getValidMoves` で求めた結果を `Board` に正しく渡していることを確かめる（F-05）。

### 10.5 回帰テスト

Step 1 までの 77 件もすべて実行し、合格することを確かめる。

---

## 11. 操作のテストの準備（Step 3）

### 11.1 `user-event` を入れる

クリックを再現するため、`@testing-library/user-event`（開発用の依存）を入れる。

| 道具 | すること | 採否 |
|------|----------|------|
| `fireEvent`（React Testing Library に入っている） | `click` などのイベントを 1 つだけ起こす | 不採用 |
| `user-event` | 本物の利用者と同じ順で、マウスの動き（乗せる、押す、離す、クリック）を起こす。押せないボタンは押せない | **採用** |

利用者から見える形で確かめる方針（5.3）に合うので、`user-event` を使う。

### 11.2 書き方

```jsx
it('…', async () => {
  const user = userEvent.setup()       // テストごとに 1 回作る
  render(<App />)
  await user.click(screen.getByRole('button', { name: '3行4列 置けます' }))
  expect(…)
})
```

- `user.click` は終わるまで待つ必要がある（`async` / `await`）。`await` を忘れると、クリックの前に確かめてしまい、テストが正しく動かない。
- Step 5 で偽のタイマーを使うときは、`userEvent.setup({ advanceTimers: vi.advanceTimersByTime })` とする（`user-event` も内部で時間を待つため）。そのときに詳しく決める。

---

## 12. `ScoreBoard`（石数）

| props | 型 | 意味 |
|-------|----|------|
| `black`、`white` | number | 石の数 |
| `turn` | `BLACK` / `WHITE` / `null` | 手番の色。対局中でなければ `null` |

```jsx
<ul className="score" aria-label="石の数">
  <li className="score__item score__item--black is-turn">   {/* 手番の側に is-turn */}
    <Stone color={BLACK} />黒 <strong>2</strong>
  </li>
  <li className="score__item score__item--white">
    <Stone color={WHITE} />白 <strong>2</strong>
  </li>
</ul>
```

- **リスト（`ul` と `li`）にする。** 黒と白の 2 つの項目が並んだものなので、読み上げソフトに「2 項目のリスト」と伝わる。テストでも役割（`listitem`）で探せる（5.3）。素の JS 版は `div` だった。
- 手番の強調（`is-turn`）は見た目だけ。読み上げソフトには、手番を `Message` で伝える。
- 色の名前は `NAME`、石は `Stone` を使う（基本設計 4.2 の決まり 2「2 か所以上で使う見た目は部品にする」）。

---

## 13. `Message`（メッセージ）

| props | 型 | 意味 |
|-------|----|------|
| `text` | string | 表示する文（`getMessage` の結果） |
| `pass` | boolean | パスがあったか（F-13） |

```jsx
<p className="message message--pass" role="status">白は置ける場所がないのでパスです。黒の番です</p>
```

- `pass` が `true` のときだけ `message--pass` を付ける。目立たせる見た目は Step 6 で作る。
- `role="status"`: 中身が変わると、読み上げソフトが読み上げる（素の JS 版と同じ）。盤を見なくても、手番やパスが伝わる。

---

## 14. `Cell`・`Board` の変更（押す、最後の手）

Step 2 で作った部品に、props を足す。

### 14.1 `Cell`

| 足す props | 型 | 意味 |
|------------|----|------|
| `last` | boolean | 最後に打たれたマスか（F-14） |
| `onPlay` | `(row, col) => void` | 押されたときに呼ぶ関数 |

- 押されたら `onPlay(row, col)` を呼ぶ。`Cell` は自分の位置を知っているので、位置を付けて親に知らせる。
- `last` が `true` なら `cell--last` を付け、ラベルの最後に ` 最後の手` を付ける（例: `3行4列 黒 最後の手`。素の JS 版と同じ）。
- 最後の手のマスには必ず石があり、置けないので、`置けます` と ` 最後の手` が同時に付くことはない。

### 14.2 `Board`

| 足す props | 型 | 意味 |
|------------|----|------|
| `lastMove` | `[row, col]` / `null` | 最後に打たれたマス（`game.lastMove`） |
| `onPlay` | `(row, col) => void` | 各 `Cell` にそのまま渡す |

- 各マスの `last` は、行と列が `lastMove` と同じかで決める。

**名前の付け方:** 部品が受け取る関数は `on〇〇`（`onPlay`）、`App` の中でそれを処理する関数は `handle〇〇`（`handlePlay`）と呼ぶ。
React でよく使われる形で、「呼ばれる側の名前」と「処理する側の名前」が見分けられる。

---

## 15. `App` の変更（石を打つ）

```jsx
const [game, setGame] = useState(createGame)

function handlePlay(row, col) {
  setGame(play(game, row, col))   // 新しい game を作って渡す
}

const { black, white } = countStones(game.board)
const playing = game.status === 'playing'
// …
<ScoreBoard black={black} white={white} turn={playing ? game.currentPlayer : null} />
<Message text={getMessage(game, 'pvp')} pass={playing && game.passed !== null} />
<Board board={game.board} validMoves={validMoves} lastMove={game.lastMove} onPlay={handlePlay} />
```

- **`game` は書き換えず、`play()` が返した新しい `game` を `setGame` に渡す**（L-02）。React は、新しいオブジェクトを受け取ったことで「変わった」と分かり、描き直す。
- `play()` は、置けないマスなら受け取った `game` をそのまま返す。同じオブジェクトを渡すと、React は「変わっていない」と判断して、ふつうは描き直しを省く。もっとも、置けないマスは押せないので、普通は起きない。
- パス（F-08）と終局（F-09）は `play()` の中で決まる。`App` は何もしなくてよい。
- 対戦モードはまだないので、`getMessage` には `'pvp'` を渡す。Step 5 で state の `mode` に変える。
- 並び順は画面設計（基本設計 6 章）どおり: 見出し、`ScoreBoard`、`Message`、`Board`。
- 裏返った石（`flipped`）は、使う Step 6 で state に足す（5.1 の決まりを state にも当てはめる。使わない state を先に作ると、正しく動いているかを確かめられないため）。

---

## 16. テストの観点（Step 3）

### 16.1 `ScoreBoard`（UT-SCORE）

| ID | props | 期待結果 |
|----|-------|----------|
| UT-SCORE-01 | 黒 2・白 2・手番 黒 | `石の数` のリストに 2 項目。1 つ目が `黒 2` で `is-turn` あり、2 つ目が `白 2` で `is-turn` なし |
| UT-SCORE-02 | 黒 4・白 1・手番 白 | `黒 4` は `is-turn` なし、`白 1` は `is-turn` あり |
| UT-SCORE-03 | 黒 13・白 0・手番 なし | どちらも `is-turn` なし |
| UT-SCORE-04 | 同上 | 1 つ目の項目に黒い石、2 つ目に白い石がある |

### 16.2 `Message`（UT-MESSAGE）

| ID | props | 期待結果 |
|----|-------|----------|
| UT-MESSAGE-01 | `text="黒の番です"`、パスなし | 状態の表示（`status`）に `黒の番です`。`message--pass` なし |
| UT-MESSAGE-02 | パスあり | `message--pass` あり |

### 16.3 `Cell`（UT-CELL、追加）

| ID | props・操作 | 期待結果 |
|----|-------------|----------|
| UT-CELL-05 | 白い石、最後の手 | ラベル `4行4列 白 最後の手`、`cell--last` あり |
| UT-CELL-06 | 置ける（2, 3）を押す | `onPlay` が `(2, 3)` で 1 回呼ばれる |
| UT-CELL-07 | 置けない（0, 0）を押す | `onPlay` が呼ばれない |

- `onPlay` には Vitest の偽の関数（`vi.fn()`）を渡す。呼ばれた回数と引数を後から調べられる。
- UT-CELL-01〜04 は `last={false}` を足すだけで、観点は変えない。

### 16.4 `Board`（UT-BOARD、追加）

| ID | props・操作 | 期待結果 |
|----|-------------|----------|
| UT-BOARD-05 | `lastMove=[3, 3]` | `cell--last` が付くのは `4行4列` だけ |
| UT-BOARD-06 | 置けるマス (5, 6) を押す | `onPlay` が `(5, 6)` で呼ばれる（行と列を取り違えていない） |

- UT-BOARD-06 は、行と列が違う値のマスを使う。同じ値（例: (3, 3)）だと、取り違えても気づけないため。

### 16.5 `App`（IT、追加）

| ID | 操作 | 期待結果 |
|----|------|----------|
| IT-03 | 起動する | 石数 `黒 2`・`白 2`、黒の側が強調、メッセージ `黒の番です` |
| IT-04 | `3行4列` を押す | 石数 `黒 4`・`白 1`、白の側が強調、メッセージ `白の番です`。`3行4列 黒 最後の手`、`4行4列 黒`（裏返った） |
| IT-05 | 同上 | 押せるマスは `3行3列`、`3行5列`、`5行3列`（白の置ける場所）の 3 つだけ |
| IT-06 | パスになる 12 手を打つ（下の手順） | メッセージ `黒は置ける場所がないのでパスです。白の番です`、`message--pass` あり、石数 `黒 10`・`白 6` |
| IT-07 | 終局になる 9 手を打つ（下の手順） | メッセージ `黒の勝ちです（黒 13 - 白 0）`、押せるマスがない、どちらも強調なし、`message--pass` なし |

**パスと終局の手順:** 初期状態から、ルールどおりの手を打って作る（テストのためだけの入口を `App` に作らない）。
写した `game/` の関数で、最短の手順を探して決めた。

| 場面 | 手順（ラベルの位置。黒から交互に打つ） |
|------|------------------------------------------|
| パス（12 手） | 3行4列、3行3列、3行2列、2行2列、1行2列、1行1列、5行6列、2行4列、1行4列、1行3列、4行2列、1行5列 |
| 終局（9 手） | 3行4列、3行3列、3行2列、2行4列、1行5列、6行4列、7行4列、3行5列、4行6列 |

- テストでは、手順を順にクリックする関数を用意する。各手は `〇行〇列 置けます` のボタンを探して押すので、手順が途中でルールに合わなくなったら、ボタンが見つからずにすぐ失敗する。
- IT-06 は、パスの文（F-13）、`message--pass`、`play()` のパスの処理（F-08）が、画面までつながっていることを確かめる。

### 16.6 回帰テスト

Step 2 までの 89 件もすべて実行し、合格することを確かめる。

---

## 17. `Controls`（待った、最初から）

| props | 型 | 意味 |
|-------|----|------|
| `canUndo` | boolean | 「待った」を押せるか（履歴があるか） |
| `onUndo` | `() => void` | 「待った」が押されたときに呼ぶ関数 |
| `onRestart` | `() => void` | 「最初から」が押されたときに呼ぶ関数 |

```jsx
<div className="controls">
  <button className="btn" disabled={!canUndo}>待った</button>
  <button className="btn">最初から</button>
</div>
```

- 「最初から」はいつでも押せる（素の JS 版と同じ。対局の最初に押しても、同じ初期状態になるだけ）。
- 対戦モードの選択欄は Step 5 で足す（5.1 の決まり）。
- 押されたことを知らせるだけで、何をするかは `App` が決める（基本設計 4.2 の決まり 5）。

---

## 18. `App` の変更（待った、最初から）

```jsx
function handleUndo() {
  setGame(undoForMode(game, 'pvp'))   // Step 5 で state の mode に変える
}

function handleRestart() {
  setGame(createGame())
}
// …
<Controls canUndo={game.history.length > 0} onUndo={handleUndo} onRestart={handleRestart} />
```

- Step 3 の `handlePlay` と同じ形: **新しい `game` を作って `setGame` に渡す。** `undoForMode` は履歴から取り出した記録で新しいオブジェクトを作り、`createGame` は新しい初期状態を作る。
- 「待った」で戻すと、最後の手（`lastMove`）とパス（`passed`）も、記録された時点の値に戻る（`game.js` が履歴に含めているため）。画面側は何もしなくてよい。
- 終局したあとも「待った」は押せる。戻すと対局中に戻り、続きを打てる（素の JS 版と同じ）。
- 並び順は画面設計（基本設計 6 章）どおり、`Board` の下に置く。

---

## 19. テストの観点（Step 4）

### 19.1 `Controls`（UT-CONTROLS）

| ID | props・操作 | 期待結果 |
|----|-------------|----------|
| UT-CONTROLS-01 | `canUndo={false}` | 「待った」は押せない、「最初から」は押せる |
| UT-CONTROLS-02 | `canUndo={true}` | 「待った」を押せる |
| UT-CONTROLS-03 | 「待った」を押す | `onUndo` が 1 回呼ばれ、`onRestart` は呼ばれない |
| UT-CONTROLS-04 | 「最初から」を押す | `onRestart` が 1 回呼ばれ、`onUndo` は呼ばれない |

- UT-CONTROLS-03、04 は、2 つのボタンの関数を取り違えていないことも確かめる。

### 19.2 `App`（IT、追加）

「初期状態の表示」は、次のすべてが成り立つこととする（テストでは 1 つの関数にまとめる）。
石数 `黒 2`・`白 2`、メッセージ `黒の番です`、押せるマスが IT-02 と同じ 4 つ、`最後の手` の付いたマスがない、「待った」が押せない。

| ID | 操作 | 期待結果 |
|----|------|----------|
| IT-08 | 起動する | 「待った」は押せない、「最初から」は押せる |
| IT-09 | `3行4列` → 待った | 初期状態の表示に戻る |
| IT-10 | `3行4列`、`3行3列` → 待った | 1 手だけ戻る: 石数 `黒 4`・`白 1`、`白の番です`、`3行4列 黒 最後の手` |
| IT-11 | `3行4列` → 最初から | 初期状態の表示に戻る |
| IT-12 | 終局の 9 手（16.5）→ 最初から | 初期状態の表示に戻る（終局からでも、また遊べる） |
| IT-13 | 終局の 9 手 → 待った | 対局中に戻る: 石数 `黒 9`・`白 3`、`黒の番です`、`3行5列 白 最後の手`、押せるマスがある |

- IT-10 は、2人対戦の「待った」が 1 手だけ戻すこと（`undoForMode` に `'pvp'` を渡していること）を確かめる。
- IT-09 と IT-11 は、1 手目のあとなので「待った」と「最初から」の結果が同じ（どちらも初期状態）になる。2 つのボタンの取り違えは、この 2 件では見つけられず、結果が違う場面を使う IT-10、12、13 と UT-CONTROLS-03、04 が見つける。わざと壊して確かめた。
- IT-13 の値は、写した `game/` の関数で終局の手順を打ち、1 手戻して求めた。

### 19.3 回帰テスト

Step 3 までの 105 件もすべて実行し、合格することを確かめる。
