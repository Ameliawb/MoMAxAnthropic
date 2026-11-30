# Architecture

> **Current build (Dec 2026): web prototype.** The live app is a static site (`index.html`, `app.js`, `garden-bg.js`) plus Vercel functions: `api/reflect.js` (Claude themes → MoMA Collection API title search → Claude reflections), `api/image.js` (fetches MoMA thumbnails server-side with the token) and `api/moma-test.js` (dev helper). The MoMA API is used directly instead of a local index. The Chrome extension design below was our first plan and is now shelved: journeys are what you did today, online and in real life, typed or pasted in.

## Overview

```mermaid
flowchart LR
  subgraph Browser["Chrome extension (MV3)"]
    SP["Side panel<br/>orbs + Reflect UI"]
    SW["Service worker<br/>journey recorder"]
    CS["Content script<br/>pin moment / selected text"]
    ST[("chrome.storage.local<br/>garden + journeys + reflections")]
    IDX[("moma-index.json<br/>slim MoMA collection")]
    CV["Canvas renderer<br/>journey constellation + share card"]
  end
  subgraph Cloud["Serverless proxy (Cloudflare Worker)"]
    W["/reflect endpoint<br/>holds API key, rate limits"]
  end
  C["Claude API"]
  M["moma.org<br/>artwork pages"]

  SW -- "tabs.onUpdated: title, domain, time" --> ST
  CS -- "pinned text" --> ST
  SP -- "1. read journey + garden" --> ST
  SP -- "2. themes request" --> W --> C
  SP -- "3. keyword search by theme + archetype" --> IDX
  SP -- "4. candidates → reflection request" --> W
  SP --> CV
  SP -- "links out" --> M
```

## Components

### 1. Side panel (`extension/sidepanel/`)
- Uses `chrome.sidePanel` so the orbs sit beside every page without injecting UI into sites (more reliable than floating overlays, and fine for the MVP).
- Views: **Garden** (create/edit companions), **Journey** (live list of pages, start/stop, remove items), **Reflection** (results + export).
- Orbs: small CSS/SVG circles, one color per companion. They pulse gently while a journey is active.

### 2. Service worker (`extension/background.js`)
- When a journey is active, listens to `chrome.tabs.onUpdated` / `onActivated` and logs `{title, domain, url, timestamp}`.
- Skips a denylist of sensitive domains and all incognito tabs.
- Registers a context-menu item, *"Pin this moment for my garden"*, that saves selected text.

### 3. MoMA index (`scripts/build_index.py` → `extension/data/moma-index.json`)
- Source: MoMA's open `Artworks.json` (CC0, ~160k records, **no images**).
- Offline step: keep records with a title, artist, date, classification and a moma.org URL. Trim to ~5–10k works and these fields: `id, title, artist, date, medium, classification, department, url`, plus a precomputed keyword bag.
- Target size: under 3 MB so it can ship inside the extension.
- **Archetype → collection bias** (tunable):

| Archetype | Leans toward |
|---|---|
| Wanderer | Prints & illustrated books, landscapes, maps |
| Collector | Drawings, multiples, series |
| Questioner | Conceptual art, text-based works |
| Caretaker | Domestic design, portraits, textiles |
| Dreamer | Surrealism-era works (1920s–1950s), painting |
| Trickster | Fluxus, pop, collage |
| Witness | Photography, film stills |
| Maker | Architecture & Design |

### 4. Reflect pipeline (two Claude calls through the proxy)

**Call 1: themes.** Input: page titles, domains and pinned text. Output (JSON): 5–8 themes, mood words, and a color palette.

**Local step: candidates.** For each companion, search the index by theme keywords and filter by archetype bias. This gives about 20 candidate artworks per companion.

**Call 2: reflection.** Input: themes, companion profiles, and candidates by ID. Output (JSON):
```json
{
  "journeyPoem": "3–4 lines",
  "companions": [
    { "companionId": "a", "artworkId": 79802, "lines": "1–3 lines in their voice", "why": "one sentence" }
  ]
}
```
- **Guardrail:** Claude may only choose from the candidate IDs it was given. The client rejects any ID that isn't in the list, so no invented artworks get through.
- Model: a fast tier (Haiku) for themes, and Sonnet for the poetic pass.

### 5. Visual output (`extension/sidepanel/render.js`)
- **Journey constellation:** each visited site becomes a star, positioned by time. Companion orbs trace paths toward the moments that match their archetype. The palette comes from Call 1.
- **Share card:** constellation + journey poem + one companion's lines + artwork title/artist + "via MoMA collection". Exported as PNG.
- If the sprint gives access to MoMA's partner API, artwork images replace the title-only card.

### 6. Proxy (`worker/`)
- One `POST /reflect` route that forwards to the Claude API with the key from Worker secrets (`wrangler secret put`). Never commit the key.
- Basic per-install rate limit and payload size cap.

## Data model (`chrome.storage.local`)

```ts
Companion  { id, name, relationship, archetype, traits: string[], color, remembered?: boolean }
Journey    { id, startedAt, endedAt?, items: { title, domain, url, t, pinnedText? }[] }
Reflection { id, journeyId, themes, journeyPoem, companions: {companionId, artworkId, lines, why}[], createdAt }
```
`remembered` marks a companion who has passed away, so the prompt uses a gentle, memorial tone.

## Permissions (manifest)

`sidePanel`, `storage`, `tabs`, `contextMenus`. No `history` and no `<all_urls>` host permission for the MVP.

## Repo layout

```
kin-garden/
├── extension/
│   ├── manifest.json
│   ├── background.js
│   ├── content.js
│   ├── sidepanel/ (index.html, app.js, render.js, styles.css)
│   └── data/moma-index.json
├── worker/ (src/index.ts, wrangler.toml)
├── scripts/build_index.py
├── prompts/ (themes.md, reflection.md)
├── README.md · ARCHITECTURE.md · ROADMAP.md
```
