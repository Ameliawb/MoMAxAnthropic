// POST /api/seed
// Body: { seed: string }  (the signed seed returned by /api/reflect)
// "Leave a seed for whoever comes next": adds this garden's themes, archetypes and chosen works
// to the shared network. Never names, relationships or journeys. Only accepts seeds signed by /api/reflect.

import { openSeed, recordSeed, networkEnabled } from "./_network.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    if (!networkEnabled()) return res.status(200).json({ planted: false, reason: "network off" });
    const seed = (req.body || {}).seed;
    const p = openSeed(seed);
    if (!p) return res.status(400).json({ planted: false, reason: "not a seed this garden grew" });
    const planted = await recordSeed(p, String(seed).split(".")[1] || "");
    res.status(200).json({ planted, reason: planted ? undefined : "already planted" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ planted: false, error: e.message });
  }
}
