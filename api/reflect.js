// POST /api/reflect
// Body: { companions: Companion[], journey: string[], shareToNetwork?: boolean }
// Returns: { themes, palette, journeyPoem, companions: [{ companionId, artwork, lines, why }] }

import { askClaude, parseJSON, MODELS, searchArtworks, randomOnView } from "./_lib.js";
import { recordReflection, signSeed } from "./_network.js";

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
      // The companions are storytellers, after Amelia Winger-Bearskin's decentralized storytelling:
      // each one is trusted to retell the same day in its own voice (no single authoritative telling),
      // ties it to a real feature of the world (the artwork, as stories tie to a river or a rock),
      // carries one thing worth keeping, and speaks forward, to whoever will receive it.
      system: `You write tiny, specific, tender reflections. Each companion is inspired by someone the user loves; never claim to BE that person, speak as their spirit travelling alongside. Each companion is a storyteller who has been trusted to retell this day: retell it in their own voice (each companion tells it differently; no telling is the official one), tie it to the artwork they choose the way a story is tied to a river or a mountain, carry one small thing worth keeping, and speak forward, as if to the person this will be sent to. Never lecture, never name a moral. Avoid clichés and grand words. Concrete images over abstractions. For a companion marked "remembered" (someone who has died), be gentle and present-tense, never morbid. Reply with exactly one JSON object and nothing else: no notes, no code fences.`,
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
    { "companionId": "id", "artworkId": "chosen id or null", "lines": "1-3 short lines in this companion's voice, connecting the journey to the artwork", "why": "one or two plain sentences on why THIS person picked this work: connect something about who they are (their archetype and the words given about them) to something specific from the day and something you can see in the work. Plain language, no poetry." }
  ]
}`,
    });

    // ---- Guardrail: only accept artworks that were actually offered ----
    // Match each reply to its companion by id, then by name, then by position (models sometimes echo names or numbers).
    const replies = poem.companions || [];
    const norm = (v) => String(v ?? "").trim().toLowerCase();
    const result = garden.map((c, i) => {
      const r =
        replies.find((x) => norm(x.companionId) === norm(c.id)) ||
        replies.find((x) => c.name && norm(x.companionId) === norm(c.name)) ||
        replies[i] || {};
      // Only real, offered works: if the chosen id isn't on this companion's list, fall back to its first candidate.
      const list = candidates[c.id] || [];
      const artwork = list.find((a) => a.id === String(r.artworkId)) || list[0] || null;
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

    // A signed seed: lets the visitor choose to share later (in the world, by "leaving a seed"),
    // without the browser being able to write anything else into the network.
    const seed = signSeed({
      themes: (themes.themes || []).slice(0, 6),
      archetypes: garden.map((c) => c.archetype),
      artworks: result.map((r) => r.artwork).filter(Boolean).map((a) => ({ id: a.id, title: a.title, artist: a.artist, url: a.url })),
    });

    res.status(200).json({
      themes: themes.themes || [],
      palette: themes.palette || [],
      journeyPoem: poem.journeyPoem || "",
      companions: result,
      seed,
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
