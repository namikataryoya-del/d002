# d002

d002 is a minimal logo font comparison tool for reviewing the same text across multiple fonts.
It is designed for quiet, practical logo production work with a light Swiss-grid inspired interface.

## Tech Stack

- Vite
- React
- TypeScript

## Getting Started

Install dependencies:

```bash
npm install
```

Start the local development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Google Fonts API

d002では、Google Fontsの候補一覧取得にCloudflare Pages Functionsを使います。

フロントエンドからGoogle Fonts APIを直接叩かず、以下の内部APIを呼びます。

```text
/api/google-fonts
```

Cloudflare Pages側には、環境変数として以下を設定してください。

```text
GOOGLE_FONTS_API_KEY
```

この値には、Google Fonts Developer APIのAPIキーを入れます。APIキーはGitHubに上げないでください。

### 手順

1. Google Cloud Console にアクセスする
2. 新しいプロジェクトを作成する、または既存プロジェクトを選択する
3. 「APIとサービス」→「ライブラリ」を開く
4. `Web Fonts Developer API` または `Google Fonts Developer API` を検索する
5. APIを有効化する
6. 「APIとサービス」→「認証情報」を開く
7. 「認証情報を作成」→「APIキー」を選択する
8. 作成されたAPIキーをコピーする
9. Cloudflare Pages の環境変数、またはローカルの `.env` にAPIキーを設定する
10. 以下のようにAPIキーを設定する

```env
GOOGLE_FONTS_API_KEY=your_api_key_here
```

11. 開発サーバーを再起動する

```bash
npm run dev
```

### 注意

- `.env` はGitHubにアップしないでください
- `.env.example` はGitHubに含めてOKです
- APIキーを作成したら、可能なら使用APIをGoogle Fonts Developer APIのみに制限してください
- 本番公開する場合は、必要に応じてHTTP referrer制限も検討してください

### 実装メモ

Google Fonts Developer APIは、Cloudflare Pages Functions内で候補一覧の取得にだけ使います。

```ts
const endpoint = `https://www.googleapis.com/webfonts/v1/webfonts?key=${GOOGLE_FONTS_API_KEY}&sort=popularity`
```

フロント側は次の内部APIを呼びます。

```ts
fetch("/api/google-fonts")
```

実際にプレビューでフォントを表示するCSS読み込みは、これまで通りGoogle Fonts CSS2 APIの`link`を使います。

```ts
const href = `https://fonts.googleapis.com/css2?family=${family}:wght@300;400;500;600;700;800;900&display=swap`
```

Without an API key, d002 shows an API key notice and falls back to a small built-in Google Fonts candidate list.

## Cloudflare Pages での環境変数設定

Google Fonts APIを使う場合は、Cloudflare Pages側で環境変数を設定します。

### 手順

1. Cloudflare Dashboard を開く
2. Pages から対象プロジェクトを選択
3. Settings を開く
4. Environment variables を開く
5. Production / Preview の両方、または必要な環境に以下を追加する

Name:

```text
GOOGLE_FONTS_API_KEY
```

Value:

```text
自分のGoogle Fonts APIキー
```

6. 保存する
7. 再デプロイする

### 注意

- `.env` はGitHubに上げない
- APIキーはCloudflare Pagesの環境変数に設定する
- APIキーを変更した場合は再デプロイが必要

### Cloudflare Pages のビルド設定

リポジトリ直下に `d002/` がある構成なら:

```text
Root directory: d002
Build command: npm run build
Build output directory: dist
```

このプロジェクトフォルダ自体をリポジトリルートにする場合は、Root directoryは未設定でOKです。

## Local Fonts について

Local Fonts機能は、ブラウザが対応している場合に、その端末内にインストールされているフォントを読み込む機能です。

- 自分のPCに入っているフォントを他の人へ共有する機能ではありません
- 公開URLを他の人が開いた場合、その人の端末に入っているフォントが対象になります
- 主にChrome系ブラウザで動作します
- Safariなど一部ブラウザでは対応していない場合があります
- 初回利用時にブラウザの許可ダイアログが表示されます
- 許可しない場合や非対応ブラウザでは、代表的なLocal候補を表示します
- 比較画面のフォントリストでは、フォント名を直接編集してLocal Font名を指定できます

## Netlify

Use these settings when connecting the GitHub repository to Netlify:

```text
Build command: npm run build
Publish directory: dist
```

The same settings are also included in `netlify.toml`.

## Main Features

- Compare one text string across multiple font preview cards
- Edit the comparison text in real time
- Manage Local Fonts and Google Fonts
- Add Google Fonts from a searchable card-style font library with live samples
- Add up to 20 fonts
- Delete fonts from the comparison list
- Drag and reorder fonts
- Keep favorites and filter to favorites only
- Adjust font size, letter spacing, weight, case, text color, and background color
- Preview Mode for focused review and screenshots
- Export through browser print
- Responsive mobile layout
- Mobile font list keeps a compact 2-column layout, with a 1-column fallback below 360px

## Project Structure

```text
d002/
  package.json
  package-lock.json
  index.html
  src/
    App.tsx
    components/
    data.ts
    types.ts
    utils/
    styles.css
  vite.config.ts
  tsconfig.json
  tsconfig.app.json
  tsconfig.node.json
  README.md
  .env.example
  .gitignore
  netlify.toml
  d002_implementation_summary.md
```

## Notes For Future Edits

- Keep the existing quiet monochrome design tone.
- The current default font size is intentionally compact at `54px`.
- Font order and preview card order both come from the same `fonts` state array.
- Favorites are tied to each font item's internal `id`, not the displayed order number.
- Google Fonts are loaded only for items with `source: "google"`.
- The Google Fonts library appears only when `Google Fonts` is selected as the current source.
- Avoid adding heavy libraries unless the feature clearly needs them.
