import { getCollection, type CollectionEntry } from "astro:content";

export const navigation = [
  { path: "projects/", id: "Projects", label: "制作物" },
  { path: "articles/", id: "Articles", label: "技術記事" },
  { path: "about/", id: "About", label: "プロフィール" },
  { path: "search/", id: "Search", label: "検索" },
] as const;

export const categoryNames = {
  Optimization: "最適化",
  Research: "描画の仕組み",
  Comparison: "手法の比較",
  Articles: "技術解説",
} as const;

export type Entry = CollectionEntry<"entries">;
export function sitePath(path = "") {
  return import.meta.env.BASE_URL.replace(/\/?$/, "/") + path.replace(/^\/+/, "");
}

export function entryPath(entry: Entry) {
  return sitePath(entry.data.permalink ?? `articles/${entry.id}/`);
}

export function dateLabel(date: Date) {
  return date.toISOString().slice(0, 10).replaceAll("-", ".");
}

export async function newestEntries() {
  return (await getCollection("entries")).sort((a, b) =>
    b.data.published.valueOf() - a.data.published.valueOf() || a.id.localeCompare(b.id));
}
