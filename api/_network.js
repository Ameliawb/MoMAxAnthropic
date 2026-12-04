import { createHmac, timingSafeEqual } from "node:crypto";
// The shared mycelium network: an anonymous record of everyone's reflections.
// Stores ONLY: a count, recent themes, archetypes, and which MoMA works companions chose.
// Never stores journeys, companion names, relationships or traits.
// Uses the Upstash Redis REST API (set up through Vercel Storage), no extra packages.

// Vercel's Storage integration sometimes prefixes these names (e.g. KIN_GARDEN_KV_REST_API_URL),
// so accept the plain names first, then any variable that ends with them. Never the read-only token.
const envEnding = (ends) => {
  for (const e of ends) if (process.env[e]) return process.env[e];
  const keys = Object.keys(process.env);
  for (const e of ends) { const k = keys.find((k) => k.endsWith("_" + e) && !k.includes("READ_ONLY")); if (k) return process.env[k]; }
  return undefined;
};
const URL_ = envEnding(["KV_REST_API_URL", "UPSTASH_REDIS_REST_URL"]);
const TOKEN = envEnding(["KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN"]);

export const networkEnabled = () => Boolean(URL_ && TOKEN);
// Why the network is off, in plain words (no secrets): for /api/garden and the community garden page.
export const networkReason = () => (URL_ && TOKEN ? "ok" : !URL_ && !TOKEN ? "no database settings found in this deployment" : !URL_ ? "database URL missing" : "database token missing");

async function pipeline(commands) {
  const res = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error(`Redis ${res.status}`);
  return (await res.json()).map((r) => r.result);
}

const clean = (s, n) => String(s || "").replace(/[\r\n\t]/g, " ").trim().slice(0, n);

// Called by /api/reflect only when the visitor opted in.
export async function recordReflection({ themes = [], archetypes = [], artworks = [] }) {
  if (!networkEnabled()) return;
  const cmds = [["INCR", "kg:count"]];
  for (const t of themes.slice(0, 6).map((t) => clean(t, 40)).filter(Boolean)) cmds.push(["LPUSH", "kg:themes", t.toLowerCase()]);
  cmds.push(["LTRIM", "kg:themes", "0", "39"]);
  for (const a of archetypes.slice(0, 4)) cmds.push(["HINCRBY", "kg:archetypes", clean(a, 20), "1"]);
  for (const w of artworks.slice(0, 4)) {
    if (!w?.id) continue;
    const id = clean(w.id, 20);
    cmds.push(["ZINCRBY", "kg:art", "1", id]);
    cmds.push(["HSET", "kg:artinfo", id, JSON.stringify({ title: clean(w.title, 160), artist: clean(w.artist, 100), url: clean(w.url, 200) })]);
  }
  await pipeline(cmds);
}

export async function readNetwork() {
  if (!networkEnabled()) return { enabled: false, count: 0, themes: [], artworks: [] };
  const [count, themes, top] = await pipeline([
    ["GET", "kg:count"],
    ["LRANGE", "kg:themes", "0", "39"],
    ["ZREVRANGE", "kg:art", "0", "4", "WITHSCORES"],
  ]);
  const ids = [];
  for (let i = 0; i < (top || []).length; i += 2) ids.push({ id: top[i], times: Number(top[i + 1]) });
  let info = [];
  if (ids.length) [info] = await pipeline([["HMGET", "kg:artinfo", ...ids.map((x) => x.id)]]);
  const artworks = ids.map((x, i) => ({ ...x, ...(safeParse(info?.[i]) || {}) })).filter((a) => a.title);
  // unique recent themes, newest first
  const seen = new Set();
  const uniq = (themes || []).filter((t) => (seen.has(t) ? false : seen.add(t))).slice(0, 12);
  return { enabled: true, count: Number(count || 0), themes: uniq, artworks };
}

function safeParse(s) { try { return JSON.parse(s); } catch { return null; } }

// ---- Seeds: a reflection's shareable threads, signed so only real reflections can be planted ----
const SECRET = process.env.SEED_SECRET || TOKEN || "";
const mac = (s) => createHmac("sha256", SECRET).update(s).digest("base64url");

export function signSeed(payload) {
  if (!SECRET) return null;
  const body = Buffer.from(JSON.stringify({ ...payload, t: Date.now() })).toString("base64url");
  return `${body}.${mac(body)}`;
}

// Returns the payload if the seed is genuine and less than a day old, else null.
export function openSeed(seed) {
  if (!SECRET || typeof seed !== "string" || seed.length > 8000) return null;
  const [body, sig] = seed.split(".");
  if (!body || !sig) return null;
  const a = Buffer.from(sig), b = Buffer.from(mac(body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const p = safeParse(Buffer.from(body, "base64url").toString());
  if (!p || Date.now() - p.t > 864e5) return null;
  return p;
}

// ---- The community garden: every planted seed, kept as its own record (no names, no journeys) ----
// Each seed is accepted once (its signature is remembered), so the count is honest.
export async function recordSeed(p, sig) {
  if (!networkEnabled()) return false;
  const id = clean(sig, 64);
  const [added] = await pipeline([["SADD", "kg:planted", id]]);
  if (!added) return false;
  const entry = {
    t: Date.now(),
    themes: (p.themes || []).slice(0, 6).map((t) => clean(t, 40).toLowerCase()).filter(Boolean),
    archetypes: (p.archetypes || []).slice(0, 4).map((a) => clean(a, 20)),
    kin: (p.kin || []).slice(0, 4).map((k) => clean(k, 70).toLowerCase()).filter(Boolean),
    works: (p.artworks || []).slice(0, 4).filter((w) => w && w.id).map((w) => ({ id: clean(w.id, 20), title: clean(w.title, 160), artist: clean(w.artist, 100), url: clean(w.url, 200), ...(typeof w.image === "string" && /^https:\/\//.test(w.image) ? { image: w.image.slice(0, 300) } : {}) })),
  };
  await pipeline([["LPUSH", "kg:seeds", JSON.stringify(entry)], ["LTRIM", "kg:seeds", "0", "499"], ["INCR", "kg:seedcount"]]);
  await recordReflection(p);
  return true;
}

export async function readGarden(n = 200) {
  if (!networkEnabled()) return { enabled: false, reason: networkReason(), count: 0, seeds: [] };
  const [count, list] = await pipeline([["GET", "kg:seedcount"], ["LRANGE", "kg:seeds", "0", String(Math.max(0, n - 1))]]);
  return { enabled: true, count: Number(count || 0), seeds: n > 0 ? (list || []).map(safeParse).filter(Boolean) : [] };
}
