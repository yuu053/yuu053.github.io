export const profile = {
  handle: "yuu053",
  github: "https://github.com/yuu053",
  roles: ["Software Engineer", "PrograGameEngine Programmer", "Open Source Developer"],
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
      alt: "ModelQAのマテリアル画面。左のビューポートにglTFモデル、右にマテリアルエディターとUVビュー。",
      caption: "ModelQA 実画面 · マテリアルワークスペース",
      width: 1366,
      height: 768,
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
