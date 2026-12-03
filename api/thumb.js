// GET /api/thumb?id=<MoMA object id>
// Looks up one work's image and redirects to /api/image, so the community garden can show
// a thumbnail for seeds planted before images were stored with them. Cached for a week.

import { momaRaw, normalize } from "./_lib.js";

export default async function handler(req, res) {
  const id = String(req.query.id || "").replace(/[^0-9]/g, "").slice(0, 12);
  if (!id) return res.status(400).json({ error: "bad id" });
  const tries = [() => momaRaw(`objects/${id}`), () => momaRaw("objects", { searchtype: "objectid", search: id })];
  for (const t of tries) {
    try {
      const raw = await t();
      const list = Array.isArray(raw) ? raw : raw?.objects || raw?.results || raw?.data || [raw];
      const hit = list.map(normalize).find((w) => w && w.image && (!w.id || String(w.id) === id)) || null;
      if (hit) {
        res.setHeader("cache-control", "public, max-age=86400, s-maxage=604800");
        return res.redirect(302, "/api/image?u=" + encodeURIComponent(hit.image));
      }
    } catch (e) { /* try the next shape */ }
  }
  res.setHeader("cache-control", "public, max-age=600, s-maxage=3600");
  res.status(404).json({ error: "no image for this work" });
}
