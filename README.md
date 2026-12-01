# Kin Garden

> Wander your day with the people you love. Come back with something to tell them.

Amelia Winger-Bearskin and Samar Younes's project for the **MoMA × Anthropic Creative Sprint 2026**. Prompt: *Create Connections*.

**Status:** 🌱 v2.0, live at **[kin-garden.vercel.app](https://kin-garden.vercel.app)** · 📖 [Case study](https://studioamelia.com/kin-garden) · 📍 [Midweek update](docs/midweek-update.md) · 🗺️ [Roadmap](Roadmap.md)

> **On the `world-live` branch (preview, v3 in progress):** the front page is Samar Younes's world ([world/](world/README.md)) running on the live engine: the threshold sentence calls kin in, Claude and the MoMA collection answer, vessels open on real works (with where to find them in the galleries if they're on view), and leaving a seed plants your garden's threads in the shared ground. The companions now retell the day as storytellers, after Amelia's decentralized storytelling ([world/lineage/amelia.md](world/lineage/amelia.md)). The v2.0 garden lives on at `/studio`. Sound from material goes in [sounds/](sounds/README.md).

![Kin Garden](docs/images/garden-v2.png)

---

## The idea

Moving through a day, online or off, is often solitary. Kin Garden lets you bring a small garden of companions with you: people (and creatures) from your life, each with an explorer archetype. They appear as glowing orbs at the side of the page, drops of light that change shape, and that you can pick up and throw. Behind everything, a living garden grows, painted in the manner of an old Dutch still life under an evening sky: mycelium threading through the soil, tulips, roses, peonies and anemones blooming among ferns and grasses, and mushrooms coming up where the network reaches the surface.

List what you did today, online and in real life, and press **Reflect**. Each companion responds to the journey you took together. You get:

- **An artwork from MoMA's collection** for each companion, linked to moma.org, with the floor and gallery if it's on view
- **A few lines in each companion's voice**, and a short poem about the day
- **A generative "journey constellation"** showing the path your garden took
- **A message to send** to the real people your companions are inspired by, by email, text or DM

The point isn't to replace the people in your life. It's to give you something to bring back to them.

The project grows from Amelia's practice of **creative sistering**. She is a member of the Seneca-Cayuga Nation, and in Cayuga the word for aunt means "little mother," someone who helps raise you alongside your parents.

## How it works

1. **Plant your garden:** create 1–4 companions (name, relationship, archetype, a few words about them). Mark someone *remembered* if they're no longer living but still in your constellation of kin. Stored only in your browser.
2. **Add your journey:** what you did today, online and in real life: a walk, a recipe, an article, a call.
3. **Reflect:** Claude finds the themes running through your day and searches the **MoMA Collection API** for works each companion might reach for. It picks one real work per companion (it can only choose from the search results) and writes their response.
4. **Share it with your kin:** email the reflection, copy it for a text or DM, or send one companion's part to the person who inspired it.
5. **Join the network (optional):** add your garden's threads to the shared mycelium: themes and chosen artworks only, never your journey or names.

## Explorer archetypes

`Wanderer` · `Collector` · `Questioner` · `Caretaker` · `Dreamer` · `Trickster` · `Witness` · `Maker`

Each archetype sets the companion's voice and steers which artworks it reaches for.

## Play with the orbs

*An idea from Tristan Winger-Bearskin, from his play-testing.* Drag and throw a companion orb: it arcs, squashes when it hits an edge, bounces off the walls and the other orbs, then floats home. Orbs grow a little with play, and every third throw they sprout a seedling or a mushroom. Your browser remembers the throws, so the sprouts are still there next time.

![Orbs that have sprouted after being thrown](docs/images/orb-sprouts.png)

## Tech stack

- Plain HTML, CSS and JavaScript, no build step
- Vercel serverless functions in `/api`, which keep the Claude API key and MoMA token off the client
- Claude API: Haiku to find themes and search terms, Sonnet for the companion voices
- MoMA Collection API (sprint participant access)
- Upstash Redis (through Vercel Storage) for the opt-in shared network
- HTML Canvas for the living garden and the journey constellation

```
├── index.html · app.js · styles.css   # the web app
├── garden-bg.js        # the painted living garden and evening sky (canvas)
├── orbs.js             # throwable, sprouting companion orbs
├── api/
│   ├── reflect.js      # POST /api/reflect: themes → MoMA search → reflections (+ opt-in network record)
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
- The shared network is opt-in and stores only a count, short themes, archetypes and chosen artworks. Never journeys, names, relationships or traits
- Companions are *inspired by* the people you love. They never claim to be them

## Data & attribution

Artwork data and images come from **The Museum of Modern Art, New York**, via the MoMA Collection API provided to sprint participants. This project is a sprint entry and is not endorsed by MoMA.

## Team

- **Amelia Winger-Bearskin**: concept, code, AI system (companion voices, MoMA integration)
- **Samar Younes** ([@samaritual](https://github.com/samaritual)): concept and world-building: how the beings look and behave as material, the environment's visual language, and the threshold. See [`world/`](world/)
- **Tristan Winger-Bearskin**: user input and play-testing, including the idea for the throwable, sprouting orbs, and sharing Kin Garden with his online gaming community

## License

Code: MIT. Artwork data and images: © The Museum of Modern Art and the respective rights holders.
