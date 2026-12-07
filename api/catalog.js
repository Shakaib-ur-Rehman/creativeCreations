// GET  /api/catalog  -> the admin's product changes (public, used by the shop)
// PUT  /api/catalog  -> save changes (admin password required)
import { cleanCatalog, deleteImages, handle, HttpError, json, readBody, readCatalog, requireAdmin, writeCatalog } from "../lib/backend.js";

export default {
  fetch: handle(async request => {
    if (request.method === "GET") {
      const { catalog, etag } = await readCatalog();
      // Short CDN cache so a busy shop doesn't read storage on every visit.
      return json({ catalog, etag }, 200, { "Cache-Control": "public, max-age=0, s-maxage=15, stale-while-revalidate=60" });
    }
    if (request.method === "PUT") {
      await requireAdmin(request);
      let body;
      try { body = JSON.parse((await readBody(request, 1024 * 1024)).toString("utf8")); }
      catch (e) { if (e instanceof HttpError) throw e; throw new HttpError(400, "Invalid data."); }
      const next = cleanCatalog(body.catalog);
      const { catalog: prev } = await readCatalog();
      const etag = await writeCatalog(next, body.etag || null);
      // Remove photos that are no longer used by any product.
      const keep = new Set(next.items.flatMap(i => i.images));
      await deleteImages((prev.items || []).flatMap(i => i.images || []).filter(u => !keep.has(u)));
      return json({ catalog: next, etag });
    }
    return json({ error: "Method not allowed" }, 405, { Allow: "GET, PUT" });
  }),
};
