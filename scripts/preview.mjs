import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    port: { type: "string", default: "4173" },
    directory: { type: "string", default: "dist" },
    base: { type: "string", default: "/" },
  },
});
const root = resolve(values.directory);
const port = Number(values.port);
const base = values.base.endsWith("/") ? values.base : `${values.base}/`;
if (!/^\/(?:[a-zA-Z0-9._-]+\/)*$/.test(base) || !Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("--base または --port の指定が不正です。");
}
await stat(join(root, "index.html"));

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".csv": "text/csv; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, "http://127.0.0.1");
    if (!url.pathname.startsWith(base)) return response.writeHead(404).end("Not found");
    let path = resolve(root, decodeURIComponent(url.pathname.slice(base.length)));
    const subpath = relative(root, path);
    if (subpath === ".." || subpath.startsWith(`..${sep}`) || isAbsolute(subpath)) {
      return response.writeHead(404).end("Not found");
    }
    let info = await stat(path);
    if (info.isDirectory()) {
      if (!url.pathname.endsWith("/")) {
        return response.writeHead(308, { Location: `${url.pathname}/${url.search}` }).end();
      }
      path = join(path, "index.html");
      info = await stat(path);
    }
    if (!info.isFile() || !types[extname(path)]) return response.writeHead(404).end("Not found");

    response.writeHead(200, { "Content-Type": types[extname(path)], "Content-Length": info.size, "Cache-Control": "no-cache" });
    if (request.method === "HEAD") return response.end();
    createReadStream(path).on("error", () => response.destroy()).pipe(response);
  } catch {
    response.writeHead(404).end("Not found");
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`Preview: http://127.0.0.1:${port}${base}`);
});
