import { cp, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { build } from "astro";
import * as pagefind from "pagefind";
import { products, profile } from "./src/data.mjs";
import { createSnapshot, fetchReleaseSnapshot } from "./src/releases.mjs";

const { values } = parseArgs({ options: {
  output: { type: "string", default: "dist" },
  "site-url": { type: "string" },
  "release-input": { type: "string" },
} });
const out = resolve(values.output);
const target = new URL(values["site-url"] ?? process.env.SITE_URL ?? "https://yuu053.github.io/");
if (target.protocol !== "https:" || target.username || target.password || target.search || target.hash) {
  throw new Error("SITE_URL には HTTPS の公開先URLを指定してください。");
}
if (!target.pathname.endsWith("/")) target.pathname += "/";
process.env.SITE_URL = target.href;

if (profile.github && !/^https:\/\/github\.com\/[a-z0-9-]+\/?$/i.test(profile.github)) {
  throw new Error("プロフィールのGitHub URLが不正です。");
}
const slugs = new Set();
const snapshots = new Map();
const input = values["release-input"] ? JSON.parse(await readFile(values["release-input"], "utf8")) : null;
for (const product of products) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug) || slugs.has(product.slug)) {
    throw new Error(`製品のslugが不正または重複しています: ${product.slug}`);
  }
  slugs.add(product.slug);
  if (product.repository && !/^[a-z0-9-]+\/[a-z0-9_.-]+$/i.test(product.repository)) {
    throw new Error(`GitHubリポジトリ指定が不正です: ${product.repository}`);
  }
  if (!product.downloads || !product.repository) continue;
  if (input) {
    const release = input[product.repository];
    if (!Array.isArray(release?.releases) || typeof release.updatedAt !== "string" || !Number.isFinite(Date.parse(release.updatedAt))) {
      throw new Error(`取得済みリリース情報が不正です: ${product.repository}`);
    }
    snapshots.set(product.slug, createSnapshot(product, release.releases, release.latestTag, release.updatedAt));
  } else {
    snapshots.set(product.slug, await fetchReleaseSnapshot(product));
  }
}

async function buildSite(directory) {
  await build({ outDir: directory, site: target.origin, base: target.pathname });
  for (const [slug, snapshot] of snapshots) {
    await writeFile(join(directory, "projects", slug, "download", "releases.json"), JSON.stringify(snapshot));
    console.log(`${snapshot.repository}: 公開リリース ${snapshot.releases.length} 件`);
  }

  const files = await readdir(directory, { withFileTypes: true, recursive: true });
  const locations = files.filter(item => item.isFile() && item.name === "index.html").map(item => {
    const path = relative(directory, item.parentPath).split(sep).join("/");
    return new URL(path ? path + "/" : "", target).href.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  }).sort();
  const urls = locations.map(url => `  <url><loc>${url}</loc></url>`).join("\n");
  await writeFile(join(directory, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  await writeFile(join(directory, ".nojekyll"), "");

  try {
    const { index, errors } = await pagefind.createIndex({ includeCharacters: "+" });
    if (!index || errors.length) throw new Error(errors.join("\n") || "検索索引を作成できません。");
    const scan = await index.addDirectory({ path: directory });
    if (scan.errors.length || !scan.page_count) throw new Error(scan.errors.join("\n") || "検索対象が空です。");
    const written = await index.writeFiles({ outputPath: join(directory, "pagefind") });
    if (written.errors.length) throw new Error(written.errors.join("\n"));
    console.log(`静的ページ ${locations.length} 件と全文検索索引を生成しました。`);
  } finally {
    await pagefind.close();
  }
}

if (out === resolve("dist")) {
  await buildSite(out);
} else {
  // --output の既存ファイルを保護し、他のHTMLがサイトマップや検索に混ざるのを防ぐ。
  const stage = await mkdtemp(join(tmpdir(), "graphics-lab-build-"));
  try {
    await buildSite(stage);
    await cp(stage, out, { recursive: true });
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}
