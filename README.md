# yuu053 のポートフォリオ

ゲームプログラマ yuu053 の制作物と技術記事をまとめたポートフォリオです。SyfEngine と ModelQA の実画面、担当した実装、検証結果を掲載しています。Astro、strict TypeScript、Markdown / MDX から GitHub Pages 用の静的サイトを生成します。背景は全ページで `#000000` に統一しています。

## ページ

| パス | 内容 |
| --- | --- |
| `/` | 自己紹介、代表作と担当内容、描画改善の実測結果、技術記事 |
| `/projects/` | SyfEngineとModelQAの一覧 |
| `/projects/syfengine/`、`/projects/syfengine/ao/` | 実装内容と成果、動作動画、フレーム別 GPU 時間、Sponza の画像比較 |
| `/articles/syfengine-frame/`、`/articles/cortao/` | Playerの描画パイプライン、RenderGraphとJobSystem、CORTAOのHLSLと変更前後の検証 |
| `/articles/depth-wave/`、`/articles/ao-pass-budget/` | 可視性ビットの集約、シーン別の処理時間 |
| `/articles/gtao-tiles/`、`/articles/bistro-play/` | GTAOの共有メモリ、エディターでの提示待ち |
| `/projects/modelqa/` | ModelQAの機能、対応環境、使用技術、配布への導線 |
| `/projects/modelqa/download/` | バージョン選択、配布ファイル、公開日、変更履歴 |
| `/optimization/`、`/research/`、`/comparison/` | カテゴリ別の技術記事 |
| `/articles/` | 全記事、キーワード・カテゴリ・タグでの絞り込み |
| `/search/` | Pagefindによる日本語のサイト内全文検索 |
| `/about/` | プロフィール、開発分野と使用技術、関連する実装例、計測環境 |

## ローカルで開く

Node.js 22.12以降の対応環境で、次を実行します。ActionsはNode.js 22を使います。

```sh
npm ci
npm run check
npm test
npm run build
npm run preview
```

ブラウザで `http://127.0.0.1:4173/` を開きます。ビルドには公開REST APIへ接続できるネットワークが必要です。Windows PowerShellでnpmスクリプトが実行ポリシーの対象になる場合は `npm.cmd` を使えます。

執筆中は `npm run dev` で初回ビルド後にAstroのライブプレビューを開けます。記事の編集は即時反映され、全文検索の索引とリリース一覧は直近のビルド内容を使います。取得済みのリリースJSONを用いる場合は `node build.mjs --release-input <ファイル>` でも検証できます。

プロジェクトサイト形式は `npm run build -- --site-url https://example.github.io/portfolio/` の後、`npm run preview -- --base /portfolio/` を実行し、`http://127.0.0.1:4173/portfolio/` で確認します。`SITE_URL` または `--site-url` のパスはナビ、画像、スクリプト、検索結果、canonical、OGP、sitemapに反映されます。Actionsでは `configure-pages` の公開URLを使います。

## 記事を追加する

`src/content/entries/` にMarkdownまたはMDXを追加します。ファイル名が記事IDになります。以下を `my-note.md` として追加すると、ビルド時に `/articles/my-note/`、記事一覧、カテゴリ、検索索引、サイトマップに反映されます。

```yaml
---
title: 技術記事の表題
summary: 何を、どの条件で調べるか。
abstract: 対象の版、実装上の変更、観測結果と適用範囲。
category: Research
tags: [GPU計測]
published: 2026-11-30
status: 検証中
technologies: [Direct3D 12]
---
```

- 一覧には `summary`、記事の要旨には `abstract` を使います。要旨を省略した場合は `summary` を表示します。本文の第2レベルの見出しから節番号と目次を生成します。
- `category` は `Research`、`Optimization`、`Comparison`、`Articles` から選びます。別のカテゴリからも読める実験は `alsoIn: [Comparison]` のように指定します。本文のURLは一つです。
- `status` は「実測」「設計記録」「技術解説」「検証中」「サンプル」から選びます。計算例や説明用データには図のそばにもその旨を書きます。
- `updated`、`thumbnail: { file, alt }`、`related: [記事ID]`、`github`、`references: [{ title, url }]` を追加できます。画像名は `public/assets/` からの相対パスです。既存URLを引き継ぐ記事のみ `permalink` を指定します。内部リンクは `sitePath()` で公開先のベースパスを付けます。
- 本文には目的・仮説、実装、検証手順、結果、考察と制約を記録します。CPU、GPU、RAM、ドライバ、API、Shader Model、コンパイラと設定、解像度、シーン、ウォームアップ、計測数、集計法、ソースの版を確認できた範囲で添えます。基準機と記事ごとの実測機は個別に管理します。

