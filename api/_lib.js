// Shared helpers for the /api routes. Files starting with "_" are not routes on Vercel.

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const MOMA_BASE = "https://api.moma.org/api";

export const MODELS = {
  fast: process.env.CLAUDE_FAST_MODEL || "claude-haiku-5-5",
  poet: process.env.CLAUDE_POET_MODEL || "claude-sonnet-5-5",
  // The reflection in the world: the fast model by default so the kin come back quickly. Set CLAUDE_REFLECT_MODEL to the poet model for slower, richer writing.
  reflect: process.env.CLAUDE_REFLECT_MODEL || process.env.CLAUDE_FAST_MODEL || "claude-haiku-5-5",
};

// ---------- Claude ----------

export async function askClaude({ model, system, prompt, maxTokens = 1500 }) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY is not set");

  const res = await fetch(ANTHROPIC_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      system,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`Claude API ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.content.map((b) => b.text || "").join("");
}

// Pull the first complete JSON object out of a model reply, ignoring any text
// (or a second object) that comes before or after it.
export function parseJSON(text) {
  const cleaned = text.replace(/```(?:json)?/g, "");
  let start = cleaned.indexOf("{");
  while (start !== -1) {
    let depth = 0, inStr = false, esc = false;
    for (let i = start; i < cleaned.length; i++) {
      const ch = cleaned[i];
      if (inStr) {
        if (esc) esc = false;
        else if (ch === "\\") esc = true;
        else if (ch === '"') inStr = false;
        continue;
      }
      if (ch === '"') inStr = true;
      else if (ch === "{") depth++;
      else if (ch === "}" && --depth === 0) {
        try { return JSON.parse(cleaned.slice(start, i + 1)); } catch { break; }
      }
    }
    start = cleaned.indexOf("{", start + 1);
  }
  throw new Error("Couldn't read the reflection. Please try again.");
}

// ---------- MoMA ----------
// The API docs don't list response fields, so normalize() tries the common
// spellings. Hit /api/moma-test to see a raw response and adjust if needed.

function token() {
  const t = process.env.MOMA_API_TOKEN;
  if (!t) throw new Error("MOMA_API_TOKEN is not set");
  return t;
}

async function momaGet(path, params = {}) {
  const url = new URL(`${MOMA_BASE}/${path}`);
  url.searchParams.set("token", token());
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`MoMA API ${res.status} for ${path}`);
  return res.json();
}

export async function momaRaw(path, params) {
  return momaGet(path, params);
}

// Find the list of artwork records inside whatever shape the API returns.
function extractList(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];
  for (const key of ["objects", "Objects", "results", "data", "items"]) {
    if (Array.isArray(data[key])) return data[key];
  }
  // A single object record
  return [data];
}

const pick = (o, keys) => {
  for (const k of keys) if (o?.[k] != null && o[k] !== "") return o[k];
  return null;
};

export function normalize(o) {
  const id = pick(o, ["objectID", "ObjectID", "objectId", "id", "ID"]);
  if (id == null) return null;
  let image = pick(o, ["fullImage", "thumbnail", "Thumbnail", "ThumbnailURL", "imageURL", "ImageURL", "image", "primaryImage"]);
  if (!image && Array.isArray(o.images) && o.images.length) image = o.images[0].url || o.images[0];
  return {
    id: String(id),
    title: pick(o, ["title", "Title"]) || "Untitled",
    artist: pick(o, ["displayName", "DisplayName", "artist", "Artist", "AlphaSort"]) || "",
    date: pick(o, ["dated", "Dated", "date", "Date"]) || "",
    medium: pick(o, ["medium", "Medium"]) || "",
    classification: pick(o, ["classification", "Classification"]) || "",
    department: pick(o, ["department", "Department"]) || "",
    url: pick(o, ["url", "URL", "objectURL"]) || `https://www.moma.org/collection/works/${id}`,
    image: typeof image === "string" ? image : null,
    onView: Number(pick(o, ["onView", "OnView"])) === 1,
    location: onViewLocation(pick(o, ["currentLocation"])),
    description: String(pick(o, ["description"]) || "").slice(0, 200),
  };
}

// "11w53, On View, 5th Floor, 517, (11w53) (301.1992)" -> "5th Floor, gallery 517"
function onViewLocation(loc) {
  if (!loc || !/on view/i.test(loc)) return null;
  const parts = loc.split(",").map((s) => s.trim());
  const i = parts.findIndex((p) => /on view/i.test(p));
  const floor = parts[i + 1], room = parts[i + 2];
  if (!floor) return null;
  return room && /^\d+$/.test(room) ? `${floor}, gallery ${room}` : floor;
}

const SEARCHTYPE = process.env.MOMA_SEARCHTYPE || "title"; // "keyword" and "all" return errors

export async function searchArtworks(term, limit = 12) {
  try {
    const data = await momaGet("objects", { searchtype: SEARCHTYPE, search: term });
    const works = extractList(data).map(normalize).filter(Boolean);
    // Works with images first, then works on view, so companions can "show" something.
    const score = (w) => (w.image ? 2 : 0) + (w.onView ? 1 : 0);
    return works.sort((a, b) => score(b) - score(a)).slice(0, limit);
  } catch (e) {
    console.warn("MoMA search failed:", term, e.message);
    return [];
  }
}

// Random works currently on view — a fallback pool, and a way to point people
// to art they can visit in person.
export async function randomOnView(n = 6) {
  const calls = Array.from({ length: n }, () =>
    momaGet("objects/random", { onview: 1 }).catch(() => null)
  );
  const results = await Promise.all(calls);
  return results.flatMap((d) => extractList(d)).map(normalize).filter(Boolean);
}
