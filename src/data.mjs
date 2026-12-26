export const profile = {
  handle: "yuu053",
  github: "https://github.com/yuu053",
  role: "ゲームプログラマ",
  headline: "C++ と Direct3D 12 で、ゲームエンジンと 3D モデル検証ツールを開発しています。",
  introduction: "ゲームプログラマの yuu053 です。自作ゲームエンジン SyfEngine では、深度描画や環境遮蔽の実装と高速化に取り組んでいます。ModelQA では、3D モデルの読み込みからプレビュー、アニメーション編集、書き出しまでを担当しました。",
  fields: [
    { name: "リアルタイム描画", technologies: "Direct3D 12、HLSL", description: "深度描画と環境遮蔽のシェーダーを実装し、パスごとの GPU 時間を測定しています。", example: "SyfEngine の描画改善", path: "projects/syfengine/#studies" },
    { name: "ゲームエンジン開発", technologies: "C++、Direct3D 12", description: "メッシュごとの描画準備を並列化し、画面に表示されたフレームとカメラの状態を対応付けています。", example: "フレーム管理の実装", path: "articles/syfengine-frame/" },
    { name: "3D ツール開発", technologies: "C++20、Dear ImGui、glTF、FBX", description: "モデルを描画するビューポートを実装し、検査で見つかった問題を 3D 画面とレポートで確認できるようにしました。", example: "ModelQA の担当範囲", path: "projects/modelqa/#development" },
  ],
};

export const products = [
  {
    slug: "modelqa",
    name: "ModelQA",
    category: "3Dモデル検証ツール",
    summary: "モデルの読み込み、描画、アニメーション編集を担当しました。検査で見つかった問題を 3D 画面で確認できます。",
    repository: "yuu053/ModelQA",
    description: "FBX・glTF・GLB をまとめて検査する Windows 向けのツールです。検査結果とモデルを見比べながら、問題のある箇所を 3D 画面で確認できるようにしました。",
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
      annotations: [
        { label: "ビューポート", detail: "モデルの姿勢とボーンの位置を、同じ視点で確認できます。", area: [4, 80, 750, 341] },
        { label: "アニメーション設定", detail: "右側の一覧から、モデルに収録された動きを選びます。", area: [760, 80, 355, 341] },
        { label: "タイムライン", detail: "再生位置を移動し、キーフレームの配置を確認します。", area: [4, 426, 1112, 170] },
      ],
    },
    development: {
      scope: "モデルの読み込みとプレビュー、Direct3D 12 での描画、アニメーション編集、glTF・GLB の書き出しを担当しました。",
      history: "2.6.0でシェーダーや操作ガイドを単体EXEにまとめ、3.0.0で複数ファイルの検査、作業用コピーとポリゴン削減を追加しました。",
      dependencies: "ワークスペースを実装し、モデルの描画・プレビューと検査結果を同じ画面にまとめました。FBXの読み込みにはAssimpとufbx、glTFの処理にはtinygltfを使いました。ファイルがglTFの仕様に沿っているかはKhronos glTF Validatorでも検査し、操作画面はDear ImGuiで組みました。",
      decisions: [
        { name: "大きなFBXの表示と検査を分ける", description: "モデルの向きと全体の形を早い段階で確認できるよう、表示用のメッシュを簡略化します。診断用のプロセスには元のデータを渡し、計算量の上限に達した項目は「未完了」と表示します。" },
        { name: "接線がないモデルの法線マップを表示する", description: "接線がないモデルでは、UVを使って法線マップの向きを求めます。UVが退化して向きを計算できない箇所には、モデルが持つ元の法線を使います。" },
        { name: "書き出しに失敗しても元のデータを保護する", description: "glTF／GLBのマテリアルを上書きするときは、一時出力を検証してから元ファイルと置き換え、バックアップを作ります。FBXは別名エクスポートで扱います。" },
      ],
      verification: "3.0.0ではDebugとReleaseで自動テストが各1,320件通りました。Radeon RX 7700 XTで、アニメーション付きGLB、FBX、ポリゴン削減後のGLBを開き、読み込みのキャンセル後も直前のモデルが表示されることを確認しました。RTX 4050 LaptopとクリーンなWindows環境では未確認です。",
      guide: "https://github.com/yuu053/ModelQA/blob/v3.0.0/README.html",
      workflowImage: {
        file: "modelqa-import.jpg",
        width: 1120,
        height: 630,
        alt: "ModelQAに三角形のglTFを読み込んだ検証画面。左にモデルのプレビュー、右にマテリアルとUVビュー。",
        caption: "開発検証時の実画面 · glTFの読み込み",
        annotations: [
          { label: "読み込み結果", detail: "左のビューポートには、開いた glTF の三角形が表示されています。", area: [7, 120, 679, 482] },
          { label: "Issue QA", detail: "上部の「Issue QA」タブから、検査結果と問題のある箇所を確認します。", area: [253, 25, 63, 31] },
          { label: "UV ビュー", detail: "右下に、UV セットの選択とテクスチャ背景の表示設定があります。", area: [694, 423, 425, 184] },
        ],
      },
      workflow: [
        "FBX・glTF・GLBを開き、モデルの向きや材質をビューポートで確認します。",
        "Issue QAで重要度、検出理由、対象箇所を確認します。",
        "検証結果をHTML、JSON、Markdownのいずれかに出力して共有します。",
      ],
    },
    features: [
      { name: "見た目優先のポリゴン削減", description: "残す三角形の割合を10～90%で指定し、削減後の面数と表面・UVのずれを試算できます。条件を満たせない部分は元の形状を残します。" },
      { name: "モデルと材質の確認", description: "FBX、glTF、GLBを開き、PBR材質やテクスチャ、UV、アニメーションを用途別の画面で確認できます。" },
      { name: "モデルの問題を調べる", description: "メッシュ、法線、接線、UV、スキニングの設定などを検査し、問題の重要度と該当箇所、修正の手がかりを表示します。" },
      { name: "人型モデルの動作を作る", description: "対応する骨格に歩き・ジャンプなど24種類の基本動作を追加できます。同じキャラクター用のクリップを読み込み、二つの動きを並べて比較できます。" },
      { name: "検証結果の共有", description: "検証結果をHTML、JSON、Markdownのレポートやスクリーンショットとして保存できます。" },
    ],
    downloads: {
      packages: [
        { platform: "Windows x64", tag: "v3.0.0", name: /^ModelQA\.exe$/ },
        { platform: "Windows x64", tag: "v2.6.0", name: /^ModelQA\.exe$/ },
        { platform: "Windows x64", name: /^ModelQA-[\w.+-]+-Windows-x64\.zip$/i },
      ],
      instructions: "3.0.0と2.6.0はModelQA.exeを保存して起動します。2.2.0のZIP版は展開後、ModelQA.exeとModelQA.pakを同じフォルダーに置いて起動します。操作ガイドは同梱のREADME.htmlで開けます。",
    },
  },
];
