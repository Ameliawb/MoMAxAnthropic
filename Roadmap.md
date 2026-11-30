# Roadmap: Creative Sprint, Nov 30 – Dec 4, 2026

📍 **Latest:** [Midweek project update](docs/midweek-update.md) · **Live:** [kin-garden.vercel.app](https://kin-garden.vercel.app)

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

- **v1.0** (Nov 30, morning): core loop: garden → journey → Reflect with MoMA works, living garden background, morphing orbs
- **v1.5** (Nov 30, afternoon): journeys cover the whole day, online and in real life; Share with your kin (email, text/DM, per companion); opt-in shared mycelium network; three-step guide

## Plan

**A web app for your whole day.** Kin Garden is a web app anyone can open from a link. A journey is what you did today, online and in real life, and the reflection is something you can send back to your kin. (We dropped the earlier Chrome extension idea: the project is about your whole day, not only browsing.)

### Mon Nov 30 — core loop ✅
- [x] Repo, Vercel deploy, API keys as environment variables
- [x] Companion garden: archetypes, traits, "remembered" option, saved in the browser
- [x] Reflect pipeline: Claude themes → MoMA API search → Claude reflections (artworks only from real results)
- [x] MoMA images (thumbnails via a server-side image route) and "on view" gallery locations
- [x] Journey constellation (canvas)
- [x] Living garden background: mycelium, plants, mushrooms
- [x] Morphing, glowing companion orbs

### Tue Dec 1 — connection back to people
- [x] Share with your kin: email, copy for text/DM, native share, and send one companion's part to the person who inspired it
- [ ] Tune the archetype voices; test the remembered-companion tone
- [ ] Office hours: ask about larger images, API search types, demo Wi-Fi

### Wed Dec 2 — polish + update
- [ ] Loading and error states, mobile layout
- [ ] Midweek update submitted by 5pm
- [ ] *Stretch:* shared mycelium network: anonymous count, themes and chosen artworks from everyone's reflections

### Thu Dec 3 — onsite
- [ ] Test reflections that lead to works on view; visit them in the galleries
- [ ] Record a fallback demo video
- [ ] Draft the presentation

### Fri Dec 4 — ship
- [ ] Final README with screenshots
- [ ] Submit by 1pm · present 3–4:30pm

## Judging criteria (from the participant guide)

Concept & prompt interpretation · Vision & innovation · Creative use of technology · Craft & execution · Presentation & articulation (10 points each)

## Open questions

- Is there a public route to larger MoMA images?
- Which `searchtype` values does the MoMA API support beyond `title`?
- Should companions talk to *each other* in a reflection, not just to you?
