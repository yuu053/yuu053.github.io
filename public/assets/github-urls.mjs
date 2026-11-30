export function releaseLink(value, repository, tag, assetName) {
  if (typeof value !== "string") return null;

  // GitHubはタグ内のスラッシュをURLでエンコードする場合がある。
  try {
    const url = new URL(value);
    if (url.origin !== "https://github.com" || url.username || url.password || url.search || url.hash) return null;

    const [owner, repo] = repository.toLowerCase().split("/");
    const path = url.pathname.split("/");
    if (path[1]?.toLowerCase() !== owner || path[2]?.toLowerCase() !== repo || path[3] !== "releases") return null;

    if (assetName === undefined) {
      return path[4] === "tag" && decodeURIComponent(path.slice(5).join("/")) === tag ? url.href : null;
    }
    const file = path.pop();
    return path[4] === "download" && decodeURIComponent(path.slice(5).join("/")) === tag &&
      decodeURIComponent(file) === assetName ? url.href : null;
  } catch {
    return null;
  }
}
