# d002 Implementation Summary

Updated: 2026-06-11

このメモは d002 の文脈だけを整理したものです。別プロジェクトや別アプリの調整内容は含めません。

## 概要

d002 は、同じ文字列を複数フォントで並べて比較するための Logo Font Comparator です。
React + Vite + TypeScript で実装されています。

現在の表示名は `d002` です。
ヘッダー表示と `document.title` も `d002` になっています。

## 現在の確認URL

開発サーバー起動後の確認URL:

```text
http://127.0.0.1:5174/
```

ポートが変わった場合は、Vite が表示するURLを使ってください。

## 起動方法

```bash
npm install
npm run dev
```

ビルド確認:

```bash
npm run build
```

## 実装済み機能

### 基本UI

- 白から薄いグレーを基調にしたミニマルなデザイナー向けUI
- 細い罫線、広めの余白、黒文字、控えめなhover
- ヘッダー左に `F/`
- アプリ名は `d002`
- 右側に `Favorites` / `Preview Mode` / `Export`

### フォント比較

- 初期テキストは `moyaw`
- 入力欄の文字列が全プレビューカードへリアルタイム反映
- 空文字の場合は `moyaw` をfallback表示
- 初期フォントは10件
- 各カードに個別の `font-family` を反映
- フォント名を変更すると対応カードだけ即時反映
- カード左下に並び順番号とフォント名
- カード右上にお気に入り星

### 表示設定

- Font Source: `Local Fonts` / `Google Fonts`
- Font Size: 初期値 `54px`
- Font Size slider: `32` から `120`
- Letter Spacing: `-0.08em` から `0.2em`
- Weight: `300` から `900`
- Case: `Aa` / `AA` / `aa`
- Text Color: 初期値 `#111111`
- Background Color: 初期値 `#FAFAF8`

### Local / Google Fonts

- フォントごとに `source: "local" | "google"` を保持
- Local Font は入力されたフォント名をそのままCSSの `font-family` に渡す
- Google Font は必要時に Google Fonts CSS2 API の `<link>` を動的追加
- 同じGoogle Fontを重複読み込みしないための管理あり
- フォント追加時には、その時点で選択されている source が保存される
- `Google Fonts` 選択時だけ、検索・カテゴリ絞り込み付きのGoogle Fontsカード一覧を表示
- 一覧カード内にはサンプル文字を表示し、候補フォントを先読みして見た目を確認できる
- 候補カードの `Add` を押すと、Google source のフォントとして比較リストへ追加

### フォント追加・削除・並び替え

- 初期10件に加えて、最大20件まで追加可能
- 追加欄には現在の Font Source に応じた `Local` / `Google` ラベル表示
- 各行に source label を表示
- 各行に削除ボタンあり
- 削除するとプレビューカードからも消える
- 削除したフォントがお気に入りの場合、お気に入り状態からも外れる
- ドラッグ操作で並び替え可能
- 並び替え後、プレビューカードの並びも即時反映
- 表示番号は現在の並び順で `01`, `02`, ... に振り直し
- お気に入り状態はフォントの内部 `id` に紐づく

### Favorites

- 初期お気に入りは `01`, `04`, `07`
- 星クリックでお気に入りtoggle
- 現在のヘッダーは `プレビュー / フォント / Light・Dark` に統一
- 旧ヘッダーの `Favorites (n)` / `Preview Mode` / `Export` 表示は削除済み
- 0件の場合は `No favorite fonts yet.` を表示

### フォント管理ページ

- d002用のフォント管理ページを追加
- Local Font Access API対応ブラウザでは、端末内のローカルフォント候補を取得
- 非対応または権限拒否の場合は、アプリを壊さず静かなメッセージを表示
- Google Fonts APIはCloudflare Pages Functionsの `/api/google-fonts` 経由で取得する
- APIキーはフロントエンドへ出さず、Functions側で `GOOGLE_FONTS_API_KEY` から読む
- APIキー未設定時は、内蔵のGoogle Fonts候補へフォールバック
- Google FontsはCSS2 APIの `<link>` を動的追加し、読み込み済みフォント名はSetで重複防止
- フォント候補カードから `比較に追加` で比較リストへ追加可能
- 手入力で Local / Google を選んで比較リストへ追加可能

### Google Fonts API Key の設定

d002でGoogle Fontsの候補一覧をGoogle Fonts Developer APIから取得するには、Cloudflare Pagesの環境変数にAPIキーを設定します。
フロントエンドはGoogle Fonts APIを直接叩かず、内部API `/api/google-fonts` を呼びます。

手順:

1. Google Cloud Console にアクセスする
2. 新しいプロジェクトを作成する、または既存プロジェクトを選択する
3. 「APIとサービス」→「ライブラリ」を開く
4. `Web Fonts Developer API` または `Google Fonts Developer API` を検索する
5. APIを有効化する
6. 「APIとサービス」→「認証情報」を開く
7. 「認証情報を作成」→「APIキー」を選択する
8. 作成されたAPIキーをコピーする
9. Cloudflare Pagesの環境変数、またはローカルの `.env` にAPIキーを設定する
10. 以下のようにAPIキーを設定する

