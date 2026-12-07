// POST   /api/upload (admin password required): body is the image file. Returns { url }.
// DELETE /api/upload (admin password required): body { urls: [...] } removes photos that were
//        uploaded but never saved to a product (for example when the admin presses Cancel).
import { deleteImages, handle, HttpError, json, MAX_IMAGE_BYTES, readBody, readCatalog, requireAdmin, saveImage } from "../lib/backend.js";

export default {
  fetch: handle(async request => {
    if (request.method === "POST") {
      await requireAdmin(request);
      const url = await saveImage(await readBody(request, MAX_IMAGE_BYTES));
      return json({ url });
    }
    if (request.method === "DELETE") {
      await requireAdmin(request);
      let urls;
      try { urls = JSON.parse((await readBody(request, 64 * 1024)).toString("utf8")).urls; }
      catch (e) { if (e instanceof HttpError) throw e; throw new HttpError(400, "Invalid data."); }
      if (!Array.isArray(urls)) throw new HttpError(400, "Invalid data.");
      const { catalog } = await readCatalog();
      const used = new Set((catalog.items || []).flatMap(i => i.images || []));
      await deleteImages(urls.slice(0, 50).filter(u => !used.has(u)));
      return json({ ok: true });
    }
    return json({ error: "Method not allowed" }, 405, { Allow: "POST, DELETE" });
  }),
};