### 図表とメディア

SyfEngine の制作詳細にある `FramePlot` は `sponza-bistro/frames.csv` からSponzaの4方式、各5組の変更前後を抽出します。トップの `SceneBenchmark` と記事の比較表は `src/lib/scene-times.ts` を共有し、`sponza-bistro/runs.csv` から算出します。シーンの時間にはUIや提示待ちを含めません。

`public/assets/syfengine/` の `gtao-*.csv` は2026年11月30日の検証版 `0c211e71` のタイル寸法、精度、共有方法の比較です。`bistro-play.csv` は12月2日の検証版 `addf1a49` のBistro全景20走行から公開用の数値を抜粋しました。`BistroComparison` と記事の表には `src/lib/bistro.ts` で集計した同じ値を使います。看板だけを使った照明実験とは分けて集計します。

| 用途 | 実装と掲載例 |
| --- | --- |
| 実測グラフ | `BenchmarkChart` はゼロ起点の棒、`PointPlot` は折れ線・散布図・ヒストグラム、`StackedBars` はパス内訳、`Heatmap` は値を併記した行列。入力例は `ao-pass-budget.mdx` と `AoDistributions.astro`。 |
| 計測・比較 | `HardwareSpec` と `ComparisonTable`。横長の計測表には `MeasurementTable` を使い、スクロール中も項目名を表示します。 |
| 画像・動画 | `ImageComparison` はキーボード対応の境界スライダー、原寸リンク、JS無効時の並列画像を提供します。`VideoPlayer` はネイティブ再生コントロールとWebVTT字幕に対応します。 |
| 処理と依存関係 | `ArchitectureDiagram` は工程と入力元をつなぎます。`Timeline` は共通の時間軸上の区間を表示します。例はModelQAの設計記録とGPUタイムスタンプの記事。 |
| 数式・コード | MDXのMathMLと、言語名付きコードフェンスをビルド時に処理するShikiを使用。例は `gpu-timestamps.mdx`。 |

Sponzaの元計測は `public/assets/sponza-ao/runs.csv` と `frames.csv` です。GPUはRadeon RX 7700 XT。各回の代表値はウォームアップ後の76フレームの中央値で、方式の代表値には5回の中央値の中央値を使います。RTX 4050 Laptop を使う今後の検証環境はプロフィールに記載しています。

同じフォルダーの `eight-runs.csv` は別に実施した8回の方式比較、`cortao-revisions.csv` はCORTAOのシェーダー変更前後の記録です。GTAOの輪郭を検証したPNGと評価範囲のマスクは `gtao-halo-samples.zip` に収録しました。SponzaとBistroの50走行は `public/assets/sponza-bistro/`、エディターでのカメラ移動は `public/assets/syfengine/editor-camera-runs.csv` にあります。各記事の集計は実験ごとの実行条件に合わせています。

## ModelQAの配布情報

