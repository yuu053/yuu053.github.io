import { releaseLink } from "../public/assets/github-urls.mjs";

export async function fetchReleaseSnapshot(product, request = fetch) {
  const endpoint = `https://api.github.com/repos/${product.repository}/releases`;
  const headers = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2026-03-10" };

  async function get(url, allowMissing = false) {
    const response = await request(url, { headers, signal: AbortSignal.timeout(15000) });
    if (allowMissing && response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`GitHub Releases (${product.repository}): HTTP ${response.status}`);
    }
    return response.json();
  }

  const rawReleases = [];
  for (let page = 1; ; page += 1) {
    const batch = await get(`${endpoint}?per_page=100&page=${page}`);
    if (!Array.isArray(batch)) throw new Error("GitHub Releasesの応答が配列ではありません。");
    rawReleases.push(...batch);
    if (batch.length < 100) break;
  }
  const hasStable = rawReleases.some((release) => release?.draft === false && release.prerelease === false);
  const latest = hasStable ? await get(`${endpoint}/latest`, true) : null;
  return createSnapshot(product, rawReleases, latest?.tag_name);
}

export function createSnapshot(product, rawReleases, latestTag, updatedAt = new Date().toISOString()) {
  const releases = new Map();
  for (const release of rawReleases) {
    if (release?.draft === true) continue;
    const { tag_name: tag, name, published_at: publishedAt, prerelease, draft, body, assets, html_url: source } = release ?? {};
    if (typeof tag !== "string" || !tag || typeof publishedAt !== "string" ||
        !Number.isFinite(Date.parse(publishedAt)) || typeof prerelease !== "boolean" ||
        draft !== false || !Array.isArray(assets)) {
      throw new Error(`GitHub Releases (${product.repository}): リリース形式が不正です。`);
    }

    const files = [];
    for (const asset of assets) {
      if (typeof asset?.name !== "string" || asset.state !== "uploaded" || !Number.isSafeInteger(asset.size) || asset.size <= 0) continue;
      const match = product.downloads.packages.find((rule) => (!rule.tag || rule.tag === tag) && rule.name.test(asset.name));
      const url = match && releaseLink(asset.browser_download_url, product.repository, tag, asset.name);
      if (url) files.push({ name: asset.name, platform: match.platform, size: asset.size, url });
    }

    releases.set(tag, {
      tag,
      name: typeof name === "string" && name.trim() ? name : tag,
      publishedAt,
      prerelease,
      notes: typeof body === "string" ? body : "",
      url: releaseLink(source, product.repository, tag),
      files,
    });
  }

  const versions = [...releases.values()].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  const latest = versions.find((release) => release.tag === latestTag && !release.prerelease) ??
    versions.find((release) => !release.prerelease) ?? versions[0];
  return { repository: product.repository, updatedAt, latestTag: latest?.tag ?? null, releases: versions };
}
