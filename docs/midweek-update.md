# Midweek Project Update: Kin Garden

**Team:** Amelia Winger-Bearskin & Samar Younes
**Prompt:** *Create Connections*
**Live:** [kin-garden.vercel.app](https://kin-garden.vercel.app) (v4.0) · v3.0 at [/v3](https://kin-garden.vercel.app/v3) · v2.0 at [/studio](https://kin-garden.vercel.app/studio)
**Repo:** [github.com/Ameliawb/MoMAxAnthropic](https://github.com/Ameliawb/MoMAxAnthropic)
**Case study:** [studioamelia.com/kin-garden](https://studioamelia.com/kin-garden)

---

## Concept

**Who authors the pathways through which we encounter culture? What happens when we bring kinship, ritual and a little disobedience into them?**

Moving through a day, online or off, is often solitary. **Kin Garden** lets you call in a few of the people who shape you, living or remembered, and tell them about your day. Each one walks into MoMA's collection and brings back a real work that holds what you told them, with a few lines in their own voice, why they picked it, and, if it's on view, where to find it in the museum. Then you carry what they found back to the real people who inspired them.

**The connections:**
- you ↔ the people you carry (the kin you call in, and what you send back to them)
- your day ↔ MoMA's collection
- the screen ↔ the museum floor (works on view, with floor and gallery)
- each garden ↔ every other garden, through a shared ground that every visit adds to
- each visit ↔ the next stranger's visit: a seed someone leaves can change what the next visitor's kin find

## Two lineages, side by side

**Amelia: decentralized storytelling.** Amelia (Seneca-Cayuga Nation) brings the framework she developed from her Haudenosaunee storytelling tradition: a story that lives in many people and places at once, tied to features of the land, and lasting because no single teller holds it. In Kin Garden, the **companions are storytellers**. Each is trusted to retell your day in its own voice, ties its telling to a real work the way a story is tied to a river, keeps one thing worth carrying, and speaks forward to whoever will receive it. This is how the companions are asked to write.

**Samar: environment, Quantum Craft™ and Future Ancestors.** Samar's lifelong subject is environment: the spatial, somatic, cultural and synthetic conditions through which perception, cognition and agency are produced. Quantum Craft™ treats all conditions as workable material, and Future Ancestors investigates how cultural memory mutates through circulation while retaining traces of its provenance. In Kin Garden these inquiries extend into computational scenography: interfering with the choreography of digital encounters through invocation, perceptual multiplicity, material mutation and reciprocal exchange. The museum's archive becomes a terrain for other ways of wandering, sensing and imagining.

**Salvage as ecology.** The world's beings assemble themselves one salvaged part at a time: washers, lenses, rotors, wire, beads, hair, buttons. Rooted in Lebanon's landscapes of rupture and regeneration, salvage becomes a way of thinking, an act of resistance and technological disobedience, where fragments of previous lives are reassembled beyond their intended functions. Here technology takes on the qualities of an ecology: repaired, accumulating, carrying where each part came from, its seams visible, against the smooth, seamless data aesthetic.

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

**v4.0, Tuesday night:** Samar's notes, built. Her portal became a brass lens: drag one of your kin into it, the others swirl in after it, and the whole garden spirals through. It now works on phones as well as laptops. Textures from Samar Younes's *Future Ancestors* and Amelia Winger-Bearskin's *SKYWORLD/CLOUDWORLD*, and a [community garden](https://kin-garden.vercel.app/garden) of every seed left. v3.0 is kept at [/v3](https://kin-garden.vercel.app/v3).

![Kin Garden v4.0: the garden spiralling into the brass lens](images/v4-lens.jpg)

### Sharing it as we build

[![Kin Garden v4.0 dev log: the vortex and the seed. Click to watch with sound](images/v4-devlog-preview.gif)](video/kin-garden-v4-devlog.mp4)

**[Watch the v4.0 dev log](video/kin-garden-v4-devlog.mp4)** (35 seconds, with sound), Amelia's Day 2 dispatch on LinkedIn: each step of the new flow with a note on how it's built (one HTML file with Canvas 2D and Web Audio, grounded picks from the MoMA Collection API, the vortex score from Amelia's *water fire performance*, signed seeds in Upstash Redis). Recorded offline, so the works shown are the built-in sample picks.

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

**Sound: "assembly is the score."** Samar's idea, sound from material with no synth score, made with one-shots Amelia recorded and shaped in Ableton. Every sound in the world is cut from real materials: washers, screws, beads, glass, brass, hair, buttons, springs, raffia and a sonar ping. There are 23 one-shots, tuned so overlapping sounds harmonize, and each kin plays its own note as you carry it.

![Samar's world sketch: the garden at the fruit stage](../world/sketch/stills/02-fruit-stage.jpg)

![Four vessels, each a different body](../world/sketch/stills/03-four-vessels.jpg)

**Tech:** plain HTML/CSS/JavaScript; Vercel serverless functions that keep the API keys private; Claude (Haiku to find themes, Sonnet for the companion voices); the MoMA Collection API; Upstash Redis for the shared network; HTML Canvas and the Web Audio API.

## The ritual, in progress

The ritual is what we're designing together onsite on Thursday. Two threads are coming together.

**Amelia: the walk and the way through.** The reflections shouldn't stay on the screen. Each kin points to a work that is actually on view at MoMA, so the ritual can continue as a walk through the galleries; the "on view now" thread is already live. The companions speak as storytellers, so what they bring back is told in their own voice and tied to a real work. And from play-testing: a first-time visitor should always know what to do next. Poetic and clear aren't opposites; it's about where each one lives.

**Samar: four ritual movements.** Coming from scenography, Samar composes the experience through gesture, atmosphere, movement, proximity, sound and shifts in attention, so the steps become five movements in one continuous environment. Why a ritual at all: it changes the quality of attention, against the speed and habit most interfaces train.

- **Invoke:** bringing a presence into being. Calling in your people.
- **Offer:** giving them fragments of our lived experience (the day, a memory, a question).
- **Stray:** entrusting them to wander somewhere we can't entirely anticipate.
- **Encounter:** discovering what they've unearthed through their peculiar sensibilities and affinities.
- **Recirculate:** letting something from that encounter travel back to our kin, or settle into the collective garden. Sending and seeding as two expressions of reciprocity.

The environment choreographs attention through its own behaviour, almost like stagecraft: fragments tremble and begin assembling; a being leans toward you and breathes; an opening appears in its body; its parts resist a moment, then drift away; it returns carrying a new glow, texture, sound or fragment. The garden at rest is abundant; the garden attending lets the rest recede as one being comes into presence. In her words: *"Compose the conditions for discovery, without choreographing discovery itself."*

**Where they meet.** We both want the world itself to do the explaining: the visitor should understand how to participate, while what participation produces stays a surprise. Our test is Amelia's play-test: someone who has never seen it tries it with no help, and we note every place they stop. That list is our agenda.

**Open questions for Thursday:**
- Can the first ten seconds work without a form, so the name, relationship and qualities emerge as you interact with a being, with room for nameless, imagined, nonhuman or collective kin?
- Can earlier seeds influence later discoveries, so the community garden becomes a living counter-archive of how people relate to art? Visitors must always be able to withhold a seed.

## Next (through Dec 4)

- **The ritual, designed together onsite:** bringing the four movements, the walk to works on view and the play-test together into one arc (see above).
- **The world's full density:** the layers of growth, the heads that assemble part by part, pigment and overgrowth, on live data.
- **Commons, vault and absent:** how each work arrives depends on what we may do with its image (see question 1).
- **Reveal inheritance:** test that one visit changes another, and when a kin's find came from an earlier seed, let it say so in its own voice.
- **A build freeze and a recorded run:** a recorded complete encounter for the presentation, with the live link as a bonus.

*After the sprint:* a physical piece (a hand lens that shares its brass port with the vessels on screen) and other archives.

## Questions & challenges

1. **Image rights:** in the world, a public-domain work (*commons*) can be touched by the garden, a work in copyright (*vault*) stays whole behind glass, and a work with no image (*absent*) is held as an empty frame. The API has no rights field, so we can only guess from dates. Is there a way to know which works we may alter visually?
2. **Larger images:** the API's `fullImage` links point to `moma-images.museum.moma.org`, which isn't reachable from outside MoMA's network, so only small thumbnails load. Is there a public route to larger images?
3. **API search:** `searchtype=title` works, but `keyword` and `all` return errors. Is there a supported way to search by subject or theme?
4. **Live demo:** will the presentation room have reliable Wi-Fi for a live demo that calls the APIs?
5. **After the sprint:** what would it take for Kin Garden to stay live on moma.org? (Hosting, API access, Claude costs, image rights, moderation and privacy of seeds, accessibility.)

*Answered:* each team presents for three minutes from one shared laptop.
