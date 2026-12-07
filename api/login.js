// POST /api/login: checks the admin password (sent in the x-admin-password header).
import { handle, json, requireAdmin } from "../lib/backend.js";

export default {
  fetch: handle(async request => {
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, { Allow: "POST" });
    await requireAdmin(request);
    return json({ ok: true });
  }),
};
