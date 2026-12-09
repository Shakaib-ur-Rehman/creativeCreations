// GET  /api/reviews          -> approved reviews (public, shown on the shop)
// GET  /api/reviews?all=1    -> every review, including ones waiting for approval (admin password required)
// POST /api/reviews          -> a customer submits a review; it waits for the admin to approve it
// PUT  /api/reviews          -> admin: { op: "add" | "approve" | "hide" | "delete", id?, review? }
import { randomBytes } from "node:crypto";
import { handle, HttpError, json, readBody, readJson, requireAdmin, updateJson } from "../lib/backend.js";

const FILE = "reviews.json";
const MAX_REVIEWS = 500;      // keeps the file small
const MAX_PENDING = 100;      // stops a flood of spam from piling up before the admin checks
const str = (v, max) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const newId = () => `r${Date.now().toString(36)}${randomBytes(3).toString("hex")}`;

function cleanReview(r, fromAdmin) {
  if (!r || typeof r !== "object") throw new HttpError(400, "Invalid review.");
  const name = str(r.name, 40), city = str(r.city, 40), text = str(r.text, 600);
  const rating = Math.round(Number(r.rating));
  if (!name) throw new HttpError(400, "Please enter your name.");
  if (!(rating >= 1 && rating <= 5)) throw new HttpError(400, "Please choose a star rating.");
  if (text.length < 10) throw new HttpError(400, "Please write a few words about your order (at least 10 characters).");
  if (!fromAdmin && /(https?:|www\.|\.(com|net|pk|xyz|ru)\b)/i.test(`${name} ${city} ${text}`))
    throw new HttpError(400, "Links are not allowed in reviews.");
  const product = Number(r.product);
  const date = fromAdmin && /^\d{4}-\d{2}-\d{2}$/.test(r.date || "") ? new Date(r.date + "T12:00:00Z").toISOString() : new Date().toISOString();
  return { id: newId(), name, city, rating, text, product: Number.isInteger(product) && product > 0 ? product : null, date,
    status: fromAdmin ? "approved" : "pending", source: fromAdmin ? "admin" : "site" };
}
const publicView = ({ id, name, city, rating, text, product, date }) => ({ id, name, city, rating, text, product, date });
const newestFirst = (a, b) => (a.date < b.date ? 1 : -1);

async function parse(request, limit) {
  try { return JSON.parse((await readBody(request, limit)).toString("utf8")); }
  catch (e) { if (e instanceof HttpError) throw e; throw new HttpError(400, "Invalid data."); }
}

export default {
  fetch: handle(async request => {
    const url = new URL(request.url);

    if (request.method === "GET") {
      const { data } = await readJson(FILE);
      if (url.searchParams.get("all")) {
        await requireAdmin(request);
        return json({ reviews: [...data.items].sort(newestFirst) });
      }
      const reviews = data.items.filter(r => r.status === "approved").sort(newestFirst).map(publicView);
      return json({ reviews }, 200, { "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=120" });
    }

    if (request.method === "POST") {
      const body = await parse(request, 8 * 1024);
      if (body.website) return json({ ok: true });            // hidden field only bots fill in
      const review = cleanReview(body, false);
      await updateJson(FILE, data => {
        if (data.items.filter(r => r.status === "pending").length >= MAX_PENDING)
          throw new HttpError(429, "We have a lot of reviews to check right now. Please try again in a day or two.");
        data.items.push(review);
        data.items = data.items.sort(newestFirst).slice(0, MAX_REVIEWS);
        data.updatedAt = new Date().toISOString();
      });
      return json({ ok: true });
    }

    if (request.method === "PUT") {
      await requireAdmin(request);
      const { op, id, review } = await parse(request, 16 * 1024);
      const items = await updateJson(FILE, data => {
        if (op === "add") { data.items.push(cleanReview(review, true)); data.items = data.items.sort(newestFirst).slice(0, MAX_REVIEWS); }
        else {
          const i = data.items.findIndex(r => r.id === id);
          if (i < 0) throw new HttpError(404, "That review no longer exists. Reload the page.");
          if (op === "approve") data.items[i].status = "approved";
          else if (op === "hide") data.items[i].status = "hidden";
          else if (op === "delete") data.items.splice(i, 1);
          else throw new HttpError(400, "Unknown action.");
        }
        data.updatedAt = new Date().toISOString();
        return data.items;
      });
      return json({ reviews: [...items].sort(newestFirst) });
    }

    return json({ error: "Method not allowed" }, 405, { Allow: "GET, POST, PUT" });
  }),
};
