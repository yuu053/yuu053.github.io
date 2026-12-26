import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const category = z.enum(["Research", "Optimization", "Comparison", "Articles"]);
const entries = defineCollection({
  loader: glob({ base: "./src/content/entries", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    abstract: z.string().min(1).optional(),
    category,
    alsoIn: z.array(category).default([]),
    tags: z.array(z.string()).min(1),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    thumbnail: z.object({ file: z.string(), alt: z.string() }).optional(),
    technologies: z.array(z.string()).default([]),
    status: z.enum(["実測", "設計記録", "技術解説", "検証中", "サンプル"]),
    related: z.array(reference("entries")).default([]),
    github: z.url().optional(),
    references: z.array(z.object({ title: z.string(), url: z.url() })).default([]),
    permalink: z.string().regex(/^[a-z0-9-]+(?:\/[a-z0-9-]+)*\/$/).optional(),
  }),
});

export const collections = { entries };
