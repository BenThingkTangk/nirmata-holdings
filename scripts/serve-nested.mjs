#!/usr/bin/env node
/**
 * Simulates deploy_website's hosting shape: the export is served from a *nested*
 * path prefix, not the origin root, and anything requested outside that prefix
 * 404s. If the bundle still contains an absolute `/_next/...` reference, this
 * server will report it as a 404 instead of silently succeeding.
 */
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { join, extname, normalize } from "node:path";

const ROOT = process.env.EXPORT_DIR ?? "out";
const PREFIX = process.env.NESTED_PREFIX ?? "/computer/a/nirmata-impact-preview";
const PORT = Number(process.env.PORT ?? 3200);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  let path = decodeURIComponent(url.pathname);

  if (!path.startsWith(PREFIX)) {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end(`404 outside nested prefix: ${path}\n`);
    console.log("MISS(outside-prefix)", path);
    return;
  }
  path = path.slice(PREFIX.length) || "/";
  if (path.endsWith("/")) path += "index.html";

  const file = join(ROOT, normalize(path).replace(/^(\.\.[/\\])+/, ""));
  if (!existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end(`404 ${path}\n`);
    console.log("MISS", path);
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(PORT, "127.0.0.1", () => {
  console.log(`nested export server: http://127.0.0.1:${PORT}${PREFIX}/ -> ${ROOT}`);
});
