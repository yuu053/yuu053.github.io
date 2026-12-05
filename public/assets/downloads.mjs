import { releaseLink } from "./github-urls.mjs";

const panel = document.querySelector("#download-panel");
const repository = panel.dataset.repository;
const version = document.querySelector("#version");
const status = document.querySelector("#fetch-status");
const retry = document.querySelector("#retry");
const assets = document.querySelector("#assets");
const disabledDownload = document.querySelector("#disabled-download");
const meta = document.querySelector("#release-meta");
const releaseName = document.querySelector("#release-name");
const channel = document.querySelector("#release-channel");
const date = document.querySelector("#release-date");
const notes = document.querySelector("#notes-content");
const notice = document.querySelector("#download-notice");
const installGuide = document.querySelector("#install-guide");
const github = document.querySelector("#selected-release");
const updated = document.querySelector("#updated");
const updatedAt = document.querySelector("#updated-at");

const dateFormat = new Intl.DateTimeFormat("ja-JP", { dateStyle: "long", timeZone: "Asia/Tokyo" });
const updateFormat = new Intl.DateTimeFormat("ja-JP", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tokyo" });
const sizeFormat = new Intl.NumberFormat("ja-JP", { maximumFractionDigits: 1 });
let releases = new Map();

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${sizeFormat.format(bytes / 1024)} KiB`;
  if (bytes < 1024 ** 3) return `${sizeFormat.format(bytes / 1024 ** 2)} MiB`;
  return `${sizeFormat.format(bytes / 1024 ** 3)} GiB`;
}

function renderNotes(body) {
  notes.replaceChildren();
  let list = null;
  let hasInstallNotes = false;
  const headings = new Map([
    ["変更点", "主な変更"],
    ["使い方", "このバージョンの起動手順"],
    ["2.2.0 から更新する方へ", "2.2.0 から更新する方へ"],
    ["検証結果", "検証結果"],
    ["ZIP の SHA-256", "ZIP の SHA-256"],
  ]);
  for (const source of (body.trim() || "このバージョンの変更履歴は登録されていません。").split(/\r?\n/)) {
    const line = source.trim();
    if (!line) {
      list = null;
      continue;
    }
    const heading = line.replace(/^#{1,6}\s+/, "");
    if (headings.has(heading)) {
      const element = document.createElement("h3");
      element.textContent = headings.get(heading);
      notes.append(element);
      hasInstallNotes ||= heading === "使い方";
      list = null;
    } else if (/^[-*]\s+/.test(line)) {
      if (!list) {
        list = document.createElement("ul");
        notes.append(list);
      }
      const item = document.createElement("li");
      item.textContent = line.replace(/^[-*]\s+/, "");
      list.append(item);
    } else {
      const element = document.createElement("p");
      element.textContent = line;
      notes.append(element);
      list = null;
    }
  }
  if (installGuide) installGuide.hidden = hasInstallNotes;
}

function renderRelease() {
  const release = releases.get(version.value);
  if (!release) return;

  releaseName.textContent = release.name;
  channel.textContent = release.prerelease ? "プレリリース" : "安定版";
  channel.classList.toggle("prerelease", release.prerelease);
  date.dateTime = release.publishedAt;
  date.textContent = dateFormat.format(new Date(release.publishedAt));
  meta.hidden = false;

  renderNotes(release.notes);
  const unsigned = release.notes.includes("未署名");
  notice.hidden = !release.prerelease;
  notice.textContent = unsigned
    ? "開発検証中のプレリリースです。実行ファイルは未署名です。"
    : "プレリリースです。利用前にこのバージョンの変更履歴をご確認ください。";
  const releasePage = releaseLink(release.url, repository, release.tag);
  if (releasePage) github.href = releasePage;
  else github.removeAttribute("href");
  github.hidden = !releasePage;

  const items = [];
  for (const file of release.files) {
    const url = typeof file?.name === "string" && releaseLink(file.url, repository, release.tag, file.name);
    if (!url || typeof file.platform !== "string" || !Number.isSafeInteger(file.size) || file.size <= 0) continue;
    const li = document.createElement("li");
    const link = document.createElement("a");
    link.className = "button primary asset-link";
    link.href = url;
    link.textContent = `${file.platform}版をダウンロード`;
    const label = document.createElement("small");
    label.textContent = `${release.tag} · ${formatSize(file.size)} · ${channel.textContent}`;
    li.append(link, label);
    const filename = document.createElement("small");
    filename.textContent = file.name;
    li.append(filename);
    items.push(li);
  }
  assets.replaceChildren(...items);
  assets.hidden = items.length === 0;
  disabledDownload.hidden = items.length > 0;
  status.textContent = items.length ? `${items.length} 件の配布ファイルがあります。` :
    "このバージョンには対応するビルド済み配布ファイルが添付されていません。";
}

function readSnapshot(snapshot) {
  const isDate = (value) => typeof value === "string" && Number.isFinite(Date.parse(value));
  if (snapshot?.repository !== repository || !isDate(snapshot.updatedAt) || !Array.isArray(snapshot.releases) ||
      !snapshot.releases.every((release) => typeof release?.tag === "string" && release.tag.length > 0 &&
        typeof release.name === "string" && typeof release.prerelease === "boolean" &&
        typeof release.notes === "string" && isDate(release.publishedAt) && Array.isArray(release.files))) {
    throw new Error("リリース一覧の形式が不正です。");
  }
  const byTag = new Map(snapshot.releases.map((release) => [release.tag, release]));
  if (byTag.size !== snapshot.releases.length || (byTag.size ? !byTag.has(snapshot.latestTag) : snapshot.latestTag !== null)) {
    throw new Error("リリースのタグが不正です。");
  }
  return byTag;
}

async function load() {
  const retryFocused = document.activeElement === retry;
  version.disabled = true;
  version.replaceChildren(new Option("バージョンを読み込み中…"));
  retry.disabled = true;
  status.textContent = "バージョン一覧を読み込んでいます…";
  try {
    const response = await fetch(new URL("releases.json", document.baseURI), {
      cache: "no-cache",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const snapshot = await response.json();
    releases = readSnapshot(snapshot);

    updatedAt.dateTime = snapshot.updatedAt;
    updatedAt.textContent = `${updateFormat.format(new Date(snapshot.updatedAt))}（日本時間）`;
    updated.hidden = false;
    retry.hidden = true;

    if (releases.size === 0) {
      version.replaceChildren(new Option("選択できるバージョンがありません"));
      status.textContent = "公開済みのリリースはまだありません。";
      if (retryFocused) document.querySelector("#distribution-heading").focus();
      return;
    }

    const options = [...releases.values()].map((release) => {
      const description = release.prerelease ? "プレリリース" : "安定版";
      const latest = release.tag === snapshot.latestTag ? "・最新版" : "";
      return new Option(`${release.tag}（${description}${latest}）`, release.tag);
    });
    version.replaceChildren(...options);
    version.value = snapshot.latestTag;
    version.disabled = false;
    renderRelease();
    if (retryFocused) version.focus();
  } catch {
    version.replaceChildren(new Option("一覧を取得できませんでした"));
    retry.hidden = false;
    retry.disabled = false;
    status.textContent = "バージョン一覧を取得できませんでした。再試行するか、GitHub Releases をご確認ください。";
    if (retryFocused) retry.focus();
  }
}

version.addEventListener("change", renderRelease);
retry.addEventListener("click", load);
load();
