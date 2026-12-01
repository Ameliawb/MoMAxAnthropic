# Midweek Project Update: Kin Garden

**Team:** Amelia Winger-Bearskin & Samar Younes
**Prompt:** *Create Connections*
**Live:** [kin-garden.vercel.app](https://kin-garden.vercel.app) (v3.0) · v2.0 at [/studio](https://kin-garden.vercel.app/studio)
**Repo:** [github.com/Ameliawb/MoMAxAnthropic](https://github.com/Ameliawb/MoMAxAnthropic)
**Case study:** [studioamelia.com/kin-garden](https://studioamelia.com/kin-garden)

---

## Concept

Moving through a day, online or off, is often solitary. **Kin Garden** lets you call in a few of the people who shape you, living or remembered, and tell them about your day. Each one walks into MoMA's collection and brings back a real work that holds what you told them, with a few lines in their own voice, why they picked it, and, if it's on view, where to find it in the museum. Then you carry what they found back to the real people who inspired them.

**The connections:**
- you ↔ the people you carry (the kin you call in, and what you send back to them)
- your day ↔ MoMA's collection
- the screen ↔ the museum floor (works on view, with floor and gallery)
- each garden ↔ every other garden, through a shared ground that every visit adds to

## Two lineages, side by side

**Amelia: decentralized storytelling.** Amelia (Seneca-Cayuga Nation) brings the framework she developed from her Haudenosaunee storytelling tradition: a story that lives in many people and places at once, tied to features of the land, and lasting because no single teller holds it. In Kin Garden, the **companions are storytellers**. Each is trusted to retell your day in its own voice, ties its telling to a real work the way a story is tied to a river, keeps one thing worth carrying, and speaks forward to whoever will receive it. This is how the companions are asked to write.

**Samar: salvage as ecology.** The world's beings are assembled one salvaged part at a time: washers, lenses, rotors, wire, beads, hair, buttons. This comes from Lebanese and Levantine practice, where repairing and repurposing what was left was how life continued (what Ernesto Oroza calls *technological disobedience*). Here technology takes on the qualities of an ecology: repaired, accumulating, carrying where each part came from, its seams visible, against the smooth, seamless data aesthetic.

Both notes live in [`world/lineage/`](../world/lineage/), each with its context, so neither is borrowed as decoration.

## Progress

### Days 1–2: one engine, then a world on top of it

**v1.0 → v2.0 (Monday):** the engine. Claude reads the day, searches the **MoMA Collection API** for works each companion would reach for, and may only choose from real search results, which the code enforces. Then came whole-day journeys (online and in real life), sharing with your kin by email, text or DM, an opt-in shared network, playful orbs you can pick up and throw (from user input by Tristan Winger-Bearskin, who also shared Kin Garden with his online gaming community), and a painted garden under a sky after Leonardo da Vinci's misty landscapes.

### Where we started, and where we are

**v1.0, Monday morning:** a form for planting your companions, glowing orbs at the side, and a mycelium network growing underground. It still mentions the Chrome extension we dropped later that day.

![Kin Garden v1.0: planting companions above a mycelium garden](images/garden-background.png)

**v2.0, Monday evening:** the garden painted under a sky after Leonardo da Vinci's misty landscapes, now at [/studio](https://kin-garden.vercel.app/studio).

![Kin Garden v2.0: the painted garden at dusk](images/garden-v2.png)

**v3.0, Tuesday:** Samar's world on the live engine.

![Kin Garden v3.0: kin and their vessels in the overgrown garden](images/v3-world.jpg)

### Sharing it as we build

[![Kin Garden v3.0 reel: two worlds, one garden. Click to watch with sound](images/v3-reel-preview.gif)](video/kin-garden-v3-reel.mp4)

**[Watch the v3.0 reel](video/kin-garden-v3-reel.mp4)** (35 seconds, with sound): Amelia's painted garden and Samar's world meet at a seam and grow into one, then the new flow, step by step. The soundtrack is made entirely from the 23 material one-shots, placed where the world itself plays them.

- **[The reel](https://www.instagram.com/reel/DgYyhjNODVq/)** (25 seconds, music by Amelia): a garden of kin grows into the museum. We look up, melt into code, and become the sky.
- **[The garden growing](https://www.instagram.com/reel/DgYhxIIOBOO/)** (16 seconds), with our Day 1 release notes: v1.0, v1.5 and v2.0.
- **[Samar's first world-building note](https://www.instagram.com/p/DgaW5Suoenl/)**, by Samar Younes (@samaritual), with Amelia as collaborator: the thinking behind the world, shared before the world itself.

**How v3.0 works:** Samar's world-building now runs on the engine with live data, as a hybrid of both our styles:
1. **Call in your people.** "I call in ___": a few words about who each person is, whether they ask questions or take care of people, and whether they're still with us or remembered. Each one arrives as a being made of salvaged parts.
2. **Tell them about your day.** "What are you carrying today?" One thing at a time, online or off.
3. **Let them go.** Lift one of your people and let them go anywhere in the garden. The collection surfaces through the ground where they land, like germination.
4. **Click your glowing kin.** When they've found something, they blink and glow gold. Click one to open its vessel: a real MoMA work, their lines, why they picked it, and "on view now · 5th Floor, gallery 517. go and find it."
5. **Carry it back, and leave a seed.** Send what they found to the person who inspired them, and, if you choose, leave a seed in the community garden for whoever comes next. The seed shares only themes, kinds of kin and artworks, never names or journeys.

**Sound: "assembly is the score."** Every sound in the world is cut from real materials: washers, screws, beads, glass, brass, hair, buttons, springs, raffia and a sonar ping. There are 23 one-shots, tuned so overlapping sounds harmonize, and each kin plays its own note as you carry it.

![Samar's world sketch: the garden at the fruit stage](../world/sketch/stills/02-fruit-stage.jpg)

![Four vessels, each a different body](../world/sketch/stills/03-four-vessels.jpg)

**Tech:** plain HTML/CSS/JavaScript; Vercel serverless functions that keep the API keys private; Claude (Haiku to find themes, Sonnet for the companion voices); the MoMA Collection API; Upstash Redis for the shared network; HTML Canvas and the Web Audio API.

## Next (through Dec 4)

- **The ritual, designed together onsite:** how calling in your kin, the walk to works on view, and the seed you leave become one arc. This is the open question we're bringing to Thursday.
- **The world's full density:** the layers of growth, the heads that assemble part by part, pigment and overgrowth, on live data.
- **Commons, vault and absent:** how each work arrives depends on what we may do with its image (see question 1).
- **A physical piece:** a hand lens that shares its brass port with the vessels on screen.
- **Presentation:** a live demo, with a recorded fallback.

## Questions & challenges

1. **Image rights:** in the world, a public-domain work (*commons*) can be touched by the garden, a work in copyright (*vault*) stays whole behind glass, and a work with no image (*absent*) is held as an empty frame. The API has no rights field, so we can only guess from dates. Is there a way to know which works we may alter visually?
2. **Larger images:** the API's `fullImage` links point to `moma-images.museum.moma.org`, which isn't reachable from outside MoMA's network, so only small thumbnails load. Is there a public route to larger images?
3. **API search:** `searchtype=title` works, but `keyword` and `all` return errors. Is there a supported way to search by subject or theme?
4. **Live demo:** will the presentation room have reliable Wi-Fi for a live demo that calls the APIs?
5. **Presentation format:** how long does each team have, and can we present from our own laptop?
