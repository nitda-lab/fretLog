# FretLog

弾き語り（ギター弾き語り）のための曲管理・カポ提案アプリです。

## ダウンロード

**[→ 最新リリースをダウンロード](https://github.com/nitda-lab/fretLog/releases/latest)**

Windows 用インストーラー（`.exe`）をダウンロードしてインストールしてください。

## 機能

### 🎸 曲管理
- UFretのURLを入力するだけで曲タイトル・アーティスト・原曲キーを自動取得
- 追加順 / 演奏回数順でソート
- アーティスト名での絞り込み

### 🎵 音域推定・カポ提案
- 歌いやすい曲に「楽に歌える」「高い声で歌える」ラベルを付けると音域を自動推定
- 推定した音域をもとに、任意の曲のカポ0〜9を評価してベストなカポを提案
- お気に入りのカポ位置を保存できる

### 📋 演奏履歴
- 「UFretで開く」をクリックするたびに演奏日時を自動記録
- 演奏回数をカードに表示
- 日付で絞り込み

## 技術スタック

| 用途 | 技術 |
|------|------|
| デスクトップフレームワーク | [Electron](https://www.electronjs.org/) |
| ビルドツール | [electron-vite](https://electron-vite.org/) |
| UI | React + TypeScript + Tailwind CSS |
| スクレイピング | axios + cheerio |
| データ保存 | ローカルJSONファイル（`userData/store.json`） |

## 開発

```bash
# 依存関係のインストール（bunを使用）
bun install

# 開発サーバー起動
bun run dev

# プロダクションビルド
bun run build
```

> **Note:** [Bun](https://bun.sh/) が必要です。

## データ保存先

`%APPDATA%\fret-log\store.json`

## ライセンス

MIT
