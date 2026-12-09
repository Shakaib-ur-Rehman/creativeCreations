// Local web server for the shop: `npm run start`
// Serves the public/ folder and runs the same /api functions that Vercel runs online.
import http from "node:http";
import { readFile, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, "public");

// Load settings such as ADMIN_PASSWORD from a .env file, if there is one.
try {
  for (const line of readFileSync(path.join(ROOT, ".env"), "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
} catch {}

const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml", ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8",
};
const API = {
  "/api/catalog": () => import("./api/catalog.js"),
  "/api/upload": () => import("./api/upload.js"),
  "/api/login": () => import("./api/login.js"),
  "/api/reviews": () => import("./api/reviews.js"),
};

async function runApi(load, req, res) {
  const body = req.method === "GET" || req.method === "HEAD" ? undefined : req;
  const request = new Request(new URL(req.url, `http://${req.headers.host || "localhost"}`), {
    method: req.method, headers: req.headers, body, duplex: "half",
  });
  const response = await (await load()).default.fetch(request);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}

http.createServer((req, res) => {
  let urlPath;
  try { urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname); }
  catch { res.writeHead(400); return res.end("Bad request"); }

  if (API[urlPath]) {
    return runApi(API[urlPath], req, res).catch(e => {
      console.error(e);
      if (!res.headersSent) res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Server error" }));
    });
  }

  if (urlPath === "/admin" || urlPath === "/admin/") urlPath = "/admin.html";   // short admin address
  if (urlPath.endsWith("/")) urlPath += "index.html";
  const file = path.join(PUBLIC, urlPath);
  const rel = path.relative(PUBLIC, file);
  if (rel.startsWith("..") || path.isAbsolute(rel) || rel.split(path.sep).some(p => p.startsWith("."))) {
    res.writeHead(404); return res.end("Not found");
  }
  readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(data);
  });
}).listen(PORT, () => {
  console.log(`\n  ✦ Creative Creations is running at http://localhost:${PORT}`);
  console.log(`    Admin panel: http://localhost:${PORT}/admin`);
  if (!process.env.ADMIN_PASSWORD) console.log("    (Admin login is off: put ADMIN_PASSWORD=your-password in a .env file to turn it on.)");
  console.log("    Press Ctrl+C to stop.\n");
});
