import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { promisify } from "node:util";
import { products } from "../src/data.mjs";
import { createSnapshot, fetchReleaseSnapshot } from "../src/releases.mjs";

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

test("単体EXEは3.0.0と2.6.0のタグでだけ採用する", () => {
  for (const tag of ["v3.0.0", "v2.6.0", "v2.2.0", "v3.0.1"]) {
    const snapshot = createSnapshot(product, [release(tag, { assets: [asset(tag, "ModelQA.exe")] })]);
    const names = snapshot.releases[0].files.map((file) => file.name);
    assert.deepEqual(names, ["v3.0.0", "v2.6.0"].includes(tag) ? ["ModelQA.exe"] : []);
  }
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

test("Astroの生成物はルートとプロジェクト公開先の両方で配布・記事・検索へ到達できる", async (t) => {
  const folder = await mkdtemp(join(tmpdir(), "portfolio-test-"));
  t.after(() => rm(folder, { recursive: true, force: true }));
  const input = join(folder, "release-input.json");
  await writeFile(input, JSON.stringify({
    [product.repository]: { updatedAt: "2026-11-14T09:00:00Z", releases: [release("v1.0.0")] },
  }));
  for (const base of ["https://example.github.io/", "https://example.github.io/portfolio/"]) {
    const out = join(folder, "site");
    await promisify(execFile)(process.execPath, [
      "build.mjs", "--output", out, "--release-input", input, "--site-url", base,
    ], { env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" } });
    const path = new URL(base).pathname;
    const route = "projects/modelqa/download/";
    const download = await readFile(join(out, route, "index.html"), "utf8");
    assert.ok(download.includes(`rel="canonical" href="${base}${route}"`));
    assert.ok(download.includes(`src="${path}assets/downloads.mjs"`));
    assert.ok(download.includes(`href="${path}"`));
    assert.ok(download.includes(`href="${path}projects/modelqa/"`));
    assert.equal(JSON.parse(await readFile(join(out, route, "releases.json"))).latestTag, "v1.0.0");
    const study = await readFile(join(out, "projects/syfengine/ao/index.html"), "utf8");
    assert.ok(study.includes(`href="${path}assets/sponza-ao/frames.csv"`));
    assert.ok(study.includes('id="setup"'));
    const home = await readFile(join(out, "index.html"), "utf8");
    assert.ok(home.includes("<title>yuu053 のポートフォリオ</title>"));
    assert.match(home, /<h1\b[^>]*>yuu053<\/h1>/);
    for (const link of ["projects/syfengine/", "projects/modelqa/", route, "about/"]) {
      assert.ok(home.includes(`href="${path}${link}"`));
    }
    for (const image of ["sponza-ao/viewport-1280.webp", "modelqa-preview.jpg"]) {
      assert.ok(home.includes(`src="${path}assets/${image}"`));
    }
    for (const [, src] of home.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) {
      assert.ok(src.startsWith(path), `画像のベースパスが違います: ${src}`);
      await readFile(join(out, src.slice(path.length)));
    }
    assert.ok(home.includes('name="theme-color" content="#000000"'));
    assert.ok(home.includes(`href="${path}optimization/"`));
    assert.ok(home.includes(`href="${path}articles/ao-pass-budget/#scenes"`));
    assert.ok(home.includes(`href="${path}assets/sponza-bistro/frames.csv"`));
    assert.equal(home.match(/data-scene="/g)?.length, 5);
    for (const ms of ["11.444", "7.724", "3.695", "0.309", "1.314", "1.317"]) {
      assert.ok(home.includes(`${ms} ms`), `トップの比較表に ${ms} ms がありません`);
    }
    const engine = await readFile(join(out, "projects/syfengine/index.html"), "utf8");
    for (const method of ["CORTAO", "GTAO", "SSAO", "Off"]) {
      assert.ok(engine.includes(`data-plot="${method}"`));
    }
    assert.ok(engine.includes(`href="${path}assets/sponza-bistro/frames.csv"`));
    const bistro = await readFile(join(out, "articles/bistro-play/index.html"), "utf8");
    assert.equal(bistro.match(/name="bistro"/g)?.length, 3);
    assert.ok(bistro.includes("38.71 FPS") && bistro.includes("91.00 FPS"));
    const budget = await readFile(join(out, "articles/ao-pass-budget/index.html"), "utf8");
    assert.ok(budget.includes('id="scenes"'));
    const archive = await readFile(join(out, "optimization/index.html"), "utf8");
    for (const [article, data] of [
      ["depth-wave", "sponza-bistro/runs.csv"],
      ["gtao-tiles", "syfengine/gtao-gpu-runs.csv"],
      ["bistro-play", "syfengine/bistro-play.csv"],
    ]) {
      assert.ok(archive.includes(`href="${path}articles/${article}/"`));
      const paper = await readFile(join(out, "articles", article, "index.html"), "utf8");
      assert.ok(paper.includes(`href="${path}projects/syfengine/"`));
      assert.ok(paper.includes('class="abstract"'));
      assert.ok(paper.includes('aria-label="記事の目次"'));
      assert.ok(paper.includes(`href="${path}assets/${data}"`));
      await readFile(join(out, "assets", data));
    }
    const sitemap = await readFile(join(out, "sitemap.xml"), "utf8");
    assert.ok(sitemap.includes(`<loc>${base}projects/syfengine/ao/</loc>`));
    assert.ok(sitemap.includes(`<loc>${base}articles/gpu-timestamps/</loc>`));
    await readFile(join(out, "pagefind/pagefind.js"));
  }
});
