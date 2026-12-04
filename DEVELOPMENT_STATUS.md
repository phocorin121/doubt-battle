# 開発状況 / 2026-12-05

## 現在の作業
feature/web-prototype-v1 の単一端末Web試作品をGitHub Pagesで公開する設定を追加した。公開先は `https://phocorin121.github.io/doubt-battle/`。実際の公開可否と操作確認の結果は、デプロイ完了後にここへ追記する。

## 実装されたソース
- React + TypeScript + Vite 構成
- 3〜6人の人数/名前選択、48枚のシャッフルと配布
- カード/相手/宣言選択、手札を隠す交代画面
- 本当・嘘の判定、公開カード、次ターン処理
- 手札0処理、同じキャラクター3枚で終了、引き分け
- ゲームロジックの単体テスト
- GitHub Actions設定
- GitHub Pages用のビルド・テスト・デプロイ設定（`deploy-pages.yml`）

## 未実装
- アメリカンコミック風のキャラクター実画像（現在絵文字仮素材）
- QRコード、複数端末、Firebase/オンライン同期、Android/AdMob
- 多言語対応、Android標準Sharesheet
- 外部端末での実操作確認

## 公開状況と既知の制約
- GitHub Pages用ワークフローを `feature/web-prototype-v1` に追加済み。
- 2026-12-05時点で、Pagesサイトの作成時にGitHubが `Resource not accessible by integration` を返している。これはゲームのビルド失敗ではなく、リポジトリ設定またはGitHub Pagesの利用権限による制約。
- 所有者が GitHub のリポジトリ画面で **Settings → Pages → Build and deployment → Source: GitHub Actions** を有効にした後、Pagesワークフローを再実行する必要がある。非公開リポジトリでPagesを利用できないプランの場合は、リポジトリを公開するか、外部ホスティング（Cloudflare Pages / Netlify / Vercelなど）への接続が別途必要。
- この制約のため公開URLの実機操作確認は未実施。URL候補は `https://phocorin121.github.io/doubt-battle/`。

## テスト
GitHub Actions（Pagesデプロイ試行コミット `0f932a0`）でゲームロジックの単体テスト **12件成功・0件失敗**、Web版の `npm run build` **成功** を確認。Pages用ワークフローも依存関係の取得・テスト・ビルドまでは成功し、Pagesサイト作成の権限不足で停止した。実際の複数人操作・実機ブラウザ・画像の組み込みは未検証。CI: https://github.com/phocorin121/doubt-battle/actions/runs/47387087061

## 次に行う作業
所有者がPagesを有効化した後にPagesワークフローを再実行し、公開URLでゲーム進行を一通り操作確認する。続いてカード画像を個別に組み込む。

## 引き継ぎ時
1. README.md / CODEX_TASK.md / このファイルを読む
2. branch、PR、CIの最新状態を確認
3. 実装を壊さずテスト結果と残作業を更新

## GitHub保存先
- リポジトリ: https://github.com/phocorin121/doubt-battle
- ブランチ: feature/web-prototype-v1
- Draft PR: https://github.com/phocorin121/doubt-battle/pull/1
- mainへのマージは未実施。承認後に対応