```env
GOOGLE_FONTS_API_KEY=your_api_key_here
```

11. 開発サーバーを再起動する

```bash
npm run dev
```

注意:

- `.env` はGitHubにアップしない
- `.env.example` はGitHubに含めてOK
- Cloudflare Pagesでは `GOOGLE_FONTS_API_KEY` をEnvironment variablesに設定する
- Cloudflare PagesでAPIキーを変更した場合は再デプロイが必要
- 可能ならAPIキーの使用APIをGoogle Fonts Developer APIのみに制限する
- 本番公開時は必要に応じてHTTP referrer制限も検討する
- APIキー未設定時はfetchを実行せず、アプリ内に「Google Fonts APIキーが未設定です」と表示し、内蔵候補へフォールバックする

実装メモ:

- Functionsでは `context.env.GOOGLE_FONTS_API_KEY` でAPIキーを読む
- Google Fonts Developer APIは候補一覧のJSON取得用
- Functions側のエンドポイントは `https://www.googleapis.com/webfonts/v1/webfonts?key=${GOOGLE_FONTS_API_KEY}&sort=popularity`
- フロント側は `fetch("/api/google-fonts")` を呼ぶ
- プレビュー表示用のフォントCSS読み込みは、Developer APIではなくGoogle Fonts CSS2 APIの `<link>` を使う
- CSS2 APIの形式は `https://fonts.googleapis.com/css2?family=${family}:wght@300;400;500;600;700;800;900&display=swap`

Cloudflare Pagesの基本設定:

```text
Root directory: d002
Build command: npm run build
Build output directory: dist
```

このプロジェクトフォルダ自体をリポジトリルートにする場合は、Root directoryは未設定でOK。

### Local Fonts の公開URL上での注意

- Local Fontsは、サーバーへフォントをアップロードする機能ではない
- 公開URLを他の人が開いた場合、その人の端末に入っているフォントが対象になる
- 自分のPCに入っているフォントが友達にも見えるわけではない
- 主にChrome系ブラウザで動作する
- Safariなど一部ブラウザでは対応しない場合がある
- HTTPSのCloudflare Pages公開URL上では、Chrome系ブラウザでLocal Font Access APIの許可ダイアログが出る可能性がある
- 非対応、0件取得、権限拒否時はアプリを壊さず、代表的なLocal候補を表示する

## レスポンシブ対応

### 768px以下

- 1カラム構成
- ヘッダーは60px程度のsticky表示
- `d002` を左側に表示
- ヘッダー右側は `プレビュー / フォント / Light・Dark` 表示
- サイドバーは上部のコントロールパネルとして表示
- `Controls` / `Fonts` は `<details>` で折りたたみ可能
- プレビューカードは1列表示
- プレビュー文字は `clamp()` で大きくなりすぎないよう調整

### スマホ版の Fonts リスト

- 768px以下でも基本は2列表示
- 480px以下でも2列維持
- 360px以下のみ1列fallback
- 各行は番号、フォント名、source label、削除、drag handleを維持
- 横スクロールが出ないように `min-width: 0` とコンパクトな幅設定

## 主要ファイル

```text
src/App.tsx
src/components/Header.tsx
src/components/Sidebar.tsx
src/components/FontListEditor.tsx
src/components/PreviewGrid.tsx
src/components/FontCard.tsx
src/components/FontSourceToggle.tsx
src/components/SegmentedControl.tsx
src/data.ts
src/types.ts
src/utils/fontFamily.ts
src/utils/googleFonts.ts
src/styles.css
```

## 重要な実装メモ

- 状態管理は `useState` 中心
- グローバル状態管理ライブラリは未使用
- ドラッグ並び替えは追加ライブラリなしで実装
- `@dnd-kit` は使っていない
- 現在の依存は React / React DOM / Vite / TypeScript 中心
- 余計なライブラリ追加はしていない

## 次に触る時の注意

- デザインを大きく作り替えず、既存の静かなスイスグリッド調を維持する
- 比較文字のサイズは現在かなり小さめの `54px` 初期値
- フォントリストの並び替えとプレビューの順序は同じ `fonts` 配列に依存
- お気に入りは表示番号ではなくフォントの内部 `id` で管理
- Google Fonts は `font.source === "google"` のものだけ読み込む
- Google Fonts APIキーは `.env` に置き、`.env.example` のみGitHubに含める
- スマホの Fonts リストは2列表示が重要
- Google Fonts API未設定時の候補は `src/data.ts` の `GOOGLE_FONT_OPTIONS` で管理
- d002以外の別プロジェクト文脈はこのメモには含めない
