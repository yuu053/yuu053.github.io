# yuu053 開発者ポートフォリオ

GitHub Pagesで公開する日本語のポートフォリオと製品サイトです。Node.js 22の標準機能でHTMLとリリース一覧を生成します。配信には静的なHTML、CSS、JavaScript、画像、JSONだけを使います。npmパッケージのインストールと外部バックエンドは不要です。

## ページ

| パス | 内容 |
| --- | --- |
| `/` | 自己紹介、代表製品、技術スタック、GitHubプロフィール |
| `/projects/` | 公開製品の一覧 |
| `/projects/modelqa/` | ModelQAの機能、対応環境、使用技術、配布への導線 |
| `/projects/modelqa/download/` | バージョン選択、配布ファイル、公開日、変更履歴 |
| `/about/` | 技術領域と制作方針 |

## ローカルで開く

Node.js 22を用意し、このREADMEがあるフォルダーで実行します。

```sh
npm test
npm run build
npm run preview
```

ブラウザで `http://127.0.0.1:4173/` を開きます。ビルドには公開REST APIへ接続できるネットワークが必要です。Windows PowerShellでnpmスクリプトが実行ポリシーの対象になる場合は `npm.cmd` を使えます。

プロジェクトサイト形式をローカルで確認する場合は `npm run preview -- --base /portfolio/` を実行し、`http://127.0.0.1:4173/portfolio/` を開きます。すべての内部リンク、画像、スクリプトはページからの相対URLです。`SITE_URL` または `--site-url` を指定した場合は、canonical、Open Graphの絶対URL、sitemapにも公開先のパスを反映します。Actionsではこの値を `configure-pages` から受け取ります。

## ModelQAの配布情報

正本は [公開リポジトリの GitHub Releases](https://github.com/yuu053/ModelQA/releases) です。公開リポジトリの `main` には配布フォルダーがあります。バージョン別の配布を始めるには、ModelQAのリポジトリでReleaseを公開し、ビルド済みのZIPをReleaseに添付します。現行のパッケージスクリプトは `ModelQA-<バージョン>-Windows-x64.zip` を生成します。ZIPには `ModelQA.exe`、`ModelQA.pak`、`README.html` を含めます。

ビルド時に公開REST APIから1ページ最大100件で全ページを取得し、下書きを除きます。GitHubが指定した最新の安定版を初期選択します。指定が取得できないときは公開日が最新の安定版、安定版がないときは最新のプレリリースを選びます。変更履歴は改行を保ったテキストで表示し、書式付きの原文へはGitHubの各Releaseページからアクセスできます。

配布リンクには、製品設定のファイル名規則に合うアップロード済みの添付物だけを採用します。GitHubが自動生成したソースアーカイブ、添付されたソースZIP、単体の `ModelQA.exe` はアプリ一式として案内しません。古いリリースに別の命名規則がある場合は、配布物を確認して `downloads.packages` にその規則と対応環境を追加します。

### 取得方式の比較

| 項目 | 閲覧時に公開APIへ直接アクセス | Actionsで取得し静的JSONを配信（採用） |
| --- | --- | --- |
| レート制限・キャッシュ | 未認証では送信元IPごとに毎時60リクエスト。利用者ごとに通信が発生 | 制限を受けるのはビルド時の取得のみ。閲覧側はPagesのキャッシュを利用 |
| 通信エラー | 閲覧時のAPI障害が画面に直接影響 | ビルドが失敗し、公開済みサイトを維持。JSONが届かない場合は画面に再試行を表示 |
| 新しいRelease・過去版 | 画面を開いた時点で一覧を全ページ取得 | 定期または手動実行の成功後に全ページのスナップショットを反映 |
| 運用コスト・権限 | 定期ジョブは不要。長い履歴ほど閲覧側で通信が増える | サイト側のワークフロー1本で再生成と公開を担当。Release取得用トークンやリポジトリ間の連携設定は不要 |

定期実行は4時間ごとの17分（UTC）で、既定ブランチへのpushでも更新します。ModelQAのRelease公開後、次に成功したデプロイとPagesキャッシュの更新で反映されます。待たずに更新する場合は、サイトリポジトリの **Actions → GitHub Pages → Run workflow** から既定ブランチで実行します。別リポジトリのRelease公開イベントはこのジョブを直接起動しません。GitHub側のスケジュール遅延や、公開リポジトリで60日間活動がない場合の定期実行の無効化に注意してください。取得エラーはActionsの失敗として記録されます。

[GitHub Releases REST API](https://docs.github.com/en/rest/releases/releases) · [レート制限](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) · [定期実行](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

## 製品を追加する

1. `src/data.mjs` の `products` に固有の `slug` と、確認できた概要、技術、対応環境、機能を登録します。GitHubリポジトリは `owner/repository` 形式です。製品画像があれば `src/assets/` に置き、`image` にファイル名、代替テキスト、キャプション、サイズを設定します。
2. 配布がある場合は `downloads.packages` に対象ファイル名の正規表現（フラグは `g` や `y` を使わない）と対応環境を登録します。配布がない場合は `downloads` を省略します。リポジトリが未確定なら `repository: null` にできます。
3. `npm run build` を実行するとHome、Projects、製品詳細、および設定されたダウンロードページが生成されます。

プロフィールとGitHubプロフィールリンクは同じファイルの `profile` で更新します。ModelQAの技術と機能は開発元のREADMEに基づいています。製品の主画像はModelQA 2.2のアニメーション画面です。検査手順にはマテリアル画面の開発検証キャプチャ（`out/validator-ui-smoke/ui-diagnostics/dpi-96.bmp`）も使っています。公開配布リポジトリにはソース一式やModelQA本体のOSSライセンス表記が確認できないため、製品ページでOSSライセンスは断定していません。

## GitHub Pagesで公開する

1. 承認された公開用リポジトリに、このフォルダーのソースを配置します。アカウントのトップサイトにする場合は、アカウント名に対応する `<account>.github.io` リポジトリを使います。プロジェクトサイトでも同じ構成を使えます。
2. **Settings → Pages → Build and deployment → Source** を **GitHub Actions** に設定します。
3. 既定ブランチへの反映または手動実行後に、ActionsとPagesの表示URLを確認します。ビルド対象は `dist/` です。Actionsのビルドは内容とPages設定の読み取り、デプロイ用ジョブはPagesとOIDCの書き込み権限を使います。

成果物のZIPを静的HTTPサーバーに展開して閲覧することもできます。最新版のRelease一覧を含めるため、正式公開にはActionsでの再ビルドを使用してください。公開後は、実際のRelease資産を含む複数バージョンが公開された時点で、配布ファイルの取得まで確認してください。

[GitHub Pagesのカスタムワークフロー](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## ファイル構成

- `build.mjs`、`src/pages.mjs` — HTML、スナップショット、sitemapを生成
- `src/data.mjs` — プロフィールと製品データ
- `src/releases.mjs` — GitHub APIの取得と配布物の選別
- `src/assets/` — 共通スタイル、画像、バージョン選択とURL検証
- `scripts/preview.mjs`、`test/releases.test.mjs` — ローカルサーバーと回帰検証
- `.github/workflows/pages.yml` — 定期取得・ビルド・Pagesへのデプロイ
