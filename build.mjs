import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { products, profile } from "./src/data.mjs";
import { createSnapshot, fetchReleaseSnapshot } from "./src/releases.mjs";
import { escapeHtml, renderPages } from "./src/pages.mjs";

const { values } = parseArgs({
  options: {
    output: { type: "string", default: "dist" },
    "site-url": { type: "string" },
    "release-input": { type: "string" },
  },
});
const root = fileURLToPath(new URL(".", import.meta.url));
const out = resolve(root, values.output);
const configuredUrl = values["site-url"] ?? process.env.SITE_URL;
const baseUrl = configuredUrl ? new URL(configuredUrl) : null;
const slugs = new Set();

if (baseUrl) {
  if (baseUrl.protocol !== "https:" || baseUrl.username || baseUrl.password || baseUrl.search || baseUrl.hash) {
    throw new Error("SITE_URL には HTTPS の公開先URLを指定してください。");
  }
  if (!baseUrl.pathname.endsWith("/")) baseUrl.pathname += "/";
}
if (profile.github && !/^https:\/\/github\.com\/[a-z0-9-]+\/?$/i.test(profile.github)) {
  throw new Error("プロフィールの GitHub URL が不正です。");
}
for (const product of products) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug) || slugs.has(product.slug)) {
    throw new Error(`製品の slug が不正または重複しています: ${product.slug}`);
  }
  if (product.repository && !/^[a-z0-9-]+\/[a-z0-9_.-]+$/i.test(product.repository)) {
    throw new Error(`製品の GitHub リポジトリ指定が不正です: ${product.repository}`);
  }
  slugs.add(product.slug);
}

const localInput = values["release-input"] ? JSON.parse(await readFile(values["release-input"], "utf8")) : null;
const snapshots = new Map();
for (const product of products) {
  if (!product.downloads || !product.repository) continue;
  if (localInput) {
    const input = localInput[product.repository];
    if (!Array.isArray(input?.releases) || typeof input.updatedAt !== "string" || !Number.isFinite(Date.parse(input.updatedAt))) {
      throw new Error(`取得済みリリース情報が不正です: ${product.repository}`);
    }
    snapshots.set(product.slug, createSnapshot(product, input.releases, input.latestTag, input.updatedAt));
  } else {
    const snapshot = await fetchReleaseSnapshot(product);
    snapshots.set(product.slug, snapshot);
  }
}

// 全製品の取得が成功してから出力し、API障害を正常な空一覧として配布しない。
await mkdir(out, { recursive: true });
await cp(join(root, "src", "assets"), join(out, "assets"), { recursive: true });
await writeFile(join(out, ".nojekyll"), "");
const pages = renderPages(baseUrl);
for (const page of pages) {
  const path = join(out, page.route);
  await mkdir(path, { recursive: true });
  await writeFile(join(path, "index.html"), page.html);
}
for (const [slug, snapshot] of snapshots) {
  await writeFile(join(out, "projects", slug, "download", "releases.json"), JSON.stringify(snapshot));
}
if (baseUrl) {
  const urls = pages.map(({ route }) => `  <url><loc>${escapeHtml(new URL(route, baseUrl).href)}</loc></url>`).join("\n");
  await writeFile(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}
console.log(`${pages.length} ページを生成しました → ${out}`);
for (const snapshot of snapshots.values()) console.log(`${snapshot.repository}: 公開リリース ${snapshot.releases.length} 件`);