バージョン選択欄と変更履歴は [公開リポジトリの GitHub Releases](https://github.com/yuu053/ModelQA/releases) から取得します。2.2.0の配布ZIPには `ModelQA.exe`、`ModelQA.pak`、`README.html` が含まれます。3.0.0の変更点はダウンロードページにも掲載し、[v3.0.0 のプレリリース](https://github.com/yuu053/ModelQA/releases/tag/v3.0.0) に添付した単体EXEを一覧から取得できます。2.6.0のプレリリースには単体で起動できる `ModelQA.exe` が添付されています。各バージョンの起動方法はリリース本文の「使い方」に記載します。

ビルド時に公開REST APIから1ページ最大100件で全ページを取得し、下書きを除きます。GitHubが指定した最新の安定版を初期選択します。指定が取得できないときは公開日が最新の安定版、安定版がないときは最新のプレリリースを選びます。変更履歴はテキストとして取り込み、「変更点」「使い方」などの見出しと箇条書きを整形して表示します。原文は各GitHub Releaseから開けます。

配布リンクには、製品設定のファイル名規則に合うアップロード済みの添付物だけを採用します。単体の `ModelQA.exe` は製品設定で指定したタグに限って配布候補に加えます。GitHubが自動生成したソースアーカイブと添付されたソースZIPは除きます。古いリリースに別の命名規則がある場合は、配布物を確認して `downloads.packages` にその規則と対応環境を追加します。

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

1. `src/data.mjs` の `products` に固有の `slug` と、担当内容、技術、対応環境、機能を登録します。トップと制作物一覧には `summary`、詳細には `description` を表示します。GitHubリポジトリは `owner/repository` 形式です。製品画像があれば `public/assets/` に置き、`image` にファイル名、代替テキスト、キャプション、サイズを設定します。
2. 配布がある場合は `downloads.packages` に対象ファイル名の正規表現（フラグは `g` や `y` を使わない）と対応環境を登録します。配布がない場合は `downloads` を省略します。リポジトリが未確定なら `repository: null` にできます。
3. 制作物名を記事の `tags` に加えると、本文の末尾から制作詳細へ移動できます。`npm run build` を実行するとトップ、制作物一覧、製品詳細、および設定されたダウンロードページが生成されます。

プロフィールとGitHubプロフィールリンクは同じファイルの `profile` で更新します。ModelQAの技術と機能は開発元のREADMEに基づいています。製品の主画像はModelQA 2.2のアニメーション画面です。検査手順にはマテリアル画面の開発検証キャプチャ（`out/validator-ui-smoke/ui-diagnostics/dpi-96.bmp`）も使っています。公開配布リポジトリにはソース一式やModelQA本体のOSSライセンス表記が確認できないため、製品ページでOSSライセンスは断定していません。

## GitHub Pagesで公開する

1. 承認された公開用リポジトリに、このフォルダーのソースを配置します。アカウントのトップサイトにする場合は、アカウント名に対応する `<account>.github.io` リポジトリを使います。プロジェクトサイトでも同じ構成を使えます。
2. **Settings → Pages → Build and deployment → Source** を **GitHub Actions** に設定します。
3. 既定ブランチへの反映または手動実行後に、ActionsとPagesの表示URLを確認します。ビルド対象は `dist/` です。Actionsのビルドは内容とPages設定の読み取り、デプロイ用ジョブはPagesとOIDCの書き込み権限を使います。

成果物のZIPを静的HTTPサーバーに展開して閲覧することもできます。最新版のRelease一覧を含めるため、正式公開にはActionsでの再ビルドを使用してください。公開後は、実際のRelease資産を含む複数バージョンが公開された時点で、配布ファイルの取得まで確認してください。

[GitHub Pagesのカスタムワークフロー](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## ファイル構成

- `src/pages/`、`src/layouts/` — 静的ルート、ナビゲーション、メタ情報、記事レイアウト
- `src/content.config.ts`、`src/content/entries/` — 型付きメタデータと記事本文
- `src/components/`、`src/lib/` — MDXで使う図表とCSV集計
- `build.mjs` — Astroビルド、配布情報、sitemap、Pagefind索引の生成
- `src/data.mjs` — プロフィールと製品データ
- `src/releases.mjs` — GitHub APIの取得と配布物の選別
- `public/assets/` — CSSのデザイントークン、画像、計測データ、バージョン選択とURL検証
- `scripts/preview.mjs`、`test/releases.test.mjs` — ローカルサーバーと回帰検証
- `.github/workflows/pages.yml` — 定期取得・ビルド・Pagesへのデプロイ

## ビルド依存とライセンス

直接依存は `package.json` で固定し、推移依存のバージョン、取得先、ハッシュ、ライセンスは `package-lock.json` で管理します。Astro 6.4.8、@astrojs/mdx 5.0.6、@astrojs/check 0.9.12、Pagefind 1.6.0、Astroが使用するShikiはMIT、TypeScript 5.9.3はApache-2.0です。モデルと環境マップの作者・配布元はSponzaの記事末尾に記載しています。

Pagefind 1.6.0のNode型定義は `includeCharacters` を文字列配列としていますが、同梱の索引バイナリは文字列を受け取ります。`build.mjs` は `"+"` を渡し、`C++` を検索語として保持します。
