export const profile = {
  handle: "yuu053",
  github: "https://github.com/yuu053",
  roles: ["Software Engineer", "GameEngine Programmer", "Open Source Developer"],
  headline: "C++とDirectX 12で、3Dツールと描画基盤を制作しています",
  introduction: "ゲームエンジンとグラフィックスを中心に、3Dアセットを扱う開発者向けツールを制作しています。",
  technologies: ["C++20", "DirectX 12", "HLSL"],
  fields: [
    { name: "グラフィックスプログラミング", description: "DirectX 12 と HLSL を使ったリアルタイムレンダリング。" },
    { name: "ゲームエンジン開発", description: "C++20 による描画基盤と、制作に使う機能の実装。" },
    { name: "開発者向けツール", description: "3Dアセットの表示、検査、レポート作成を支援するツールの制作。" },
  ],
};

export const products = [
  {
    slug: "modelqa",
    name: "ModelQA",
    category: "3Dモデル検証ツール",
    repository: "yuu053/ModelQA",
    description: "FBX・glTF・GLBの見た目とデータを一つの画面で確認できる、Windows向けの3Dモデル検証ツールです。",
    platform: "Windows 10 / 11（64-bit）",
    requirements: "DirectX 12対応GPU、メモリ8 GB以上",
    technologies: ["C++20", "DirectX 12", "HLSL"],
    image: {
      file: "modelqa-screenshot.png",
      alt: "骨格付きの人型モデルを表示したModelQA。右にアニメーション設定、下にキーフレームのタイムライン。",
      caption: "ModelQA 2.2のアニメーション画面",
      width: 1919,
      height: 1026,
      preview: { file: "modelqa-preview.jpg", width: 1120, height: 599 },
    },
    development: {
      scope: "モデルの読み込みとプレビュー、DirectX 12による描画、アニメーション編集、glTF／GLBの書き出しに携わりました。",
      history: "Git履歴で確認できる期間は2026年7月から11月です。",
      dependencies: "ワークスペース、描画、プレビュー、検証結果の統合を実装しました。FBXの読み込みにはAssimpとufbx、glTFの処理にはtinygltf、独立した形式検証にはKhronos glTF Validator、GUIにはDear ImGuiを使っています。",
      decisions: [
        { name: "巨大なFBXの表示と検査を分ける", description: "全体形状や向きを先に確認できるよう、表示用の形状を縮約します。診断は隔離したWorkerに元データを渡して行い、計算量の上限に達した項目は未完了と表示します。" },
        { name: "接線が欠けた素材でも法線マップを確認する", description: "接線がないモデルではUVから表示用の基底を求めます。UVが退化して基底を作れない箇所は元の法線に戻し、不完全な入力の影響をその箇所に留めます。" },
        { name: "書き出しに失敗しても元のデータを保護する", description: "glTF／GLBのマテリアルを上書きするときは、一時出力を検証してから元ファイルと置き換え、バックアップを作ります。FBXは別名エクスポートで扱います。" },
      ],
      verification: "開発中のデスクトップUI検証では、Radeon RX 7700 XT、1920×1061、96 DPIで、プレビュー表示、操作領域の欠けがないこと、直前のモデル表示の保持を記録しました。検証全体は未合格で、公開版2.2.0のGPU適格性や性能を示す結果は未掲載です。公開版ZIPは配布URLから取得し、同梱物とSHA-256を照合しました。",
      guide: "https://github.com/yuu053/ModelQA/blob/04371c1bbe430182fd9ed1ed8d4ec682eac6af2c/README.html",
      workflowImage: {
        file: "modelqa-import.jpg",
        width: 1120,
        height: 630,
        alt: "ModelQAに三角形のglTFを読み込んだ検証画面。左にモデルのプレビュー、右にマテリアルとUVビュー。",
        caption: "開発検証時の実画面 · glTFの読み込み",
      },
      workflow: [
        "FBX・glTF・GLBを開き、モデルの向きや材質をビューポートで確認します。",
        "Issue QAで重要度、検出理由、対象箇所を確認します。",
        "検証結果をHTML、JSON、Markdownのいずれかに出力して共有します。",
      ],
    },
    features: [
      { name: "モデルと材質の確認", description: "FBX、glTF、GLBを開き、PBR材質やテクスチャ、UV、アニメーションを用途別の画面で確認できます。" },
      { name: "品質Issueの検査", description: "メッシュ、法線、接線、UV、Skinなどを検査し、重要度や該当箇所、修正ヒントを表示します。" },
      { name: "検証結果の共有", description: "検証結果をHTML、JSON、Markdownのレポートやスクリーンショットとして保存できます。" },
    ],
    downloads: {
      packages: [
        { platform: "Windows x64", name: /^ModelQA-[\w.+-]+-Windows-x64\.zip$/i },
      ],
      instructions: "ZIPを展開し、同梱のREADME.htmlを確認してください。ModelQA.exeとModelQA.pakは同じフォルダーに置きます。",
    },
  },
];
