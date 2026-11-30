# Roadmap: one-week sprint

## Feasibility

| Piece | One week? | Notes |
|---|---|---|
| Chrome extension with side-panel orbs | ✅ Yes | Standard MV3 + Side Panel API |
| Create companions with archetypes | ✅ Yes | A simple form, stored locally |
| Record a browsing journey | ✅ Yes | Titles and domains via `tabs` events |
| Claude-written poetic reflections per companion | ✅ Yes | Two prompt calls; tuning the voice is the real work |
| Matching to MoMA artworks | ✅ Yes, with open data | The **MoMA API is staff/partners-only**. Use the CC0 GitHub dataset unless the sprint grants API access |
| Artwork *images* | ⚠️ Depends | Open data has no images. Link to moma.org pages, or use the partner API if offered |
| Generative journey image | ✅ Yes | Canvas drawing, no image model needed |
| Share card export | ✅ Yes | Canvas → PNG |
| Orbs floating on top of every page | ⚠️ Stretch | Content-script overlays break on many sites. Side panel first |
| Orbs reacting live while you browse | ⚠️ Stretch | Needs per-page Claude calls (cost + latency) |
| Voices / audio | ❌ Post-sprint | |

**Verdict:** the core loop (garden → journey → Reflect → poem + MoMA works + image → share) is a realistic week for two people. Cut floating orbs, live reactions and audio.

## MVP definition (demo-ready)

1. Create 3 companions with archetypes
2. Start a journey, browse 10–20 pages, pin 1–2 moments
3. Press Reflect and get a journey poem, plus one MoMA artwork and 1–3 lines from each companion
4. See the journey constellation and export a share card
5. A 2-minute demo video and a polished README

## Day-by-day plan

| Day | Focus | Done when |
|---|---|---|
| **1** | Setup + data | Repo created, team roles agreed, MoMA dataset downloaded, `build_index.py` outputs a slim index |
| **2** | Extension skeleton | Side panel opens, Garden form saves companions, orbs render |
| **3** | Journey recording | Start/stop works, pages are listed and can be removed, context-menu pin works |
| **4** | Reflect pipeline | Worker proxy live; themes → candidates → reflection returns valid JSON with real MoMA IDs |
| **5** | Voice + visuals | Prompts tuned per archetype (and the memorial tone); constellation canvas; reflection view styled |
| **6** | Share + polish | PNG share card, empty/error states, sensitive-site denylist, test on real browsing |
| **7** | Ship | Demo video, screenshots/GIF in README, final submission |

## Suggested team split

- **Person A (experience):** side panel UI, orbs, canvas visuals, share card, demo video
- **Person B (engine):** MoMA index script, Worker proxy, prompts, JSON validation

Both people review prompt outputs together every day. The voice is the heart of the piece.

## Project outline

1. **Concept**: browsing as a shared journey, with companions inspired by real people
2. **Companions**: data model, 8 archetypes, gentle handling of remembered loved ones
3. **Journey**: what is recorded, what is never recorded, user review
4. **Reflection engine**: themes → MoMA candidates → poetic responses, grounded in real works
5. **Visual language**: orbs, constellation, share card
6. **Connection loop**: the share card goes back to the real person to start a conversation
7. **Privacy & ethics**: local-first, opt-in recording, no impersonation
8. **Submission**: demo, README, attribution

## Next steps (today)

- [ ] Confirm with the sprint organizers: Is MoMA API access available? What is the deadline and submission format? What are the judging criteria?
- [ ] Pick a final name (Kin Garden is a placeholder)
- [ ] Create the public GitHub repo and commit `README.md`, `ARCHITECTURE.md` and `ROADMAP.md`
- [ ] Agree on the team split with your teammate
- [ ] Download MoMA `Artworks.json` and start `build_index.py`
- [ ] Write a first draft of each archetype's voice (2–3 sample lines each)

## Open questions

- Is a deceased companion a core part of the story? It's powerful, so it needs careful tone and maybe a gentle opt-in
- One shared reflection, or one per companion as a "conversation"? A conversation between companions could fit *Create Connections* even better
- Should the share card be the hero output for the demo?
