// GET /api/network — the shared mycelium network: how many gardens have reflected,
// recent themes, and the MoMA works companions return to most. Read-only.

import { readNetwork } from "./_network.js";

export default async function handler(req, res) {
  try {
    res.setHeader("cache-control", "public, s-maxage=20, stale-while-revalidate=60");
    res.status(200).json(await readNetwork());
  } catch (e) {
    console.error(e);
    res.status(200).json({ enabled: false, count: 0, themes: [], artworks: [] });
  }
}
