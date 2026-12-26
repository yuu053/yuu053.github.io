import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, isAbsolute, join, relative, resolve, sep } from "node:path";

const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".csv": "text/csv; charset=utf-8",
  ".zip": "application/zip",
  ".xml": "application/xml; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".mp4": "video/mp4", ".webm": "video/webm", ".vtt": "text/vtt; charset=utf-8",
  ".wasm": "application/wasm", ".pagefind": "application/octet-stream",
  ".pf_fragment": "application/octet-stream", ".pf_index": "application/octet-stream",
  ".pf_meta": "application/octet-stream", ".pf_filter": "application/octet-stream",
};

export function staticFiles(root, base) {
  return async (request, response) => {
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
      const type = types[extname(path)];
      if (!info.isFile() || !type) return response.writeHead(404).end("Not found");
      const headers = { "Content-Type": type, "Content-Length": info.size, "Cache-Control": "no-cache" };
      let range;
      if (type.startsWith("video/")) {
        headers["Accept-Ranges"] = "bytes";
        const requested = request.headers.range;
        if (requested) {
          const match = /^bytes=(\d*)-(\d*)$/.exec(requested);
          if (!match || (!match[1] && !match[2])) {
            return response.writeHead(416, { "Content-Range": `bytes */${info.size}` }).end();
          }
          const start = match[1] ? Number(match[1]) : Math.max(0, info.size - Number(match[2]));
          const end = match[1] && match[2] ? Math.min(Number(match[2]), info.size - 1) : info.size - 1;
          if (start > end || start >= info.size) {
            return response.writeHead(416, { "Content-Range": `bytes */${info.size}` }).end();
          }
          range = { start, end };
          headers["Content-Length"] = end - start + 1;
          headers["Content-Range"] = `bytes ${start}-${end}/${info.size}`;
        }
      }
      response.writeHead(range ? 206 : 200, headers);
      if (request.method === "HEAD") return response.end();
      createReadStream(path, range).on("error", () => response.destroy()).pipe(response);
    } catch {
      response.writeHead(404).end("Not found");
    }
  };
}
