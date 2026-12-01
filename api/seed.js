// POST /api/seed
// Body: { seed: string }  (the signed seed returned by /api/reflect)
// "Leave a seed for whoever comes next": adds this garden's themes, archetypes and chosen works
// to the shared network. Never names, relationships or journeys. Only accepts seeds signed by /api/reflect.

import { openSeed, recordReflection, networkEnabled } from "./_network.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    if (!networkEnabled()) return res.status(200).json({ planted: false, reason: "network off" });
    const p = openSeed((req.body || {}).seed);
    if (!p) return res.status(400).json({ planted: false, reason: "not a seed this garden grew" });
    await recordReflection(p);
    res.status(200).json({ planted: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ planted: false, error: e.message });
  }
}
