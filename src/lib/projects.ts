import { products } from "../data.mjs";
import { comparisons } from "./scene-times";

const { depth } = comparisons.find(c => c.name === "Sponza" && c.method === "CORTAO")!;

export const projects = [
  {
    name: "SyfEngine", path: "projects/syfengine/", category: "自作ゲームエンジン",
    image: { file: "sponza-ao/viewport-1280.webp", width: 1280, height: 720 },
    alt: "SyfEngine で描画した Sponza の回廊",
    summary: `深度描画と環境遮蔽を実装しました。書き込みの競合を減らし、Sponza の深度描画を ${depth.before.toFixed(3)} ms から ${depth.after.toFixed(3)} ms に短縮しました。`,
    link: { label: "最適化の記事", path: "optimization/" },
  },
  ...products.map(product => ({
    name: product.name, path: `projects/${product.slug}/`, category: product.category,
    image: product.image?.preview ?? product.image, alt: product.image?.alt,
    summary: product.summary ?? product.description,
    link: product.downloads ? { label: "ダウンロード", path: `projects/${product.slug}/download/` } : null,
  })),
];
