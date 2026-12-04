// POST /api/reflect
// Body: { companions: Companion[], journey: string[], shareToNetwork?: boolean, followSeeds?: boolean }
// Returns: { themes, palette, journeyPoem, companions: [{ companionId, artwork, lines, why }] }

import { askClaude, parseJSON, MODELS, searchArtworks, randomOnView } from "./_lib.js";
import { recordReflection, signSeed, readNetwork, readGarden } from "./_network.js";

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

// How this kin is to the visitor now. Each condition changes how that companion's lines are built, not just their vocabulary.
const CONDITIONS = {
  near: "close at hand",
  far: "write the lines as something sent across a distance (a note, a parcel, a signal), aware of the miles between",
  lost: "write in the past or the conditional tense",
  "never met": "write in the past or the conditional tense",
  "longed for": "longed for",
  inherited: "build the lines as something passed from hands to hands, ending with the visitor holding it",
  "in friction": "the lines must end without reconciling; leave the disagreement standing",
  "yet to come": "speak to this companion directly, as 'you', in the future tense",
};

export default async function handler(req, res) {
  // GET /api/reflect?test=1 runs one small made-up visit, to check the Claude and MoMA connections from a browser.
  const test = req.method === "GET" && req.query?.test;
  if (test) req.body = { mode: "play", followSeeds: false, companions: [{ id: "kin1", name: "Test kin", relationship: "friend", conditions: ["near"], archetype: "Wanderer" }, { id: "kin2", name: "Second kin", relationship: "animal", conditions: ["far"], archetype: "Dreamer" }], journey: ["Test kin, who wanders, roamed far across the whole field; 9 things grew behind them.", "The visitor burst 2 of the things that grew."] };
  else if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const trouble = []; // what went wrong along the way, if anything; the visit carries on regardless
  const t0 = Date.now();

  try {
    const { companions = [], journey = [], shareToNetwork = false, followSeeds = false, mode = "day" } = req.body || {};
    // "play": no day was told. The journey lines describe how the visitor played in the garden with their kin.
    const play = mode === "play";
    if (!companions.length) return res.status(400).json({ error: "Add at least one companion" });
    if (!journey.length) return res.status(400).json({ error: "The journey is empty" });

    const garden = companions.slice(0, 4).map((c) => ({
      id: String(c.id),
      name: String(c.name || "").slice(0, 40),
      relationship: String(c.relationship || "").slice(0, 60),
      archetype: ARCHETYPES[c.archetype] ? c.archetype : "Wanderer",
      traits: String(c.traits || "").slice(0, 200),
      remembered: !!c.remembered,
      conditions: (Array.isArray(c.conditions) ? c.conditions : []).map((x) => String(x).toLowerCase()).filter((x) => CONDITIONS[x]).slice(0, 8),
    }));
    const pages = journey.slice(0, 40).map((p) => String(p).slice(0, 200));

    // ---- Step 1: themes + search words per companion (fast model) ----
    // A few random everyday nouns nudge the search words somewhere new on every visit.
    const SPARKS = ["window", "bridge", "bread", "shoe", "harbor", "table", "street", "moon", "coat", "radio", "stairs", "salt", "train", "mirror", "field", "bell", "kitchen", "map", "rain", "thread", "bird", "boat", "hand", "lamp", "stone", "summer", "letter", "wheel", "door", "song"];
    const spark = [...SPARKS].sort(() => Math.random() - 0.5).slice(0, 3).join(", ");
    const themesP = askJSON({
      model: MODELS.fast,
      maxTokens: 800,
      system: "You read a list of moments from someone's day, online and in real life, and find the threads running through it. Reply with exactly one JSON object and nothing else: no notes, no code fences.",
      prompt: `${play ? "Notes on how someone just played in a garden with their companions. They did not describe a day: read the play itself (who roamed and who stayed close, where they went, what grew, what was burst) and find the threads in it:" : "Moments from their day, in order (online and in real life):"}
${pages.map((p, i) => `${i + 1}. ${p}`).join("\n")}

Companions travelling with them:
${garden.map((c) => `- id ${c.id}: "${c.name}"${c.relationship ? `, ${c.relationship}` : ""}${c.conditions.length ? `, ${c.conditions.join(", ")}` : ""}; ${c.archetype} (${ARCHETYPES[c.archetype]})`).join("\n")}

Return JSON:
{
  "themes": ["5-8 short themes"],
  "palette": ["4 hex colors that feel like this journey"],
  "searches": { "<companion id>": ["4 single words likely to appear in artwork TITLES that this companion would look for. Start from WHO they are (their name, what kind of kin they are, how they are to the visitor now), not from their archetype's label: concrete nouns such as 'river', 'chair', 'kitchen', 'letter', 'harbor', 'coat'. Every companion gets different words, and never the words 'question', 'dream', 'care', 'garden' or 'untitled'. Today's spark, to keep the words fresh: ${spark}"] }
}`,
    });

    // ---- Step 1b (opt-in, /next): one companion follows a seed an earlier visitor left ----
    // The community garden keeps only themes and chosen works. One companion picks up one of those
    // threads and searches the collection with it. It only says a seed led it there if the work it
    // chooses actually came from that search.
    themesP.catch(() => {}); // awaited below; avoid an unhandled rejection while the seed lookup runs
    let follow = null;
    const seedIds = new Set();
    if (followSeeds === true) {
      try {
        // Prefer a real seed someone left (so we can say when, and with what kinds of kin); else the network's threads.
        const store = await readGarden(40).catch(() => ({ seeds: [] }));
        const gs = (store.seeds || []).filter((x) => (x.themes || []).length || (x.works || []).length);
        if (gs.length) {
          const sd = gs[Math.floor(Math.random() * gs.length)];
          const opts = [...(sd.themes || []).map((t) => ({ kind: "theme", text: t })), ...(sd.works || []).map((w) => ({ kind: "work", text: w.title }))].filter((x) => x.text);
          const thread = opts[Math.floor(Math.random() * opts.length)];
          const c = garden[Math.floor(Math.random() * garden.length)];
          for (const term of seedTerms(thread.text)) {
            const found = await searchArtworks(term, 6);
            if (found.length) { follow = { companionId: c.id, kind: thread.kind, thread: thread.text, term, found, t: sd.t, kin: sd.kin || [] }; break; }
          }
        }
        const net = follow ? { themes: [], artworks: [] } : await readNetwork();
        const pool = [
          ...(net.themes || []).slice(0, 10).map((t) => ({ kind: "theme", text: t })),
          ...(net.artworks || []).map((a) => ({ kind: "work", text: a.title })),
        ].filter((x) => x.text);
        if (!follow && pool.length) {
          const thread = pool[Math.floor(Math.random() * pool.length)];
          const c = garden[Math.floor(Math.random() * garden.length)];
          for (const term of seedTerms(thread.text)) {
            const found = await searchArtworks(term, 6);
            if (found.length) { follow = { companionId: c.id, kind: thread.kind, thread: thread.text, term, found }; break; }
          }
        }
      } catch (e) { console.warn("seed follow failed:", e.message); }
    }

    const themes = await themesP.catch((e) => { trouble.push("themes: " + e.message); return { themes: [], searches: {} }; });

    // ---- Step 2: MoMA candidates per companion ----
    const candidates = {};
    const taken = new Set(); // so two companions are not handed the same works
    await Promise.all(
      garden.map(async (c) => {
        const terms = (themes.searches?.[c.id] || themes.themes || []).slice(0, 4);
        const lists = await Promise.all(terms.map((t) => searchArtworks(t, 10)));
        // Take turns between the search words so one word can't fill the whole list; works with a picture go first.
        let list = [];
        for (let i = 0; i < 10; i++) for (const l of lists) if (l[i]) list.push(l[i]);
        const pics = shuffle(dedupe(list).filter((a) => a.image && !taken.has(a.id)));
        list = pics.length >= 3 ? pics : [...pics, ...list.filter((a) => !a.image)];
        if (follow && follow.companionId === c.id) {
          follow.found.forEach((a) => seedIds.add(a.id));
          list = [...follow.found.slice(0, 4), ...list];
        }
        candidates[c.id] = dedupe(list).slice(0, 10);
        candidates[c.id].forEach((a) => taken.add(a.id));
      })
    );
    // Fallback: if search returned nothing, use works currently on view.
    if (Object.values(candidates).some((l) => l.length === 0)) {
      trouble.push("no search results for: " + garden.filter((c) => !candidates[c.id].length).map((c) => c.id).join(", "));
      const pool = shuffle(await randomOnView(8));
      for (const c of garden) if (!candidates[c.id].length) candidates[c.id] = pool;
    }

    // ---- Step 3: the reflection (poet model) ----
    const poem = await askJSON({
      model: MODELS.reflect,
      maxTokens: 2000,
      // The companions are storytellers, after Amelia Winger-Bearskin's decentralized storytelling:
      // each one is trusted to retell the same day in its own voice (no single authoritative telling),
      // ties it to a real feature of the world (the artwork, as stories tie to a river or a rock),
      // carries one thing worth keeping, and speaks forward, to whoever will receive it.
      system: `You write tiny, specific, tender reflections. Each companion is inspired by someone the user loves; never claim to BE that person, speak as their spirit travelling alongside. Each companion is a storyteller who has been trusted to retell this day: retell it in their own voice (each companion tells it differently; no telling is the official one), tie it to the artwork they choose the way a story is tied to a river or a mountain, carry one small thing worth keeping, and speak forward, as if to the person this will be sent to. Never lecture, never name a moral. Avoid clichés and grand words. Concrete images over abstractions. Never count anything and never use a number: no "nine", no "fifty-three things". Never say "the visitor", "the user", "clicked", "tapped", "burst" or "cleared"; the play is told only as what it felt like from inside the garden, in the kin's own voice, never as a record of what was done. For a companion marked "remembered" (someone who has died), be gentle and present-tense, never morbid. Some companions carry CONDITIONS (how they are to the visitor now); each condition's instruction changes how that companion's lines are built, not just a word in them, and it overrides the general tense guidance. If you use a companion's name, use it exactly as typed, same spelling and capitals. The one small thing worth keeping must appear in the lines as a concrete image (an object, a gesture, a place), never as an abstraction. Reply with exactly one JSON object and nothing else: no notes, no code fences.`,
      prompt: `The journey's themes: ${(themes.themes || []).join(", ")}
${play ? "What happened in the garden (no day was told; wherever these instructions say 'day' or 'journey', use this play: how each companion moved, what grew behind them, what was burst)" : "Moments from their day"}: ${pages.join(" | ")}

Companions and the MoMA artworks each may choose from (choose ONLY from their own list, by id):
${garden
  .map(
    (c) => `## ${c.id}: ${c.name} — ${c.relationship}; ${c.archetype}: ${ARCHETYPES[c.archetype]}${c.traits ? `; ${c.traits}` : ""}${c.remembered ? " (remembered)" : ""}${c.conditions.length ? `\n  CONDITIONS for ${c.name}'s lines: ${c.conditions.map((k) => `${k} (${CONDITIONS[k]})`).join("; ")}` : ""}
${follow && follow.companionId === c.id ? `  (This companion is following a seed an earlier visitor left in the community garden: "${follow.thread}". Works marked SEED came from following it; choose one if it truly fits.)\n` : ""}${candidates[c.id].map((a) => `  [${a.id}]${seedIds.has(a.id) && follow?.companionId === c.id ? " SEED" : ""} "${a.title}" — ${a.artist}, ${a.date}, ${a.medium || a.classification}${a.onView ? ", ON VIEW at MoMA now" : ""}`).join("\n") || "  (no artworks found)"}`
  )
  .join("\n\n")}

Return JSON:
{
  "journeyPoem": "3-4 short lines about the time you all just spent together, spoken as the kin (we), with no numbers and nothing that sounds like a record of clicks",
  "workThemes": ["3-5 short threads (2-5 words each) running through the artworks chosen"],
  "companions": [
    { "companionId": "id", "artworkId": "chosen id or null", "lines": "1-3 short lines in this companion's voice, connecting the journey to the artwork", "why": "one or two plain sentences on why THIS person picked this work: connect something about who they are (their archetype and the words given about them) to something specific from the day and something you can see in the work. Plain language, no poetry." }
  ]
}`,
    }).catch((e) => { console.warn("reflection failed, returning the works alone:", e.message); trouble.push("reflection: " + e.message); return {}; });

    // In play mode the seed carries the themes of the artworks themselves.
    const outThemes = play && Array.isArray(poem.workThemes) && poem.workThemes.length ? poem.workThemes.map((t) => String(t).slice(0, 60)) : themes.themes || [];

    // ---- Guardrail: only accept artworks that were actually offered ----
    // Match each reply to its companion by id, then by name, then by position (models sometimes echo names or numbers).
    const replies = poem.companions || [];
    const norm = (v) => String(v ?? "").trim().toLowerCase();
    const picked = new Set();
    const result = garden.map((c, i) => {
      const r =
        replies.find((x) => norm(x.companionId) === norm(c.id)) ||
        replies.find((x) => c.name && norm(x.companionId) === norm(c.name)) ||
        replies[i] || {};
      // Only real, offered works: if the chosen id isn't on this companion's list, fall back to its first candidate.
      const list = candidates[c.id] || [];
      const free = list.filter((a) => !picked.has(a.id));
      const artwork = free.find((a) => a.id === String(r.artworkId)) || free.find((a) => a.image) || free[0] || list[0] || null;
      if (artwork) picked.add(artwork.id);
      const followed = follow && follow.companionId === c.id && artwork && seedIds.has(artwork.id) ? { thread: follow.thread, kind: follow.kind, t: follow.t || null, kin: follow.kin || [] } : null;
      return { companionId: c.id, artwork, lines: r.lines || "", why: artwork ? r.why || "" : "", followed };
    });

    // Opt-in only: add this garden's threads (themes, archetypes, chosen works) to the shared network.
    if (shareToNetwork === true) {
      try {
        await recordReflection({
          themes: outThemes,
          archetypes: garden.map((c) => c.archetype),
          artworks: result.map((r) => r.artwork).filter(Boolean),
        });
      } catch (e) { console.warn("network record failed:", e.message); }
    }

    // A signed seed: lets the visitor choose to share later (in the world, by "leaving a seed"),
    // without the browser being able to write anything else into the network.
    const seed = signSeed({
      themes: outThemes.slice(0, 6),
      archetypes: garden.map((c) => c.archetype),
      kin: garden.map(kinTag).filter(Boolean),
      artworks: result.map((r) => r.artwork).filter(Boolean).map((a) => ({ id: a.id, title: a.title, artist: a.artist, url: a.url, image: a.image || undefined })),
    });

    res.status(200).json({
      themes: outThemes,
      palette: themes.palette || [],
      journeyPoem: poem.journeyPoem || "",
      companions: result,
      seed,
      ...(trouble.length || test ? { check: { trouble, ms: Date.now() - t0, searches: themes.searches || null, offered: Object.fromEntries(garden.map((c) => [c.id, (candidates[c.id] || []).length])), models: [MODELS.fast, MODELS.reflect] } } : {}),
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
}

// What the garden may show of who carried a seed: the kinds and conditions chosen, never the name.
const KINDS_OK = ["friend", "family", "kin", "ancestor", "descendant", "stranger", "self", "animal", "plant", "water", "land", "city", "idea", "unknown", "joy", "mischief", "calm", "storm", "music", "stories", "comfort", "trouble", "wonder", "home"];
function kinTag(c) {
  const kinds = String(c.relationship || "").toLowerCase().split(/\s*[,·]\s*/).filter((k) => KINDS_OK.includes(k));
  const conds = (c.conditions || []).filter((k) => CONDITIONS[k]);
  return [kinds.join(" · "), conds.join(" · ")].filter(Boolean).join(" / ");
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}

function dedupe(list) {
  const seen = new Set();
  return list.filter((a) => (seen.has(a.id) ? false : seen.add(a.id)));
}

// Search words from a seed's thread: its longer content words, longest first.
const STOP = new Set("about after again against among around because before being between beyond could every first from have into just more most other over same some such than that their them then there these they this those through under until upon very what when where which while with within without would your".split(" "));
function seedTerms(text) {
  const words = String(text).toLowerCase().match(/[a-z\u00c0-\u024f]{4,}/g) || [];
  return [...new Set(words.filter((w) => !STOP.has(w)))].sort((a, b) => b.length - a.length).slice(0, 3);
}
