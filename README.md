# Kin Garden *(working title)*

> Wander your day with the people you love, and turn it into small, poetic reflections drawn from MoMA's collection, to share with your kin.

Amelia and Samar's project for the **MoMA × Anthropic Creative Sprint 2026**. Prompt: *Create Connections*.

**Status:** 🌱 v1.0 web app, live at **[kin-garden.vercel.app](https://kin-garden.vercel.app)** · 📖 [Case study](https://studioamelia.com/kin-garden) · 📍 [Midweek update](docs/midweek-update.md)

![Kin Garden](docs/images/garden-background.png)

---

## The idea

Moving through a day, online or off, is often solitary. Kin Garden lets you bring a small "garden" of companions with you: people (and creatures) from your real life, each with an explorer archetype. They appear as glowing orbs at the side of the page, shifting shape like drops of light. Behind everything, a living garden grows: mycelium spreading through the soil, plants blooming, and mushrooms coming up where the network reaches the surface.

Whenever you want, press **Reflect**. Each companion responds to the journey you've just taken through its own lens. You get:

- **An artwork from MoMA's collection** for each companion, linked back to moma.org
- **A few lines of poetic text** about what you saw together
- **A generative "journey constellation"** image showing the path your garden took
- **A message you can send** to the real people your companions are based on, by email, text or DM, so the reflection starts a real conversation

The point isn't to replace the people in your life. It's to give you something to bring back to them.

## Example garden

| Companion | Relationship | Archetype |
|---|---|---|
| 🟠 Orb A | Adult child | **The Questioner**: asks "why?" about everything |
| 🟢 Orb B | Longtime caregiver | **The Caretaker**: notices who is being looked after, and who isn't |
| 🟣 Orb C | A beloved pet, remembered | **The Dreamer**: follows light, warmth and strange corners |

## Explorer archetypes (v1)

`Wanderer` · `Collector` · `Questioner` · `Caretaker` · `Dreamer` · `Trickster` · `Witness` · `Maker`

Each archetype sets the companion's voice and steers which artworks it reaches for.

## How it works

1. **Plant your garden:** create 1–4 companions (name, relationship, archetype, a few words about them). Stored only in your browser.
2. **Add your journey:** list what you did today, online and in real life: a walk, a recipe, an article, a call.
3. **Reflect:** Claude finds the themes running through your journey and searches the **MoMA Collection API** for works each companion might reach for. It picks one real work per companion (it can only choose from the search results) and writes their response.
4. **See it:** the journey poem, a generative constellation, and each companion's artwork and lines.
5. **Share it with your kin:** email the reflection, copy it for a text or DM, or send one companion's part to the person who inspired it.

See [`Architecture.md`](Architecture.md) for the technical design and [`Roadmap.md`](Roadmap.md) for the sprint plan.

## Tech stack

- Plain HTML, CSS and JavaScript (no build step)
- Vercel serverless functions in `/api`. They keep the Claude API key and MoMA token off the client
- Claude API: Haiku to find themes, Sonnet for the poetic pass
- MoMA Collection API, with sprint participant access
- HTML Canvas for the journey constellation and the living garden background

```
├── index.html · app.js · styles.css   # the web app
├── garden-bg.js        # living garden background (canvas)
├── api/
│   ├── reflect.js      # POST /api/reflect: themes → MoMA search → reflection
│   ├── moma-test.js    # GET /api/moma-test: inspect raw MoMA API responses (dev only)
│   └── _lib.js         # Claude + MoMA helpers
├── vercel.json · package.json · .env.example
```

## Running it

**Deployed:** push to `main` and Vercel deploys automatically.

**Secrets:** in Vercel go to Project → Settings → Environment Variables and add `ANTHROPIC_API_KEY` and `MOMA_API_TOKEN`. Never commit them.

**Locally (optional):**
```bash
npm i -g vercel
vercel link            # connect this folder to the Vercel project
vercel env pull .env.local
vercel dev             # http://localhost:3000
```

**Check the MoMA API:** open `/api/moma-test` (a random work on view) or `/api/moma-test?search=river` to see the raw response fields.

## Privacy by design

- Companions live in your browser's local storage. Only their short descriptions are sent when you press Reflect
- You choose exactly what goes into a journey
- Companions are *inspired by* the people you love. They never claim to be them

## Data & attribution

Artwork data and images come from **The Museum of Modern Art, New York**, via the MoMA Collection API provided to sprint participants. This project is a sprint entry and is not endorsed by MoMA.

## Team

- **Amelia Winger-Bearskin**: concept, code, AI system (companion voices, MoMA integration)
- **Samar Yunes** ([@samaritual](https://github.com/samaritual)): concept, world-building: how the beings look and behave as material, the environment's visual language, and the threshold. See [`world/`](world/)

## License

Code: MIT. Artwork data and images: © The Museum of Modern Art and the respective rights holders.
