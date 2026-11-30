import { getCollection, type CollectionEntry } from "astro:content";

export const navigation = [
  { path: "", label: "Home" },
  { path: "projects/", label: "Projects" },
  { path: "optimization/", label: "Optimization" },
  { path: "research/", label: "Research" },
  { path: "comparison/", label: "Comparison" },
  { path: "articles/", label: "Articles" },
  { path: "about/", label: "About" },
] as const;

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
