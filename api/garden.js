// GET /api/garden?n=200 — the community garden: every seed visitors have left, newest first.
// Each seed holds only themes, kinds of kin and the MoMA works chosen, never names or journeys.

import { readGarden } from "./_network.js";

export default async function handler(req, res) {
  try {
    const n = Math.min(500, Math.max(0, parseInt(req.query?.n ?? "200", 10) || 0));
    res.setHeader("cache-control", "public, s-maxage=10, stale-while-revalidate=30");
    res.status(200).json(await readGarden(n));
  } catch (e) {
    console.error(e);
    res.status(200).json({ enabled: false, reason: "database error: " + String(e.message || e).slice(0, 80), count: 0, seeds: [] });
  }
}
