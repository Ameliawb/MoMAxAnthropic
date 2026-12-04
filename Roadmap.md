# Roadmap: Creative Sprint, Nov 30 – Dec 4, 2026

📍 **Latest:** [Midweek project update](docs/midweek-update.md) · **Live:** [kingarden.art](https://kingarden.art) (v6.0, final) · v3.0 at [/v3](https://kingarden.art/v3) · v2.0 at [/studio](https://kingarden.art/studio)

## Key dates

| When | What |
|---|---|
| Mon Nov 30 | Kickoff call · build day |
| Tue Dec 1, 10–11am | Drop-in office hours |
| Wed Dec 2, 10–11am | Drop-in office hours |
| **Wed Dec 2, 5pm** | **Midweek project update due** |
| Thu Dec 3 | Onsite at MoMA: working sessions, gallery tours |
| **Fri Dec 4, 12:15–1pm** | **Project submission** |
| Fri Dec 4, 3–4:30pm | Final presentations |

## Versions

- **v1.0** (Nov 30, morning): core loop: garden → journey → Reflect with MoMA works; living garden background; morphing orbs
- **v2.0** (Nov 30, evening): the garden repainted under a sky after Leonardo da Vinci's misty landscapes: smoky clouds, a crescent moon, hazy rock spires, a windmill and a grotto frame; painted tulips, roses, peonies and anemones; ferns, grasses and broad-leaved plants; five painted mushroom species. Still 60 fps
- **v3.0** (Dec 1): Samar Younes's world on the live engine, as a hybrid of both our styles: call in your people with her threshold sentence; tell your day; let them go and the collection surfaces where they land; click your glowing kin to open vessels holding real MoMA works, why they picked them, and gallery locations; carry it back; leave a seed in the community garden. Companions as storytellers (decentralized storytelling). Sound from material: 23 one-shots. v2.0 moves to /studio
- **v4.0** (Dec 1, night): Samar's suggestions, built and made the front page. A plainer opening ("Bring someone with you"); drag your kin into a brass lens, where they fall as if down a deep well; when every kin is in, the whole garden spirals through the lens to a song from Amelia's *water fire* performance; your kin come back glowing, and a green seed grows a leaf for each find you open; touch it and it bursts into the band as real stitches. The day, the poem and the ending sit on undulating ink drops that never cover the kin. Textures from Samar Younes's *Future Ancestors* (the kin bodies and the raffia ground) and Amelia Winger-Bearskin's *SKYWORLD/CLOUDWORLD* (the distance and the sky inside the lens). A [community garden](https://kingarden.art/garden) shows every seed left, and new kin can follow an earlier visitor's seed into the collection. Sound as an on/off switch. v3.0 moves to /v3
- **v4.5** (Dec 3): Samar's design kit, built. Two fonts only (Doto and Libre Franklin). The Desert dusk palette: a pale sky sinking into sand, indigo ink, kin in yellow, terracotta, violet and dusk blue, acid green as one accent. A new first screen (large two-line headline, the name line in Doto, a quieter header). One giant Doto word per movement. The dark optical lens with clear glass; the water-fire performance starts as the first kin goes in and the kin return sooner. No ink blots: words sit on the field. A solid header nothing passes behind. The bead band becomes soil with roots and mechanical mushrooms. The ending offers two choices, Begin again and See what you planted. The community garden is one long bed walked sideways, with themes in the soil and each work as a tiny framed thumbnail on its plant (`/api/thumb` finds images for older seeds).
- **v4.6** (Dec 3, afternoon): play replaces the day. Drag your kin to pollinate the field and tap what grows to burst it into nuts and bolts; once the field is mostly in bloom a lens opens, and you click it. Through the glass (after Samar's transition sketch): the lens slides to the centre and grows until its rim passes the screen edges. Inside, a night tunnel of nuts, bolts, washers and frames in the garden's whole palette; the kin stay themselves, shrinking and growing at their own rates while the forms they will return in grow out of them. At the end they buzz with excitement and everything melts down a drain of ink and mud into the soil under the community garden, where the kin drift slowly with their artworks, the seed is planted overhead, and the visit ends below ground. Claude reads how you played in place of a day, and a seed's themes come from the artworks chosen.
- **v5.0** (Dec 3, evening): who your kin are, and how they are to you. Each companion is marked with any of thirteen kinds of kin (friend, family, ancestor, descendant, stranger, self, animal, plant, water, land, city, idea, unknown) and any of eight conditions (near, far, lost, longed for, inherited, never met, in friction, yet to come). The conditions change how that kin's lines are built: far is sent across a distance, lost and never met are told in the past or conditional, yet to come is spoken to them in the future, in friction ends unreconciled, inherited passes from hand to hand until it reaches you. The garden opens on INVOKE with a prompt to add a second and third companion, then turns to POLLINATE: drag to pollinate, tap to prune. Into and out of the vortex is slower; its nuts and bolts are black, dark green, dark red, cream and rust; the glow on the kin is quieter under the soil.
- **v6.0** (Dec 4), **the final build for the sprint**: the first screen becomes a cut-and-paste game on a night-ink sky, with words that float up on strings and later circle each kin; the third movement is named Stray; the vortex is inked cut-outs on indigo; pollination colour fades so the field keeps its air; the encounter is a clean view of the work, the kin's lines and a clear Go back; the seed wears its invitation; the ending is two choices and nothing else; the community garden shows kinds of kin with each seed, in white, along a beaded root; artworks are searched from who each kin is, pictures first, with no rights labels.
- **v1.5** (Nov 30, afternoon): whole-day journeys (online and in real life); Share with your kin (email, text/DM, per companion); opt-in shared mycelium network; three-step guide; throwable, bouncing, sprouting orbs (from Tristan Winger-Bearskin's user input)

## Plan

**A web app for your whole day.** Anyone can open Kin Garden from a link. A journey is what you did today, online and in real life, and a reflection is something you can send back to your kin. (We dropped the first Chrome extension idea on Day 1: the project is about your whole day, not only browsing.)

### Mon Nov 30 — v1.0 → v2.0 ✅
- [x] Repo, Vercel deploy, API keys as environment variables
- [x] Companion garden: archetypes, traits, "remembered" option, saved in the browser
- [x] Reflect pipeline: Claude themes → MoMA API search → Claude reflections (real artworks only)
- [x] MoMA thumbnails through a server-side image route; "on view" gallery locations
- [x] Journey constellation; living garden background; morphing orbs
- [x] Whole-day journeys; three-step guide and clearer hints
- [x] Share with your kin: email, copy for text/DM, native share, per-companion send
- [x] Opt-in shared mycelium network (Upstash Redis): count, themes, most-chosen works
- [x] Throwable, bouncing orbs that grow and sprout with play
- [x] v2.0: the garden repainted under a sky after Leonardo da Vinci's misty landscapes
- [x] Case study at [studioamelia.com/kin-garden](https://studioamelia.com/kin-garden); posts on Discord and LinkedIn

### Tue Dec 1 — the world, v3.0 ✅
- [x] Samar's world sketch in [`world/`](world/), connected to the live API
- [x] Companions as storytellers; both lineages in [`world/lineage/`](world/lineage/)
- [x] Sound from material: 23 one-shots, remixed and tuned
- [x] Portal: option C, "it comes to you" (no door)
- [x] Plain instructions in the world's own type; glowing kin to open; a clear choice to leave a seed
- [x] Signed seeds for the shared network (`/api/seed`)
- [x] v3.0 live; v2.0 at /studio
- [ ] Screen recording for Samar
- [x] [/next](https://kingarden.art/next): a preview of Samar's suggestions (invoke with no form, the garden attending, release and return, works surfacing through the soil, a thread to send and a fragment to seed, kin that follow earlier seeds)

### Wed Dec 2 — world-building + update
- [ ] Review the world together: the user flow, what stays plain and what stays poetic
- [ ] Works surfacing through the soil where you let go (from the portal sketch)
- [ ] Mobile check
- [ ] Midweek update submitted by 5pm
- [ ] Draft the presentation deck

### Thu Dec 3 — onsite
- [ ] Design the ritual together: calling in, the walk to works on view, and the seed as one arc
- [ ] Commons, vault and absent: ask MoMA about image rights
- [ ] Test reflections that lead to works on view; visit them in the galleries
- [ ] Record a fallback demo video
- [ ] Rehearse the presentation

### Fri Dec 4 — ship
- [ ] Final README with screenshots
- [ ] Submit by 1pm · present 3–4:30pm

## Judging criteria (from the participant guide)

Concept & prompt interpretation · Vision & innovation · Creative use of technology · Craft & execution · Presentation & articulation (10 points each)

## Open questions

- Is there a public route to larger MoMA images?
- Which `searchtype` values does the MoMA API support beyond `title`?
- Should companions talk to *each other* in a reflection, not just to you?

## Credits

Amelia Winger-Bearskin (concept, code, AI system) · Samar Younes (concept, world-building) · Tristan Winger-Bearskin (user input and play-testing; shared Kin Garden with his online gaming community)
