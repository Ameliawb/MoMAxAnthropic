// GET /api/moma-test                         -> a random work on view (raw + normalized)
// GET /api/moma-test?search=river            -> raw search response
// GET /api/moma-test?search=river&searchtype=title
// Use this to see the real field names the MoMA API returns. Delete before the final demo.

import { momaRaw, normalize } from "./_lib.js";

export default async function handler(req, res) {
  try {
    const { search, searchtype = process.env.MOMA_SEARCHTYPE || "keyword" } = req.query;
    const raw = search
      ? await momaRaw("objects", { searchtype, search })
      : await momaRaw("objects/random", { onview: 1 });
    const list = Array.isArray(raw) ? raw : raw?.objects || raw?.results || [raw];
    res.status(200).json({ normalizedFirst: normalize(list[0] || {}), raw });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
