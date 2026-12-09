// Shared server code for the admin panel: storage, password check and data validation.
// Online (Vercel) everything is kept in Vercel Blob. On your computer (`npm run start`,
// no BLOB_READ_WRITE_TOKEN) it is kept in data/catalog.json and public/uploads/.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LOCAL_DATA = path.join(ROOT, "data");
const LOCAL_UPLOADS = path.join(ROOT, "public", "uploads");
const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
// Online (Vercel) the server's own folder is read-only, so saving needs a connected Blob store.
const NO_STORAGE = "Online storage is not connected, so changes cannot be saved. In Vercel open your project → Storage → Create → Blob (choose Public access), connect it to this project, then redeploy.";
function requireWritable() { if (process.env.VERCEL) throw new HttpError(503, NO_STORAGE); }
const blob = () => import("@vercel/blob");

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // Vercel functions accept at most 4.5 MB per request
const CATS = ["jewellery", "decor", "gifts", "nikah"];
const BLOB_URL = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/products\/[\w\-.%]+$/;
const LOCAL_URL = /^\/uploads\/[\w.-]+$/;

/* ---------- Responses ---------- */
export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers } });
export class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
export const handle = fn => async request => {
  try { return await fn(request); }
  catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error(e);
    // Storage problems: say what went wrong instead of a generic error.
    if (/^Blob/.test(e?.name || "") || /vercel blob|blob store|blob\.vercel/i.test(e?.message || "")) {
      const privateStore = /private/i.test(e.message || "");
      return json({ error: privateStore
        ? "Your Vercel Blob store is set to Private, but the shop needs a Public store for product photos. In Vercel → Storage, create a new Blob store with Public access, connect it to this project (disconnect the private one) and redeploy."
        : `Online storage error: ${e.message}` }, 500);
    }
    if (e && (e.code === "EROFS" || e.code === "EACCES" || e.code === "EPERM")) return json({ error: process.env.VERCEL ? NO_STORAGE : `Cannot save files on this computer (${e.code}). Check the folder permissions.` }, 500);
    return json({ error: "Something went wrong on the server. Please try again." }, 500);
  }
};

/* ---------- Admin password ---------- */
const digest = s => createHash("sha256").update(String(s)).digest();
export async function requireAdmin(request) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected.length < 8)
    throw new HttpError(503, "Admin is not set up yet: add an ADMIN_PASSWORD (at least 8 characters) to the environment variables.");
  const given = request.headers.get("x-admin-password") || "";
  if (!timingSafeEqual(digest(given), digest(expected))) {
    await new Promise(r => setTimeout(r, 700)); // slow down password guessing
    throw new HttpError(401, "Wrong password.");
  }
}

/* ---------- Stored JSON files (catalogue, reviews) ---------- */
const EMPTY = { version: 1, updatedAt: null, items: [] };

// Returns { data, etag }. etag lets a save detect that someone else saved in between.
export async function readJson(name, empty = EMPTY) {
  if (!useBlob()) {
    try { return { data: JSON.parse(await readFile(path.join(LOCAL_DATA, name), "utf8")), etag: "local" }; }
    catch (e) { if (e.code === "ENOENT") return { data: structuredClone(empty), etag: null }; throw e; }
  }
  const latest = await latestVersion(name);
  if (latest) return { data: await fetchJson(latest.url), etag: latest.pathname };
  // Data saved before versioned files existed (one file that was overwritten in place).
  const { head } = await blob();
  const old = await head(name).catch(() => null);
  if (!old) return { data: structuredClone(empty), etag: null };
  return { data: await fetchJson(`${old.url}?v=${encodeURIComponent(old.etag || Date.now())}`), etag: LEGACY };
}

/* Online, every save is a new file with its own address (store/catalog/<time>-<random>.json).
   Vercel caches public files for at least a minute, so overwriting one file meant reads
   could return an older copy and saves were refused as "changed". New addresses are never
   stale, and listing the folder (not cached) always finds the newest one. */
