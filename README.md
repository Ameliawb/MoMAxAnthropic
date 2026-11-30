# MoMAxAnthropic
Me and Samar's Project for the MoMA x Anthropic Creative Sprint 2026
# Kin Garden *(working title)*

> A Chrome extension that lets you browse the web with the people you love — and turns your wandering into small, poetic reflections drawn from MoMA's collection.

Built for the **MoMA × Anthropic Creative Sprint** — prompt: *Create Connections*.

**Status:** 🌱 Concept / pre-alpha — architecture defined, build starting.

---

## The idea

Browsing is usually solitary. Kin Garden lets you bring a small "garden" of companions with you: people (and creatures) from your real life, each with an explorer archetype. They show up as tiny orbs at the side of your browser.

Whenever you want, press **Reflect**. Each companion responds to the journey you've just taken through its own lens. You get:

- **An artwork from MoMA's collection** for each companion, linked back to moma.org
- **A few lines of poetic text** about what you saw together
- **A generative "journey constellation"** image showing the path your garden took
- **A share card** you can send to the real person the companion is based on, so the reflection starts a real conversation

The point isn't to replace the people in your life. It's to give you something to bring back to them.

## Example garden

| Companion | Relationship | Archetype |
|---|---|---|
| 🟠 Orb A | Adult child | **The Questioner**: asks "why?" about everything |
| 🟢 Orb B | Longtime caregiver | **The Caretaker**: notices who is being looked after, and who isn't |
| 🟣 Orb C | A beloved pet, remembered | **The Dreamer**: follows light, warmth and strange corners |

## Explorer archetypes (v1)

`Wanderer` · `Collector` · `Questioner` · `Caretaker` · `Dreamer` · `Trickster` · `Witness` · `Maker`

Each archetype sets the companion's voice and steers which parts of the MoMA collection it reaches for. For example, the *Maker* leans toward Architecture & Design, and the *Witness* leans toward photography.

## How it works

1. **Plant your garden:** create 1–4 companions (name, relationship, archetype, a few words about them). Stored only on your device.
2. **Start a journey:** the extension notes page titles and sites as you browse. You can pin moments or highlighted text.
3. **Reflect:** you review the journey, remove anything private, then Claude finds the themes, picks real works from the MoMA collection data, and writes each companion's response.
4. **Keep or share:** save the reflection, or export it as an image card.

See [`ARCHITECTURE.md`](ARCHITECTURE.md) for the technical design and [`ROADMAP.md`](ROADMAP.md) for the sprint plan.

## Tech stack

- Chrome extension (Manifest V3, Side Panel API), vanilla JS / TypeScript
- Claude API via a small serverless proxy (Cloudflare Worker) so no API key ships in the extension
- MoMA open collection data (CC0), pre-processed into a compact local index
- HTML Canvas for the generative journey image

## Privacy by design

- Companions live in `chrome.storage.local` and never leave your device except as short descriptions sent with a Reflect request
- Nothing is recorded unless a journey is active. You review and can delete every page before reflecting
- Sensitive sites (banking, health, email) are excluded by default
- Companions are *inspired by* the people you love. They don't claim to be them

## Getting started

> 🚧 Not yet runnable. Setup steps will land with the first build.

```bash
git clone https://github.com/<you>/kin-garden
cd kin-garden
# 1. Build the MoMA index:   python scripts/build_index.py
# 2. Run the proxy:          cd worker && npx wrangler dev
# 3. Load the extension:     chrome://extensions → Developer mode → Load unpacked → /extension
```

## Data & attribution

Artwork metadata comes from **The Museum of Modern Art (MoMA) Collection** dataset on GitHub, released under CC0. Thanks to MoMA. This project is a sprint entry and is not endorsed by MoMA.

## Team

- **Amelia Winger-Bearskin**: concept, design, Code
- **Samar Yunes**: Concept, Design, Architecture

## License

Code: MIT. MoMA data: CC0 (see the MoMA collection repository).
