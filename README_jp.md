# gomc-rest-gui

[English README](README.md)

[![Release](https://img.shields.io/github/v/release/Moge800/gomc-rest-gui)](https://github.com/Moge800/gomc-rest-gui/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/Moge800/gomc-rest-gui/ci.yml?branch=main&label=CI)](https://github.com/Moge800/gomc-rest-gui/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Go](https://img.shields.io/badge/Go-1.23%2B-00ADD8?logo=go&logoColor=white)](https://go.dev)
[![Wails](https://img.shields.io/badge/Wails-v2-red)](https://wails.io)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux-lightgrey)](#前提)

三菱 PLC（MC プロトコル 3E/4E）向け REST ゲートウェイ [gomc-rest](https://github.com/Moge800/gomc-rest) の
**簡易デバッグ用 GUI** です。curl やブラウザの代わりに、簡単な画面から gomc-rest の各
エンドポイントを叩けます。GUI は **独立した HTTP クライアント**で、gomc-rest 本体には
一切手を入れません（同梱もしません）。

```
[gomc-rest.exe]  ──HTTP──▶  [gomc-rest-gui.exe]
 PLC と通信(無改造)          GUI で操作・デバッグ
```

- **Wails v2 (Go) + React/TypeScript** で構築。
- 単一 `.exe` で配布でき、**閉域（オフライン）環境で完結**します（OS 標準の WebView を利用）。
- **日本語/英語の両対応 UI**（右上のセレクタで切替）。

![gomc-rest-gui（日本語）](assets/gomc-rest-gui_JP.png)

## 機能

各タブが gomc-rest のエンドポイントに対応します。

| タブ | 内容 |
| --- | --- |
| **接続設定** | gomc-rest の接続先 URL 設定・接続テスト・サーバー設定表示（`readonly` / `enable_remote`）。 |
| **ダッシュボード** | `/health`・`/info`・`/metrics`。自動更新あり（間隔は 0.1〜600 秒で可変）。 |
| **読み取り** | `/read`。ワード/ビット、`dword`/`sint` 対応、自動更新あり。 |
| **書き込み** | `/write`。ワード/ビット値。連続書き込みも可。読み取り専用時は無効。 |
| **ランダム** | `/random-read`・`/random-write`（非連続アドレスの一括読み書き）。 |
| **リモート** | RUN / STOP / PAUSE / LATCH CLEAR / RESET。`-enable-remote` が必要。実行前に確認。 |
| **起動設定** | gomc-rest の起動スクリプトをフォームから生成 — Windows `.bat` / Linux `.sh`。プレビュー・入力検証・保存に対応。接続不要（オフラインで利用可）。 |

gomc-rest のエラーは `code` 別（読み取り専用・混雑・PLC エラー等）に分かりやすいメッセージで表示し、
選択中の言語にローカライズします。

**起動設定**タブでは、フォームから gomc-rest の起動スクリプト（`.bat` / `.sh`）を
プレビュー・入力検証つきで生成できます:

![起動設定タブ（日本語）](assets/gomc-rest-gui_launcher_JP.png)

## 前提

**Windows のみ — Microsoft Edge WebView2 ランタイム**（Windows では本 GUI がこれで画面を描画します）。
Linux では Wails がシステムの WebKit2GTK を使うため、WebView2 は**不要**です。
- **Windows 11**: 標準で同梱 — 対応不要。
- **Windows 10 / Windows Server / クリーンな PC**: 未導入だと「WebView2 が見つからない」エラーで
  起動できないことがあります。その場合はインストールしてください。
- Microsoft のダウンロードページ: <https://developer.microsoft.com/ja-jp/microsoft-edge/webview2/>
- **閉域（オフライン）環境**では、同ページの **Evergreen Standalone Installer（オフライン版）** を
  ネット接続できる PC でダウンロード → 対象 PC にコピーして一度実行してください。

HTTP で到達できる gomc-rest サーバーが起動していること。例:

```powershell
gomc-rest.exe -host 192.168.0.1 -port 5007 -listen :8080
```

書き込み・リモート操作はサーバーの `-readonly` / `-enable-remote` に従います。不可の場合は
該当ボタンが無効になり、理由が表示されます。

## 使い方

1. `gomc-rest.exe` を起動。
2. `gomc-rest-gui.exe` をダブルクリックで起動。
3. 「接続設定」タブで接続先 URL（例 `http://localhost:8080`）を入力し「保存して接続テスト」。
4. 各タブでデバイス読み書き・メトリクス確認・リモート操作を行う。

> 注意: gomc-rest に認証はありません。隔離された FA ネットワークまたは `localhost` でのみ実行してください。

## 開発

前提: Go / Node.js / [Wails CLI](https://wails.io/)。

```powershell
wails dev      # ホットリロード開発起動
wails build    # 配布用ビルド → build/bin/gomc-rest-gui.exe（Windows）
```

Linux ビルド:

```bash
# Linux ビルド依存が必要: gcc, libgtk-3-dev, libwebkit2gtk-4.0-dev
wails build -platform linux/amd64   # → build/bin/gomc-rest-gui
```

- Go バックエンド（gomc-rest クライアント）: `app.go` / `client_*.go`
- React 画面: `frontend/src/`（`App.tsx`、タブ群 `frontend/src/tabs/`）
- 多言語文言: `frontend/src/i18n/`（`ja.ts` / `en.ts`）
- Go の公開メソッドを変えたら `wails generate module` で TS バインディング再生成。

> ウィンドウ/タスクバーのアイコンは `build/appicon.png` から生成されます（ビルド時に `build/windows/icon.ico` を再生成）。

## ライセンス

MIT License — [LICENSE](LICENSE) を参照してください。