const LEGACY = "legacy";
const KEEP_VERSIONS = 5;
const versionDir = name => `store/${name.replace(/\.json$/, "")}/`;
async function listVersions(name) {
  const { list } = await blob();
  const all = [];
  let cursor;
  do {
    const page = await list({ prefix: versionDir(name), limit: 1000, cursor });
    all.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return all.sort((a, b) => a.pathname.localeCompare(b.pathname)); // oldest first
}
const latestVersion = async name => (await listVersions(name)).at(-1) || null;
async function fetchJson(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Vercel Blob read failed (${res.status})`);
  return res.json();
}
const CONFLICT = "Someone else saved the shop data at the same moment. Reload the page and make your change again.";

export async function writeJson(name, data, etag) {
  if (!useBlob()) {
    requireWritable();
    await mkdir(LOCAL_DATA, { recursive: true });
    await writeFile(path.join(LOCAL_DATA, name), JSON.stringify(data, null, 2));
    return "local";
  }
  const { put, del } = await blob();
  // Only save if nothing newer was saved since this data was read.
  const current = (await latestVersion(name))?.pathname || null;
  const base = etag === LEGACY ? null : etag || null;
  if (current !== base) throw new HttpError(409, CONFLICT);
  const pathname = `${versionDir(name)}${String(Date.now()).padStart(15, "0")}-${randomBytes(4).toString("hex")}.json`;
  await put(pathname, JSON.stringify(data), {
    access: "public", contentType: "application/json", addRandomSuffix: false, cacheControlMaxAge: 31536000,
  });
  // Two saves at the same instant: the first one wins, the other is undone and retried.
  const versions = await listVersions(name);
  const newer = versions.filter(v => !base || v.pathname > base);
  if (newer.length > 1 && newer[0].pathname !== pathname) {
    await del(pathname).catch(() => {});
    throw new HttpError(409, CONFLICT);
  }
  // Keep a few old versions (handy for recovery), delete the rest.
  const old = versions.slice(0, Math.max(0, versions.length - KEEP_VERSIONS)).map(v => v.url);
  if (old.length) await del(old).catch(e => console.error("cleanup", e));
  return pathname;
}

// Read, change and save, retrying if someone else saved at the same moment.
export async function updateJson(name, change) {
  for (let attempt = 0; ; attempt++) {
    const { data, etag } = await readJson(name);
    const result = change(data);
    try { await writeJson(name, data, etag); return result; }
    catch (e) {
      if (!(e instanceof HttpError && e.status === 409) || attempt >= 3) throw e;
      await new Promise(r => setTimeout(r, 400 + attempt * 600));
    }
  }
}

/* ---------- Catalogue ---------- */
const CATALOG_PATH = "catalog.json";
export async function readCatalog() { const { data, etag } = await readJson(CATALOG_PATH); return { catalog: data, etag }; }
export const writeCatalog = (catalog, etag) => writeJson(CATALOG_PATH, catalog, etag);

/* ---------- Validation ---------- */
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const money = v => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= 0 && n <= 10_000_000 ? n : null; };
export const isOurImage = u => typeof u === "string" && (useBlob() ? BLOB_URL : LOCAL_URL).test(u);

export function cleanCatalog(input) {
  if (!input || !Array.isArray(input.items)) throw new HttpError(400, "Invalid data.");
  if (input.items.length > 300) throw new HttpError(400, "Too many products (max 300).");
  const seen = new Set();
  const items = input.items.map(it => {
    const id = Number(it && it.id);
    if (!Number.isInteger(id) || id < 1 || id > 1e9 || seen.has(id)) throw new HttpError(400, "Invalid product id.");
    seen.add(id);
    const price = money(it.price);
    if (price === null) throw new HttpError(400, `Price for product ${id} is not a valid number.`);
    const name = str(it.name, 80);
    if (!name) throw new HttpError(400, `Product ${id} needs a name.`);
    const was = it.was === null || it.was === "" || it.was === undefined ? null : money(it.was);
    return {
      id, name, nameUr: str(it.nameUr, 80), price, was: was && was > price ? was : null,
      cat: CATS.includes(it.cat) ? it.cat : "gifts",
      badge: str(it.badge, 20), desc: str(it.desc, 600), descUr: str(it.descUr, 600),
      icon: [...str(it.icon, 8)].slice(0, 2).join(""),
      images: (Array.isArray(it.images) ? it.images : []).filter(isOurImage).slice(0, 8),
      hidden: it.hidden === true,
    };
  });
  return { version: 1, updatedAt: new Date().toISOString(), items };
}

/* ---------- Images ---------- */
const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
function sniff(buf) {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function saveImage(buf) {
  if (!buf.length) throw new HttpError(400, "No image received.");
  if (buf.length > MAX_IMAGE_BYTES) throw new HttpError(413, "Image is too big (max 4 MB).");
  const type = sniff(buf);
  if (!type) throw new HttpError(415, "Only JPG, PNG or WebP images can be uploaded.");
  const name = `${Date.now()}-${randomBytes(6).toString("hex")}.${TYPES[type]}`;
  if (!useBlob()) {
    requireWritable();
    await mkdir(LOCAL_UPLOADS, { recursive: true });
    await writeFile(path.join(LOCAL_UPLOADS, name), buf);
    return `/uploads/${name}`;
  }
  const { put } = await blob();
  const res = await put(`products/${name}`, buf, { access: "public", contentType: type, addRandomSuffix: true });
  return res.url;
}

export async function deleteImages(urls) {
  const ours = urls.filter(isOurImage);
  if (!ours.length) return;
  if (!useBlob()) {
    await Promise.all(ours.map(u => unlink(path.join(LOCAL_UPLOADS, path.basename(u))).catch(() => {})));
    return;
  }
  const { del } = await blob();
  await del(ours).catch(e => console.error("Could not delete old images", e));
}

export async function readBody(request, limit) {
  const len = Number(request.headers.get("content-length") || 0);
  if (len > limit) throw new HttpError(413, "Upload is too big.");
  const buf = Buffer.from(await request.arrayBuffer());
  if (buf.length > limit) throw new HttpError(413, "Upload is too big.");
  return buf;
}
