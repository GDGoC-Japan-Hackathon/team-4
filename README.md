# team-4

ハッカソンチーム4の Web アプリ（Next.js）です。

## 実行ディレクトリ

コマンドは **この README があるディレクトリ（プロジェクトルート）** で実行します。

- 例: `/Users/tomo/Desktop/gitクローン/team-4`

## セットアップ

```bash
npm install
```

## 開発サーバー起動

このリポジトリの `package.json` には `web` スクリプトがありません。
そのため、開発起動は以下を使ってください。

```bash
npm run dev
```

起動後は通常 `http://localhost:9002` にアクセスします。

## よく使うコマンド

```bash
npm run dev        # 開発サーバー起動
npm run build      # 本番ビルド
npm run start      # 本番起動
npm run lint       # ESLint
npm run typecheck  # TypeScript型チェック
npm run pdf        # PDF変換スクリプト
```

## 補足

- もし `npm run web` を使いたい場合は、`package.json` の `scripts` に `web` を追加する必要があります。