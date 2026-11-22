import assert from "node:assert/strict";
import test from "node:test";
import { products } from "../src/data.mjs";
import { createSnapshot, fetchReleaseSnapshot } from "../src/releases.mjs";
import { renderPages } from "../src/pages.mjs";

const product = products.find((item) => item.slug === "modelqa");
const repo = `https://github.com/${product.repository}/releases`;

function asset(tag, name, overrides = {}) {
  return {
    name,
    state: "uploaded",
    size: 2048,
    browser_download_url: `${repo}/download/${encodeURIComponent(tag)}/${name}`,
    ...overrides,
  };
}

function release(tag, overrides = {}) {
  return {
    tag_name: tag,
    name: `ModelQA ${tag}`,
    draft: false,
    prerelease: false,
    published_at: "2026-11-14T09:00:00Z",
    html_url: `${repo}/tag/${encodeURIComponent(tag)}`,
    body: "変更履歴\n<em>HTMLは文字列として表示する</em>",
    assets: [],
    ...overrides,
  };
}

test("公開履歴を残し、GitHub指定の安定版を初期選択にする", () => {
  const data = createSnapshot(product, [
    release("v2.1.0-beta", { prerelease: true, published_at: "2026-11-17T09:00:00Z" }),
    release("v2.0.1", { published_at: "2026-11-16T09:00:00Z" }),
    release("v2.0.0"),
    release("v1.0.0", { published_at: "2026-10-14T09:00:00Z" }),
    release("v3.0.0", { draft: true, published_at: null }),
  ], "v2.0.0");
  assert.equal(data.latestTag, "v2.0.0");
  assert.deepEqual(data.releases.map(({ tag }) => tag), ["v2.1.0-beta", "v2.0.1", "v2.0.0", "v1.0.0"]);
  assert.equal(data.releases[0].prerelease, true);
  assert.match(data.releases[0].notes, /<em>/);
});

test("正しいタグの配布ZIPだけを採用し、ソース、未アップロード、別のURLを除く", () => {
  const tag = "preview/v2.1.0";
  const name = "ModelQA-2.1.0-Windows-x64.zip";
  const data = createSnapshot(product, [release(tag, {
    prerelease: true,
    zipball_url: "https://api.github.com/repos/yuu053/ModelQA/zipball/preview/v2.1.0",
    assets: [
      asset(tag, name),
      asset(tag, "ModelQA-2.1.0-Source.zip"),
      asset(tag, name, { state: "starter" }),
      asset(tag, name, { browser_download_url: `https://invalid.example/${name}` }),
      asset("v1.0.0", name),
      asset(tag, name, { browser_download_url: `${repo}/download/preview/v2.1.0/another.zip` }),
    ],
  })]);
  assert.equal(data.latestTag, tag);
  assert.deepEqual(data.releases[0].files.map(({ name, platform }) => [name, platform]), [[name, "Windows x64"]]);
});

test("100件を超える公開版と最新版の指定をAPIから取得する", async () => {
  const seen = [];
  const snapshot = await fetchReleaseSnapshot(product, async (url) => {
    seen.push(url);
    if (url.endsWith("&page=1")) return Response.json(Array.from({ length: 100 }, (_, i) => release(`v2.0.${i}`)));
    if (url.endsWith("&page=2")) return Response.json([release("v1.0.0")]);
    return Response.json(release("v2.0.99"));
  });
  assert.equal(seen.length, 3);
  assert.match(seen[2], /\/latest$/);
  assert.equal(snapshot.latestTag, "v2.0.99");
  assert.equal(snapshot.releases.length, 101);
});

test("正常な空一覧とAPI障害を区別する", async () => {
  const empty = await fetchReleaseSnapshot(product, async () => Response.json([]));
  assert.deepEqual(empty.releases, []);
  assert.equal(empty.latestTag, null);
  await assert.rejects(fetchReleaseSnapshot(product, async () => Response.json({}, { status: 403 })), /HTTP 403/);
  await assert.rejects(fetchReleaseSnapshot(product, async () => Response.json({})), /配列/);
});

test("公開パスの深さに依存せず、canonicalには設定されたパスを含める", () => {
  for (const base of ["https://example.github.io/", "https://example.github.io/portfolio/"]) {
    const pages = renderPages(new URL(base));
    const download = pages.find(({ route }) => route === "projects/modelqa/download/");
    assert.ok(download.html.includes(`rel="canonical" href="${base}${download.route}"`));
    assert.ok(download.html.includes('src="../../../assets/downloads.mjs"'));
    assert.ok(download.html.includes('href="../../../"'));
    assert.ok(download.html.includes('href="../"'));
  }
});
