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
    description: "FBX・glTF・GLBをまとめて検査し、問題のある箇所を3D画面で確認できます。3.0では、見た目を保ちながらポリゴンを減らし、元のモデルを残して別のGLBに保存できます。",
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
      history: "2.6.0でシェーダーや操作ガイドを単体EXEにまとめ、3.0.0で複数ファイルの検査、作業用コピーとポリゴン削減を追加しました。",
      dependencies: "ワークスペースを実装し、モデルの描画・プレビューと検査結果を同じ画面にまとめました。FBXの読み込みにはAssimpとufbx、glTFの処理にはtinygltfを使いました。ファイルがglTFの仕様に沿っているかはKhronos glTF Validatorでも検査し、操作画面はDear ImGuiで組みました。",
      decisions: [
        { name: "大きなFBXの表示と検査を分ける", description: "モデルの向きと全体の形を早い段階で確認できるよう、表示用のメッシュを簡略化します。診断用のプロセスには元のデータを渡し、計算量の上限に達した項目は「未完了」と表示します。" },
        { name: "接線がないモデルの法線マップを表示する", description: "接線がないモデルでは、UVを使って法線マップの向きを求めます。UVが退化して向きを計算できない箇所には、モデルが持つ元の法線を使います。" },
        { name: "書き出しに失敗しても元のデータを保護する", description: "glTF／GLBのマテリアルを上書きするときは、一時出力を検証してから元ファイルと置き換え、バックアップを作ります。FBXは別名エクスポートで扱います。" },
      ],
      verification: "3.0.0ではDebugとReleaseで自動テストが各1,320件通りました。Radeon RX 7700 XTで、アニメーション付きGLB、FBX、ポリゴン削減後のGLBを開き、読み込みのキャンセル後も直前のモデルが表示されることを確認しました。RTX 4050 LaptopとクリーンなWindows環境では未確認です。",
      guide: "https://github.com/yuu053/ModelQA/blob/33f27249285022b2b4972ede5f9bf39ad754eebe/README.html",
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
