# Kin Garden

> Choose someone to join you in exploring the MoMA Collection. Come back with something to tell them.

Amelia Winger-Bearskin and Samar Younes's project for the **MoMA × Anthropic Creative Sprint 2026**. Prompt: *Create Connections*.

**Status:** 🌱 **v6.0, the final build for the sprint**, live at **[kingarden.art](https://kingarden.art)** · v3.0 at [/v3](https://kingarden.art/v3) · v2.0 at [/studio](https://kingarden.art/studio) · 🌱 [Community garden](https://kingarden.art/garden) · 📖 [Case study](https://studioamelia.com/kin-garden) · 📍 [Midweek update](docs/midweek-update.md) · 🗺️ [Roadmap](Roadmap.md)

**[▶ Try it now: kingarden.art](https://kingarden.art)**

![Kin Garden v6.0: choose someone, cut out the vibes they bring, pollinate the field together, go through the lens, see what they brought back, and plant a seed in the community garden](docs/images/v6-walkthrough.gif)

*Type a name and cut out the words for what they bring. Someone you love grows out of salvaged parts, their words circling them. Drag them around and the field blooms behind them; prune what you like. Click the lens and fall with them through a night of nuts and bolts into MoMA's collection, down a drain of ink and mud, and up under the soil of a garden every visitor shares, where they are waiting with a real artwork chosen for you.*

The GIF is silent and sped up. **[Watch the 70-second walkthrough with sound](https://kingarden.art/docs/video/kin-garden-walkthrough-deck.mp4)** ([file](docs/video/kin-garden-walkthrough-deck.mp4)). Both were recorded from the v6.0 code running locally; the artwork shown in them is a stand-in, not a live result.

---

## The idea

**What if the people who shaped you could walk through a museum for you?**

Looking at art is often solitary. Kin Garden lets you call in a few of the people, places and ideas that shape you, living or remembered, and play with them for a minute. Each one then goes into MoMA's collection and brings back a real work chosen with you in mind, with a few lines in their own voice. Then you carry what they found back to the real people who inspired them.

The point isn't to replace the people in your life. It's to give you something to bring back to them.

Kin Garden is a hybrid of both our practices. The world, its beings and its materials come from **Samar Younes's** world-building ([`world/`](world/README.md)): the beings are assembled from salvaged parts (washers, lenses, rotors, wire, beads, hair), after the Lebanese and Levantine practice of repairing and repurposing what was left. The engine and the companions' voices come from **Amelia Winger-Bearskin's** practice of creative sistering and her framework of **decentralized storytelling** ([`world/lineage/amelia.md`](world/lineage/amelia.md)): each companion is a storyteller, trusted to speak in its own voice and to tie its telling to a real work, the way a story is tied to a river.

## How it works (v6.0)

1. **Choose someone.** The first screen is a night sky in dark inks with a slow constellation of loose parts. Type a name: a grandmother, a best friend, the cat, a city, an idea. Then cut out the words for what they bring, as many as fit. Some say what kind of kin they are (friend, family, kin, ancestor, descendant, stranger, self, animal, plant, water, land, city, idea, unknown), some say how they are to you now (near, far, lost, longed for, inherited, never met, in friction, yet to come), and some are simply vibes (joy, mischief, calm, storm, music, stories, comfort, trouble, wonder, home). Each word is a scrap of paper with its own colour, lettering and tilt, and each one you pick floats up on a long string tied to the name.
2. **Invoke, then pollinate.** Your kin assembles as a being made of washers, lenses, springs, beads and hair, with the same paper scraps circling it. A prompt at the bottom lets you add a second and third. Drag them around the field and they pollinate it: stems and blooms grow wherever they go, and the colour fades a few seconds after they pass so the field keeps its air. Tap anything they grew to prune it.
3. **Stray, through the lens.** Once most of the field is in bloom (never before fifteen seconds of play, or after forty), a lens opens. Click it and your kin go through together. The lens grows until you are inside it, falling with them past inked cut-out nuts, bolts, washers and empty frames on an indigo night. At the end everything melts and is washed round and down a drain of ink and mud, into the soil. Meanwhile Claude reads who each kin is and how you played, picks search words for each one, and searches the **MoMA Collection API**. Each kin can only choose from works that really came back, works with pictures come first, and no two kin bring the same work.
4. **See what they brought back.** You surface under the soil of the community garden, its seeds and roots overhead, and a small bubble of ink tells you what just happened. Click a kin and everything else falls away: the work, a few lines in their voice in the dot font, a short poem about your time together, and a large **Go back**.
5. **Carry it back.** From the same view, send what they found to the person who inspired them, by your phone's share menu or email. That is the point of the whole thing.
6. **Plant the seed.** After the first artwork a seed appears, wearing its invitation in a curl of letters. Click it and it rises into the surface above you and sends down roots in your kin's colours. Two ways on remain: begin again, or see your seed in the community garden.
7. **Walk the community garden.** The **[community garden](https://kingarden.art/garden)** is one long bed you walk sideways along a beaded root, a plant for every visit, each work hanging on its plant in a tiny frame. Open a seed story to read its themes and what kinds of kin carried it. Names are never shared. One of your kin may pick up a thread a stranger left there and follow it into the collection, so every visit quietly feeds the next.

How a kin is to you changes how their lines are written: far is sent across a distance, lost and never met are told in the past or conditional, yet to come is spoken to them in the future, in friction ends unreconciled, and inherited passes from hand to hand until it reaches you.

The look is **Desert dusk**, Samar's palette: a pale sky sinking into warm sand, indigo ink, and colour that lives on the kin, never in the air. The first screen is a cut-and-paste game, like choosing words for a mad lib from a magazine. Two typefaces only: Doto, the dot font, as the world's voice, and Libre Franklin for everything else.

**Sound: "assembly is the score."** The sounds are cut from real materials (washers, screws, beads, glass, brass, hair, buttons, springs, raffia and a sonar ping) and from Amelia's and Tristan's recorded voices for the kin, the seeds, pruning and the song in the vortex. Material sounds are tuned to D major pentatonic so overlapping sounds harmonize. Sound is on by default until you turn it off. See [`sounds/`](sounds/README.md).

**Studio (v2.0)** at [/studio](https://kingarden.art/studio) keeps the earlier painted garden: companions with explorer archetypes, whole-day journeys, a journey constellation, and throwable, sprouting orbs.

## Explorer archetypes (Studio)

`Wanderer` · `Collector` · `Questioner` · `Caretaker` · `Dreamer` · `Trickster` · `Witness` · `Maker`

Each archetype sets the companion's voice and steers which artworks it reaches for.

## Play with the orbs (Studio)

*An idea from Tristan Winger-Bearskin, from his play-testing.* Drag and throw a companion orb: it arcs, squashes when it hits an edge, bounces off the walls and the other orbs, then floats home. Orbs grow a little with play, and every third throw they sprout a seedling or a mushroom. Your browser remembers the throws, so the sprouts are still there next time.

![Orbs that have sprouted after being thrown](docs/images/orb-sprouts.png)

## Tech stack

- Plain HTML, CSS and JavaScript, no build step
- Vercel serverless functions in `/api`, which keep the Claude API key and MoMA token off the client
- Claude API: a fast model finds search terms and writes the kin's voices so they come back quickly (`CLAUDE_REFLECT_MODEL` switches the voices to a larger model)
- MoMA Collection API (sprint participant access)
- Upstash Redis (through Vercel Storage) for the opt-in shared network
- HTML Canvas for the world, the living garden and the journey constellation; the Web Audio API for sound

```
├── index.html          # v6.0: the world (one self-contained page: canvas, sound, the lens, the live engine)
├── next.html           # preview copy of the front page, for trying changes before they go live
├── v3.html             # v3.0, kept at /v3
├── garden.html         # the community garden at /garden
├── studio.html · app.js · styles.css  # v2.0 Studio
├── garden-bg.js        # Studio: the painted living garden (canvas)
├── orbs.js             # Studio: throwable, sprouting companion orbs
├── sounds/             # material one-shots, recorded voices and their manifest
├── api/
│   ├── reflect.js      # POST /api/reflect: themes → MoMA search → reflections (+ opt-in network record)
│   ├── seed.js         # POST /api/seed: leave a signed seed in the shared network
│   ├── network.js      # GET  /api/network: the shared network's count, themes and top works
│   ├── image.js        # GET  /api/image: MoMA thumbnails fetched server-side
│   ├── moma-test.js    # GET  /api/moma-test: inspect raw MoMA API responses (dev only)
│   ├── _lib.js         # Claude + MoMA helpers
│   └── _network.js     # Redis helpers for the shared network
├── docs/               # midweek update, images, the walkthrough video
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

- When you click the lens, each kin's name, the words you chose for them and a short description of how you played are sent to write their lines. Kin Garden does not store that request
- Nothing is sent to anyone else unless you share it
- The community garden is opt-in (planting the seed) and stores only short themes, the kinds of kin and words chosen for them, an internal character type for each kin, and the artworks. Never names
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
