// Shared server code for the admin panel: storage, password check and data validation.
// Online (Vercel) everything is kept in Vercel Blob. On your computer (`npm run start`,
// no BLOB_READ_WRITE_TOKEN) it is kept in data/catalog.json and public/uploads/.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LOCAL_CATALOG = path.join(ROOT, "data", "catalog.json");
const LOCAL_UPLOADS = path.join(ROOT, "public", "uploads");
const CATALOG_PATH = "catalog.json";
const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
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

/* ---------- Catalogue ---------- */
const EMPTY = { version: 1, updatedAt: null, items: [] };

// Returns { catalog, etag }. etag lets a save detect that someone else saved in between.
export async function readCatalog() {
  if (!useBlob()) {
    try { return { catalog: JSON.parse(await readFile(LOCAL_CATALOG, "utf8")), etag: "local" }; }
    catch (e) { if (e.code === "ENOENT") return { catalog: EMPTY, etag: null }; throw e; }
  }
  const { get } = await blob();
  const res = await get(CATALOG_PATH, { access: "public" });
  if (!res || res.statusCode !== 200 || !res.stream) return { catalog: EMPTY, etag: null };
  const text = await new Response(res.stream).text();
  return { catalog: JSON.parse(text), etag: res.blob.etag };
}

export async function writeCatalog(catalog, etag) {
  if (!useBlob()) {
    await mkdir(path.dirname(LOCAL_CATALOG), { recursive: true });
    await writeFile(LOCAL_CATALOG, JSON.stringify(catalog, null, 2));
    return "local";
  }
  const { put, BlobPreconditionFailedError } = await blob();
  try {
    const res = await put(CATALOG_PATH, JSON.stringify(catalog), {
      access: "public", contentType: "application/json", cacheControlMaxAge: 60,
      // First save: refuse to overwrite. Later saves: only if nobody saved since this admin loaded the data.
      allowOverwrite: Boolean(etag), ...(etag ? { ifMatch: etag } : {}),
    });
    return res.etag;
  } catch (e) {
    if (e instanceof BlobPreconditionFailedError || /already exists/i.test(e.message))
      throw new HttpError(409, "The shop data changed since you opened the admin panel (or is still updating). Wait a minute, reload the page and make your change again.");
    throw e;
  }
}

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
