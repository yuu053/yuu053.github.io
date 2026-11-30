export const profile = {
  handle: "yuu053",
  github: "https://github.com/yuu053",
  roles: ["ゲームエンジンプログラマ", "ソフトウェアエンジニア", "オープンソース開発"],
  headline: "C++とDirect3D 12で描画基盤と3Dツールを開発しています",
  introduction: "ゲームプログラマのyuu053です。自作ゲームエンジンSyfEngineの描画基盤と、3Dモデルの表示・検査に使うModelQAを開発しています。",
  technologies: ["C++20", "Direct3D 12", "HLSL"],
  fields: [
    { name: "グラフィックスプログラミング", description: "Direct3D 12とHLSLでリアルタイムの描画処理を実装し、パスごとのGPU時間を測っています。" },
    { name: "ゲームエンジン開発", description: "C++20で描画基盤を開発し、エディターからシーンを描画・検証できるようにしています。" },
    { name: "開発者向けツール", description: "3Dアセットを表示し、検査で見つかった問題をモデル上で確認してレポートに残すツールを作っています。" },
  ],
};

export const products = [
  {
    slug: "modelqa",
    name: "ModelQA",
    category: "3Dモデル検証ツール",
    repository: "yuu053/ModelQA",
    description: "FBX・glTF・GLBを読み込み、モデルの見た目と、メッシュや材質の検査結果を同じ画面で確認できるWindows向けツールです。",
    platform: "Windows 10 / 11（64-bit）",
    requirements: "DirectX 12対応GPU、メモリ8 GB以上",
    technologies: ["C++20", "Direct3D 12", "HLSL"],
    image: {
      file: "modelqa-screenshot.png",
      alt: "骨格付きの人型モデルを表示したModelQA。右にアニメーション設定、下にキーフレームのタイムライン。",
      caption: "ModelQA 2.2のアニメーション画面",
      width: 1919,
      height: 1026,
      preview: { file: "modelqa-preview.jpg", width: 1120, height: 599 },
    },
    development: {
      scope: "モデルの読み込みとプレビュー、Direct3D 12での描画、アニメーション編集、glTF・GLBの書き出しに携わりました。",
      history: "開発履歴は2026年7月から11月まで確認できます。",
      dependencies: "ワークスペースを実装し、モデルの描画・プレビューと検査結果を同じ画面にまとめました。FBXの読み込みにはAssimpとufbx、glTFの処理にはtinygltfを使いました。ファイルがglTFの仕様に沿っているかはKhronos glTF Validatorでも検査し、操作画面はDear ImGuiで組みました。",
      decisions: [
        { name: "大きなFBXの表示と検査を分ける", description: "モデルの向きと全体の形を早い段階で確認できるよう、表示用のメッシュを簡略化します。診断用のプロセスには元のデータを渡し、計算量の上限に達した項目は「未完了」と表示します。" },
        { name: "接線がないモデルの法線マップを表示する", description: "接線がないモデルでは、UVを使って法線マップの向きを求めます。UVが退化して向きを計算できない箇所には、モデルが持つ元の法線を使います。" },
        { name: "書き出しに失敗しても元のデータを保護する", description: "glTF／GLBのマテリアルを上書きするときは、一時出力を検証してから元ファイルと置き換え、バックアップを作ります。FBXは別名エクスポートで扱います。" },
      ],
      verification: "開発中のUIはRadeon RX 7700 XT、1920 × 1061、96 DPIで確認しました。モデルをプレビューでき、操作領域に欠けがなく、直前のモデル表示が保持されていました。検証全体は合格に至っておらず、公開版2.2.0の対応GPUや処理速度はこの結果から判断できません。配布版については、公開されたZIPの同梱物とSHA-256を照合しました。",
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
      { name: "モデルの問題を調べる", description: "メッシュ、法線、接線、UV、スキニングの設定などを検査し、問題の重要度と該当箇所、修正の手がかりを表示します。" },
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
