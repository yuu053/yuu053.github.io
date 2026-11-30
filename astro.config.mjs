import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { fileURLToPath } from "node:url";
import { staticFiles } from "./scripts/static-files.mjs";

const target = new URL(process.env.SITE_URL || "https://yuu053.github.io/");
if (target.protocol !== "https:" || target.username || target.password || target.search || target.hash) {
  throw new Error("SITE_URL には HTTPS の公開先URLを指定してください。");
}

export default defineConfig({
  site: target.origin,
  base: target.pathname,
  trailingSlash: "always",
  output: "static",
  integrations: [mdx()],
  markdown: { shikiConfig: { theme: "github-dark" } },
  devToolbar: { enabled: false },
  vite: {
    plugins: [{
      name: "serve-built-search-and-releases",
      apply: "serve",
      configureServer(server) {
        const base = target.pathname.replace(/\/?$/, "/");
        const serve = staticFiles(fileURLToPath(new URL("./dist/", import.meta.url)), base);
        server.middlewares.use((request, response, next) => {
          const path = new URL(request.url, "http://localhost").pathname;
          const local = path.slice(base.length);
          if (path.startsWith(base) && (local.startsWith("pagefind/") || /^projects\/[a-z0-9-]+\/download\/releases\.json$/.test(local))) {
            return serve(request, response);
          }
          next();
        });
      },
    }],
  },
});
