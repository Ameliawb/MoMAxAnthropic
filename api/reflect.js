// POST /api/reflect
// Body: { companions: Companion[], journey: string[], shareToNetwork?: boolean }
// Returns: { themes, palette, journeyPoem, companions: [{ companionId, artwork, lines, why }] }

import { askClaude, parseJSON, MODELS, searchArtworks, randomOnView } from "./_lib.js";
import { recordReflection } from "./_network.js";

// Ask Claude for JSON; if the reply can't be read, ask once more.
async function askJSON(opts) {
  try { return parseJSON(await askClaude(opts)); }
  catch { return parseJSON(await askClaude(opts)); }
}

const ARCHETYPES = {
  Wanderer: "drifts between things, loves maps, edges and journeys",
  Collector: "gathers small treasures, notices patterns and series",
  Questioner: "always asks why, drawn to ideas and contradictions",
  Caretaker: "notices who is being looked after and who is not; warm, protective",
  Dreamer: "follows light, warmth and strange corners; speaks in images",
  Trickster: "playful, irreverent, loves collage and surprise",
  Witness: "observes closely, honest, drawn to photographs and real lives",
  Maker: "thinks with their hands, loves objects, buildings and design",
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  try {
    const { companions = [], journey = [], shareToNetwork = false } = req.body || {};
    if (!companions.length) return res.status(400).json({ error: "Add at least one companion" });
    if (!journey.length) return res.status(400).json({ error: "The journey is empty" });

    const garden = companions.slice(0, 4).map((c) => ({
      id: String(c.id),
      name: String(c.name || "").slice(0, 40),
      relationship: String(c.relationship || "").slice(0, 60),
      archetype: ARCHETYPES[c.archetype] ? c.archetype : "Wanderer",
      traits: String(c.traits || "").slice(0, 200),
      remembered: !!c.remembered,
    }));
    const pages = journey.slice(0, 40).map((p) => String(p).slice(0, 200));

    // ---- Step 1: themes + search words per companion (fast model) ----
    const themes = await askJSON({
      model: MODELS.fast,
      maxTokens: 800,
      system: "You read a list of moments from someone's day, online and in real life, and find the threads running through it. Reply with exactly one JSON object and nothing else: no notes, no code fences.",
      prompt: `Moments from their day, in order (online and in real life):
${pages.map((p, i) => `${i + 1}. ${p}`).join("\n")}

Companions travelling with them:
${garden.map((c) => `- id ${c.id}: ${c.archetype} (${ARCHETYPES[c.archetype]})`).join("\n")}

Return JSON:
{
  "themes": ["5-8 short themes"],
  "palette": ["4 hex colors that feel like this journey"],
  "searches": { "<companion id>": ["3 single words likely to appear in artwork TITLES that this companion would look for, e.g. 'river', 'chair', 'night', 'garden'"] }
}`,
    });

    // ---- Step 2: MoMA candidates per companion ----
    const candidates = {};
    await Promise.all(
      garden.map(async (c) => {
        const terms = (themes.searches?.[c.id] || themes.themes || []).slice(0, 3);
        const lists = await Promise.all(terms.map((t) => searchArtworks(t, 8)));
        candidates[c.id] = dedupe(lists.flat()).slice(0, 15);
      })
    );
    // Fallback: if search returned nothing, use works currently on view.
    if (Object.values(candidates).some((l) => l.length === 0)) {
      const pool = await randomOnView(8);
      for (const c of garden) if (!candidates[c.id].length) candidates[c.id] = pool;
    }

    // ---- Step 3: the reflection (poet model) ----
    const poem = await askJSON({
      model: MODELS.poet,
      maxTokens: 1500,
      system: `You write tiny, specific, tender reflections. Each companion is inspired by someone the user loves; never claim to BE that person, speak as their spirit travelling alongside. Avoid clichés and grand words. Concrete images over abstractions. For a companion marked "remembered" (someone who has died), be gentle and present-tense, never morbid. Reply with exactly one JSON object and nothing else: no notes, no code fences.`,
      prompt: `The journey's themes: ${(themes.themes || []).join(", ")}
Moments from their day: ${pages.join(" | ")}

Companions and the MoMA artworks each may choose from (choose ONLY from their own list, by id):
${garden
  .map(
    (c) => `## ${c.id}: ${c.name} — ${c.relationship}; ${c.archetype}: ${ARCHETYPES[c.archetype]}${c.traits ? `; ${c.traits}` : ""}${c.remembered ? " (remembered)" : ""}
${candidates[c.id].map((a) => `  [${a.id}] "${a.title}" — ${a.artist}, ${a.date}, ${a.medium || a.classification}${a.onView ? ", ON VIEW at MoMA now" : ""}`).join("\n") || "  (no artworks found)"}`
  )
  .join("\n\n")}

Return JSON:
{
  "journeyPoem": "3-4 short lines about the journey you all took together",
  "companions": [
    { "companionId": "id", "artworkId": "chosen id or null", "lines": "1-3 short lines in this companion's voice, connecting the journey to the artwork", "why": "one plain sentence on why this work" }
  ]
}`,
    });

    // ---- Guardrail: only accept artworks that were actually offered ----
    const result = garden.map((c) => {
      const r = (poem.companions || []).find((x) => String(x.companionId) === c.id) || {};
      const artwork = candidates[c.id].find((a) => a.id === String(r.artworkId)) || null;
      return { companionId: c.id, artwork, lines: r.lines || "", why: artwork ? r.why || "" : "" };
    });

    // Opt-in only: add this garden's threads (themes, archetypes, chosen works) to the shared network.
    if (shareToNetwork === true) {
      try {
        await recordReflection({
          themes: themes.themes || [],
          archetypes: garden.map((c) => c.archetype),
          artworks: result.map((r) => r.artwork).filter(Boolean),
        });
      } catch (e) { console.warn("network record failed:", e.message); }
    }

    res.status(200).json({
      themes: themes.themes || [],
      palette: themes.palette || [],
      journeyPoem: poem.journeyPoem || "",
      companions: result,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
}

function dedupe(list) {
  const seen = new Set();
  return list.filter((a) => (seen.has(a.id) ? false : seen.add(a.id)));
}
