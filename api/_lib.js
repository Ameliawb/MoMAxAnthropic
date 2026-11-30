// Shared helpers for the /api routes. Files starting with "_" are not routes on Vercel.

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const MOMA_BASE = "https://api.moma.org/api";

export const MODELS = {
  fast: process.env.CLAUDE_FAST_MODEL || "claude-haiku-5-5",
  poet: process.env.CLAUDE_POET_MODEL || "claude-sonnet-5-5",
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

// Pull the first JSON object out of a model reply.
export function parseJSON(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON in model reply");
  return JSON.parse(text.slice(start, end + 1));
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
  let image = pick(o, ["thumbnail", "Thumbnail", "ThumbnailURL", "imageURL", "ImageURL", "image", "primaryImage"]);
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
  };
}

const SEARCHTYPE = process.env.MOMA_SEARCHTYPE || "keyword";

export async function searchArtworks(term, limit = 12) {
  try {
    const data = await momaGet("objects", { searchtype: SEARCHTYPE, search: term });
    return extractList(data).map(normalize).filter(Boolean).slice(0, limit);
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
