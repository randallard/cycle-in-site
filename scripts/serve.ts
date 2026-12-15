// A small static server for the built site, for the browser tests and for looking at a build
// locally: `pnpm serve` (or `OUT_DIR=dist-fixture BASE=/site/ PORT=4319 node scripts/serve.ts`).
// It serves only files inside the output folder, under the base path, as GitHub Pages would.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";

const root = resolve(process.env["OUT_DIR"] ?? "dist");
const base = process.env["BASE"] ?? "/";
const port = Number(process.env["PORT"] ?? 4319);
const TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".xml": "application/atom+xml; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

async function file(path: string): Promise<string | null> {
  try {
    const s = await stat(path);
    if (s.isFile()) return path;
    if (s.isDirectory()) return await file(join(path, "index.html"));
  } catch {
    // Not there.
  }
  return null;
}

createServer((req, res) => {
  void (async () => {
    const url = new URL(req.url ?? "/", "http://localhost");
    let found: string | null = null;
    if (url.pathname.startsWith(base)) {
      const target = normalize(join(root, decodeURIComponent(url.pathname.slice(base.length))));
      if (target === root || target.startsWith(root + sep)) found = await file(target);
    }
    if (found === null) {
      res.writeHead(404, { "content-type": TYPES[".html"] });
      res.end(await readFile(join(root, "404.html")).catch(() => "Not found"));
      return;
    }
    res.writeHead(200, { "content-type": TYPES[extname(found)] ?? "application/octet-stream" });
    res.end(await readFile(found));
  })();
}).listen(port, "127.0.0.1", () => {
  console.log(`Serving ${root} at http://127.0.0.1:${String(port)}${base}`);
});
