import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { staticFiles } from "./static-files.mjs";

const { values } = parseArgs({ options: {
  port: { type: "string", default: "4173" },
  directory: { type: "string", default: "dist" },
  base: { type: "string", default: "/" },
} });
const root = resolve(values.directory);
const port = Number(values.port);
const base = values.base.endsWith("/") ? values.base : values.base + "/";
if (!/^\/(?:[a-zA-Z0-9._-]+\/)*$/.test(base) || !Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("--base または --port の指定が不正です。");
}
await stat(join(root, "index.html"));
createServer(staticFiles(root, base)).listen(port, "127.0.0.1", () => {
  console.log(`Preview: http://127.0.0.1:${port}${base}`);
});
