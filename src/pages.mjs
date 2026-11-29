import { posix } from "node:path";
import { products, profile } from "./data.mjs";
import { sponzaAO } from "./sponza-ao.mjs";

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

const productPath = (product) => `projects/${product.slug}/`;
const githubRepo = (product) => product.repository && `https://github.com/${product.repository}`;
const homeImage = products.find((product) => product.image)?.image;
const featuredProduct = products.find((product) => product.slug === "modelqa");

function relativeLink(route, target) {
  const relative = posix.relative(route || ".", target || ".");
  if (!relative) return "./";
  return target === "" || target.endsWith("/") ? `${relative}/` : relative;
}

function arrow(symbol) {
  return `<span aria-hidden="true">${symbol}</span>`;
}

function external(href, label, className = "") {
  return href ? `<a class="${className}" href="${escapeHtml(href)}">${escapeHtml(label)} ${arrow("↗")}</a>` : "";
}

function tags(items) {
  return `<ul class="tags" role="list">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function figure(product, link, preview = false) {
  const image = product.image;
  const display = (preview && image?.preview) || image;
  const url = image && link(`assets/${image.file}`);
  return image ? `<figure class="product-image">
    <img src="${link(`assets/${display.file}`)}" width="${display.width}" height="${display.height}" alt="${escapeHtml(image.alt)}">
    <figcaption>${escapeHtml(image.caption)} <a href="${url}">画像を拡大 ${arrow("↗")}</a></figcaption>
  </figure>` : "";
}

function projectLinks(product, link) {
  const path = productPath(product);
  return `<div class="project-links">
    <a href="${link(path)}">製品詳細 ${arrow("→")}</a>
    ${product.downloads ? `<a href="${link(`${path}download/`)}">ダウンロード ${arrow("↓")}</a>` : ""}
    ${external(githubRepo(product), "GitHub")}
  </div>`;
}

function breadcrumbs(link, product, download = false) {
  return `<nav class="breadcrumbs" aria-label="パンくずリスト">
    <a href="${link("projects/")}">Projects</a>${arrow("›")}
    ${download ? `<a href="${link(productPath(product))}">${escapeHtml(product.name)}</a>${arrow("›")}
      <span aria-current="page">ダウンロード</span>` : `<span aria-current="page">${escapeHtml(product.name)}</span>`}
  </nav>`;
}

const pages = [
  {
    route: "",
    title: profile.handle,
    description: profile.introduction,
    image: homeImage,
    render: (link) => `<section class="shell home-hero">
      <div class="home-intro">
        <h1>${escapeHtml(profile.headline)}</h1>
        <p class="lead">代表作のModelQAは、3Dモデルの表示、検査、結果の共有に使うWindows向けツールです。</p>
        <div class="actions">
          <a class="button primary" href="${link(productPath(featuredProduct))}#development">ModelQAの開発内容を見る ${arrow("→")}</a>
          <a class="button secondary" href="${link("projects/")}">作品一覧</a>
        </div>
      </div>
      ${figure(featuredProduct, link, true)}
    </section>
    <section class="shell home-tech" aria-labelledby="stack">
      <h2 id="stack">技術スタック</h2>
      ${tags(profile.technologies)}
      <a href="${link("about/")}">技術領域と制作方針 ${arrow("→")}</a>
    </section>`,
  },
  {
    route: "projects/",
    title: "Projects",
    description: "yuu053が制作した開発者向けツールとゲームエンジンの検証記録です。",
    image: homeImage,
    render: (link) => `<div class="shell page">
      <header class="page-title"><h1>Projects</h1><p class="lead">開発者向けツールと、ゲームエンジンの検証記録を掲載しています。</p></header>
      ${products.map((product) => `<article class="project-entry">
        <div>
          <h2><a href="${link(productPath(product))}">${escapeHtml(product.name)}</a></h2>
          <p>${escapeHtml(product.description)}</p>
          ${tags(product.technologies)}
          ${projectLinks(product, link)}
        </div>
        ${figure(product, link, true)}
      </article>`).join("")}
      <article class="project-entry">
        <div>
          <h2><a href="${link(sponzaAO.route)}">SyfEngine</a></h2>
          <p>Sponzaの同じ回廊で3つの環境遮蔽方式とAOなしを比較し、陰影の違いと各5回のGPU時間を記録しました。</p>
          ${tags(["DirectX 12", "HLSL", "GPU計測"])}
          <div class="project-links"><a href="${link(sponzaAO.route)}">SponzaのAO比較を見る ${arrow("→")}</a></div>
        </div>
        <a class="product-image" href="${link(sponzaAO.route)}" aria-label="SyfEngineのSponza AO比較を読む"><img loading="lazy" src="${link("assets/sponza-ao/comparison-640.webp")}" width="640" height="440" alt="4条件でSponzaの回廊の陰影を比較した画像"></a>
      </article>
    </div>`,
  },
  sponzaAO,
  {
    route: "about/",
    title: "About",
    description: "yuu053の技術領域と制作方針を紹介します。",
    image: { file: "mesh.png", alt: "三角形メッシュのワイヤーフレーム" },
    render: (link) => `<div class="shell page">
      <header class="page-title">
        <h1>About</h1>
        <p class="lead">${escapeHtml(profile.introduction)}</p>
        <p class="about-link">${escapeHtml(profile.roles.join(" · "))}</p>
      </header>
      <div class="about-grid">
        <section><h2>技術領域</h2>
          <dl class="fields">${profile.fields.map((field) => `<dt>${escapeHtml(field.name)}</dt><dd>${escapeHtml(field.description)}</dd>`).join("")}</dl>
        </section>
        <section><h2>制作方針</h2>
          <ul class="accent-list">
            <li>ModelQAでは、巨大なモデルの表示と元データの検査を分け、形状や向きを先に確認できるようにしました。</li>
            <li>検証が上限に達した項目は未完了として表示し、検査できた範囲を利用者に伝えます。</li>
          </ul>
        </section>
      </div>
      <div class="actions"><a href="${link(productPath(featuredProduct))}#development">ModelQAでの担当と設計判断 ${arrow("→")}</a>
      ${external(profile.github, `GitHub プロフィール · ${profile.handle}`)}</div>
    </div>`,
  },
];

for (const product of products) {
  const route = productPath(product);
  const downloadRoute = `${route}download/`;
  const name = escapeHtml(product.name);
  pages.push({
    route,
    title: product.name,
    description: product.description,
    image: product.image,
    render: (link) => `<div class="shell page">
      ${breadcrumbs(link, product)}
      <header class="product-hero">
        <div>
          <h1>${name}</h1>
          <p class="product-category">${escapeHtml(product.category)}</p>
          <p class="lead">${escapeHtml(product.description)}</p>
          <div class="actions">
            ${product.downloads ? `<a class="button primary" href="${link(downloadRoute)}">ダウンロード ${arrow("↓")}</a>` : ""}
            ${external(githubRepo(product), "GitHub", "button secondary")}
          </div>
        </div>
        ${figure(product, link, true)}
      </header>
      <section class="feature-section"><h2>主な機能</h2>
        <div class="feature-grid">${product.features.map((feature) => `<section>
          <h3>${escapeHtml(feature.name)}</h3><p>${escapeHtml(feature.description)}</p>
        </section>`).join("")}</div>
      </section>
      ${product.development ? `<section class="feature-section development" id="development">
        <h2>ModelQAの開発内容</h2>
        <h3>担当範囲と制作履歴</h3>
        <p>${escapeHtml(product.development.scope)} ${escapeHtml(product.development.history)}</p>
        <p>${escapeHtml(product.development.dependencies)}</p>
        <h3>設計上の工夫</h3>
        <div class="feature-grid">${product.development.decisions.map((decision) => `<section>
          <h4>${escapeHtml(decision.name)}</h4><p>${escapeHtml(decision.description)}</p>
        </section>`).join("")}</div>
        <h3>検証方法と結果</h3>
        <p>${escapeHtml(product.development.verification)}</p>
        <h3>検査からレポート出力まで</h3>
        <div class="project-entry workflow">
          <div>
            <ol>${product.development.workflow.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
            <p>${external(product.development.guide, "ModelQAの操作ガイド")}</p>
          </div>
          ${figure({ image: product.development.workflowImage }, link)}
        </div>
      </section>` : ""}
      <div class="product-specs">
        <section><h2>対応環境</h2><p>${escapeHtml(product.platform)}<br>${escapeHtml(product.requirements)}</p></section>
        <section><h2>使用技術</h2>${tags(product.technologies)}</section>
        ${product.downloads ? `<section><h2>リリース</h2><ul class="release-links" role="list">
          <li><a href="${link(downloadRoute)}">最新版・過去バージョン ${arrow("↓")}</a></li>
          <li><a href="${link(downloadRoute)}#release-notes">変更履歴 ${arrow("→")}</a></li>
        </ul></section>` : ""}
      </div>
    </div>`,
  });

  if (product.downloads) pages.push({
    route: downloadRoute,
    title: `${product.name} ダウンロード`,
    description: `${product.name}の最新版・過去バージョンの配布ファイルと、公開日・変更履歴を確認できます。`,
    image: product.image,
    script: product.repository ? "downloads.mjs" : null,
    render: (link) => `<div class="shell page download-page">
      ${breadcrumbs(link, product, true)}
      <header class="page-title">
        <h1>${name} ダウンロード</h1>
        <p class="lead">バージョンを選択して、公開日、変更履歴、配布ファイルを確認できます。</p>
      </header>
      <div class="version-panel" id="download-panel" data-repository="${escapeHtml(product.repository ?? "")}">
        <div class="version-picker">
          <label for="version">バージョン</label>
          <select id="version" disabled><option>${product.repository ? "バージョンを読み込み中…" : "配布元未設定"}</option></select>
          <div id="release-meta" hidden>
            <p><strong id="release-name"></strong></p>
            <p><span id="release-channel" class="release-channel"></span> <time id="release-date"></time></p>
          </div>
        </div>
        <section class="distribution" aria-labelledby="distribution-heading">
          <h2 id="distribution-heading" tabindex="-1">配布ファイル</h2>
          <p id="fetch-status" role="status">${product.repository ? "" : "配布元のリポジトリが設定されていません。"}</p>
          <p id="download-notice" class="download-notice" hidden></p>
          <noscript><p>バージョンの選択には JavaScript が必要です。</p></noscript>
          <button class="button secondary" id="disabled-download" type="button" disabled>ダウンロード ${arrow("↓")}</button>
          <ul id="assets" class="asset-list" role="list" hidden></ul>
          <button class="button secondary" id="retry" type="button" hidden>再試行</button>
          <p class="release-source">${external(githubRepo(product) && `${githubRepo(product)}/releases`, "GitHub Releases を見る")}</p>
        </section>
      </div>
      <section id="release-notes" class="notes-section">
        <h2>変更履歴</h2>
        <div id="notes-content">リリースを選択すると変更履歴が表示されます。</div>
        <p><a id="selected-release" hidden>GitHub でこのリリースを見る ${arrow("↗")}</a></p>
        <p class="updated-at" id="updated" hidden>一覧の取得日時 <time id="updated-at"></time></p>
      </section>
      ${product.downloads.instructions ? `<section id="install-guide" class="install-section"><h2>使い方</h2><p>${escapeHtml(product.downloads.instructions)}</p></section>` : ""}
    </div>`,
  });
}

export function renderPages(baseUrl) {
  return pages.map((page) => {
    const link = (target) => escapeHtml(relativeLink(page.route, target));
    const title = escapeHtml(page.route ? `${page.title} | ${profile.handle}` : `${profile.handle} | 開発者ポートフォリオ`);
    const description = escapeHtml(page.description);
    const canonical = baseUrl && escapeHtml(new URL(page.route, baseUrl).href);
    const ogImage = baseUrl && page.image && escapeHtml(new URL(`assets/${page.image.file}`, baseUrl).href);
    const navItems = [["", "Home"], ["projects/", "Projects"], ["about/", "About"]];
    const active = page.route.startsWith("projects/") ? "projects/" : page.route;
    const html = `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#101612">
  <title>${title}</title>
  <meta property="og:type" content="website">
  <meta property="og:locale" content="ja_JP">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  ${canonical ? `<link rel="canonical" href="${canonical}"><meta property="og:url" content="${canonical}">` : ""}
  ${ogImage ? `<meta property="og:image" content="${ogImage}"><meta property="og:image:alt" content="${escapeHtml(page.image.alt)}">` : ""}
  <link rel="stylesheet" href="${link("assets/site.css")}">
  ${page.script ? `<script type="module" src="${link(`assets/${page.script}`)}"></script>` : ""}
</head>
<body>
  <a class="skip-link" href="#main">本文へ移動</a>
  <header class="shell site-header">
    <a class="wordmark" href="${link("")}"><span aria-hidden="true">[</span> ${escapeHtml(profile.handle)} <span aria-hidden="true">]</span></a>
    <nav aria-label="メインナビゲーション">
      ${navItems.map(([route, label]) => `<a href="${link(route)}"${active === route ? ` aria-current="${page.route === route ? "page" : "true"}"` : ""}>${label}</a>`).join("")}
      ${external(profile.github, "GitHub")}
    </nav>
  </header>
  <main id="main" tabindex="-1">${page.render(link)}</main>
  <footer class="shell site-footer"><span>${escapeHtml(profile.handle)}</span>${external(profile.github, "GitHub プロフィール")}</footer>
</body>
</html>
`;
    return { route: page.route, html };
  });
}
