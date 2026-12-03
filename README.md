# Kin Garden

> Wander your day with the people you love. Come back with something to tell them.

Amelia Winger-Bearskin and Samar Younes's project for the **MoMA × Anthropic Creative Sprint 2026**. Prompt: *Create Connections*.

**Status:** 🌱 v5.0, live at **[kin-garden.vercel.app](https://kin-garden.vercel.app)** · v3.0 at [/v3](https://kin-garden.vercel.app/v3) · v2.0 at [/studio](https://kin-garden.vercel.app/studio) · 🌱 [Community garden](https://kin-garden.vercel.app/garden) · 📖 [Case study](https://studioamelia.com/kin-garden) · 📍 [Midweek update](docs/midweek-update.md) · 🗺️ [Roadmap](Roadmap.md)

**[▶ Try it now: kin-garden.vercel.app](https://kin-garden.vercel.app)**

![Kin Garden v4.6: call someone in, pollinate the field together, go through the lens, and surface under the community garden](docs/images/v4-6-walkthrough.gif)

*Type a name. Someone you love grows out of salvaged parts. Drag them around and the field blooms behind them; burst what you like. Click the lens and fall with them through a night of nuts and bolts into MoMA's collection, down a drain of ink and mud, and up under the soil of a garden every visitor shares, where they are waiting with a real artwork chosen for you.* (The walkthrough is silent and sped up; the live site has sound, and it is worth turning on.)

---

## The idea

**What if the people who shaped you could walk through a museum for you?**

Moving through a day, online or off, is often solitary. Kin Garden lets you call in a few of the people who shape you, living or remembered, and tell them about your day. Each one walks into MoMA's collection and brings back a real work that holds what you told them, with a few lines in their own voice, why they picked it, and, if it's on view, where to find it in the museum. Then you carry what they found back to the real people who inspired them.

The point isn't to replace the people in your life. It's to give you something to bring back to them.

v3.0 is a hybrid of both our practices. The world, its beings and its materials come from **Samar Younes's** world-building ([`world/`](world/README.md)): the beings are assembled from salvaged parts (washers, lenses, rotors, wire, beads, hair), after the Lebanese and Levantine practice of repairing and repurposing what was left. The engine and the companions' voices come from **Amelia Winger-Bearskin's** practice of creative sistering and her framework of **decentralized storytelling** ([`world/lineage/amelia.md`](world/lineage/amelia.md)): each companion is a storyteller, trusted to retell your day in its own voice and to tie its telling to a real work, the way a story is tied to a river.

## How it works (v5.0)

1. **Bring someone with you.** Type a name: a grandmother, a best friend, the cat, someone you still miss. Mark what kind of kin they are, as many as fit: friend, family, ancestor, descendant, stranger, self, animal, plant, water, land, city, idea, unknown. Then mark how they are to you now: near, far, lost, longed for, inherited, never met, in friction, yet to come. These change how their lines are written: far is sent across a distance, lost and never met are told in the past or conditional, yet to come is spoken to them in the future, in friction ends unreconciled, and inherited passes from hand to hand until it reaches you. They assemble on screen as a being made of washers, lenses, springs, beads and hair. You can bring up to three, and tell the garden what each one is like.
2. **Invoke, then pollinate.** A prompt at the bottom lets you add a second and third companion. Drag your kin around the field and they pollinate it: stems, blooms and colour grow wherever they go. Tap anything they grew to prune it.
3. **Through the lens.** Once most of the field is in bloom (and never before fifteen seconds of play, or after forty), a lens opens. Click it and your kin go through together. The lens closes behind them, the screen turns to night and you fall with them past nuts, bolts, washers and empty frames; the kin shrink, then grow into the forms they will come back in. At the end everything melts and is washed round and down a drain of ink and mud, into the soil. Claude reads how you played (who roamed, who stayed close, what grew, what you burst), picks search words for each kin, and searches the **MoMA Collection API**. Each kin can only choose from works that really came back, and the code enforces it.
4. **Open what they found.** You surface under the soil of the community garden, its seeds and roots overhead. Your kin return glowing. Click one to see the artwork, a few lines in their voice, why they picked it, a link to moma.org and, if it's on view, the floor and gallery.
5. **Carry it back.** Send what they found to the person who inspired them, by your phone's share menu or email. That is the point of the whole thing.
6. **Leave a seed.** Touch the seed and it rises into the surface above you and sends down roots in your kin's colours. The artworks and their themes join the **[community garden](https://kin-garden.vercel.app/garden)**: one long bed you walk sideways, a plant for every visit, each work hanging on its plant in a tiny frame. Names are never shared.
7. **Follow someone else's detour.** One of your kin may pick up a thread a stranger left in the garden and follow it into the collection. Every visit quietly feeds the next.

The look is **Desert dusk**, Samar's palette: a pale sky sinking into warm sand, indigo ink, and colour that lives on the kin, never in the air. Two typefaces only: Doto, the dot font, as the world's voice, and Libre Franklin for everything else.

**Sound: "assembly is the score."** Every sound is cut from real materials: washers, screws, beads, glass, brass, hair, buttons, springs, raffia and a sonar ping. There are 23 one-shots, tuned to D major pentatonic so overlapping sounds harmonize, and each kin plays its own note as you carry it. See [`sounds/`](sounds/README.md).

**Studio (v2.0)** at [/studio](https://kin-garden.vercel.app/studio) keeps the earlier painted garden: companions with explorer archetypes, whole-day journeys, a journey constellation, and throwable, sprouting orbs.

## Explorer archetypes (Studio)

`Wanderer` · `Collector` · `Questioner` · `Caretaker` · `Dreamer` · `Trickster` · `Witness` · `Maker`

Each archetype sets the companion's voice and steers which artworks it reaches for.

## Play with the orbs (Studio)

*An idea from Tristan Winger-Bearskin, from his play-testing.* Drag and throw a companion orb: it arcs, squashes when it hits an edge, bounces off the walls and the other orbs, then floats home. Orbs grow a little with play, and every third throw they sprout a seedling or a mushroom. Your browser remembers the throws, so the sprouts are still there next time.

![Orbs that have sprouted after being thrown](docs/images/orb-sprouts.png)

## Tech stack

- Plain HTML, CSS and JavaScript, no build step
- Vercel serverless functions in `/api`, which keep the Claude API key and MoMA token off the client
- Claude API: Haiku finds themes and search terms and, in v4.5, writes the kin's voices so they come back fast (`CLAUDE_REFLECT_MODEL` switches the voices to Sonnet)
- MoMA Collection API (sprint participant access)
- Upstash Redis (through Vercel Storage) for the opt-in shared network
- HTML Canvas for the world, the living garden and the journey constellation; the Web Audio API for sound

```
├── index.html          # v5.0: the world (one self-contained page: canvas, sound, the lens, the live engine)
├── next.html           # preview copy of the front page, for trying changes before they go live
├── v3.html             # v3.0, kept at /v3
├── garden.html         # the community garden at /garden
├── studio.html · app.js · styles.css  # v2.0 Studio
├── garden-bg.js        # Studio: the painted living garden (canvas)
├── orbs.js             # Studio: throwable, sprouting companion orbs
├── sounds/             # 23 material one-shots and their manifest
├── api/
│   ├── reflect.js      # POST /api/reflect: themes → MoMA search → reflections (+ opt-in network record)
│   ├── seed.js         # POST /api/seed: leave a signed seed in the shared network
│   ├── network.js      # GET  /api/network: the shared network's count, themes and top works
│   ├── image.js        # GET  /api/image: MoMA thumbnails fetched server-side
│   ├── moma-test.js    # GET  /api/moma-test: inspect raw MoMA API responses (dev only)
│   ├── _lib.js         # Claude + MoMA helpers
│   └── _network.js     # Redis helpers for the shared network
├── docs/               # midweek update, images
├── world/              # Samar's world-building and mood board
├── vercel.json · package.json · .env.example
```

See [`Architecture.md`](Architecture.md) for the technical design.

## Running it

**Deployed:** push to `main` and Vercel deploys automatically.

**Secrets:** in Vercel go to Project → Settings → Environment Variables and add `ANTHROPIC_API_KEY` and `MOMA_API_TOKEN`. The Redis variables (`KV_REST_API_URL`, `KV_REST_API_TOKEN`) are added when you connect a Redis database under **Storage**. Never commit secrets.

**Locally (optional):**
```bash
npm i -g vercel
vercel link            # connect this folder to the Vercel project
vercel env pull .env.local
vercel dev             # http://localhost:3000
```

**Check the MoMA API:** open `/api/moma-test` (a random work on view) or `/api/moma-test?search=river` to see raw response fields.

## Privacy by design

- Companions live in your browser's local storage. Only their short descriptions are sent when you press Reflect, to write the reflection
- You choose exactly what goes into a journey, and nothing is sent to anyone unless you share it
- The shared network is opt-in (leaving a seed) and stores only a count, short themes, archetypes and chosen artworks. Never journeys, names, relationships or traits
- Companions are *inspired by* the people you love. They never claim to be them

## Data & attribution

Artwork data and images come from **The Museum of Modern Art, New York**, via the MoMA Collection API provided to sprint participants. This project is a sprint entry and is not endorsed by MoMA.

## Team

- **Amelia Winger-Bearskin**: concept, code, AI system (companion voices, MoMA integration), sound
- **Textures:** from *Future Ancestors* by Samar Younes and from *SKYWORLD/CLOUDWORLD* by Amelia Winger-Bearskin, used with permission. See [`world/textures/`](world/textures/)
- **Samar Younes** ([@samaritual](https://github.com/samaritual)): concept and world-building: the beings and their materials, the world's visual language, the threshold and the vessels. See [`world/`](world/)
- **Tristan Winger-Bearskin**: user input and play-testing, including the idea for the throwable, sprouting orbs, and sharing Kin Garden with his online gaming community

## License

Code: MIT. Artwork data and images: © The Museum of Modern Art and the respective rights holders.
