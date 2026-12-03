# Architecture (v4.6)

Kin Garden is a static web app with a few Vercel serverless functions. The browser holds everything personal; the server only talks to Claude, MoMA and (if you opt in) the shared network.

```mermaid
flowchart LR
  subgraph Browser["Browser"]
    UI["index.html · app.js<br/>garden, journey, reflection, share"]
    BG["garden-bg.js<br/>living mycelium garden"]
    ORBS["orbs.js<br/>throwable, sprouting orbs"]
    LS[("localStorage<br/>companions · orb throws")]
  end
  subgraph Vercel["Vercel functions (/api)"]
    R["reflect.js"]
    N["network.js"]
    I["image.js"]
  end
  C["Claude API<br/>Haiku + Sonnet"]
  M["MoMA Collection API"]
  DB[("Upstash Redis<br/>shared network")]
  KIN["Your kin<br/>email · text · DM"]

  UI <--> LS
  ORBS <--> LS
  UI -- "companions + journey" --> R
  R -- "1. themes + search words" --> C
  R -- "2. title search" --> M
  R -- "3. reflections" --> C
  R -. "opt-in: themes, archetypes, chosen works" .-> DB
  UI --> N --> DB
  UI -- "thumbnails" --> I --> M
  UI -- "share" --> KIN
  N -. "count" .-> BG
```

## Front end

| File | What it does |
|---|---|
| `index.html` | **v4.6, the world** (`next.html` is a preview copy; `v3.html` keeps v3.0 at `/v3`). One self-contained page: full-screen canvas layers (pigment, growth, effects, grain), the kin bodies and vessels, the ritual (call in, tell your day, let go, open, carry back, leave a seed), Web Audio playback of the material sounds, and calls to `/api/reflect` and `/api/seed`. If the API can't be reached, it falls back to sample picks and says so |
| `sounds/` | 23 material one-shots (MP3) and `manifest.json`; remix script in `docs/sound-remix.py` |
| `studio.html`, `styles.css` | **v2.0 Studio** at `/studio`: three-step guide, garden editor, journey, reflection, share, shared network |
| `app.js` | Studio: companions (saved in `localStorage`), the Reflect call, rendering, sharing, loading the network |
| `garden-bg.js` | Studio: the v2.0 painted garden, on three canvas layers. **Backdrop** (painted once per resize): an evening sky from slate-teal to amber, smoky clouds lit from below (painted at low resolution and scaled up for softness), a crescent moon, hazy rock spires, a tree line with a windmill, dark grotto rock at the edges, soil, canvas texture and a vignette. **Garden** (grows each frame): ivory mycelium, flowers whose heads are painted once into offscreen images and reused (broken tulips, roses, peonies, anemones), ferns, grasses, broad leaves, and five mushroom species that fade in. Old growth fades with `destination-out`, with a periodic stronger pass so no ghosts build up. **Air**: dust motes lit by the sunset. Fixed 60 fps timestep; speeds up while reflecting; denser with the network count; respects `prefers-reduced-motion` |
| `orbs.js` | Studio: one orb per companion. Pointer drag and throw with simple physics (gravity in flight, damping, wall and orb-to-orb bounces, squash on impact), then a spring back home. Orbs scale with play; every third throw adds a seedling or mushroom. Throw counts persist in `localStorage` |

**Sharing** uses no server: `mailto:` links for email (whole reflection, or one companion's part), the clipboard for texts and DMs, and the Web Share API where the device offers it. Remembered companions don't get a "send to" button.

## API routes

### `POST /api/reflect`
Body: `{ companions, journey, shareToNetwork }`

1. **Themes (Haiku):** reads the day's moments and returns themes, a palette, and three title search words per companion, shaped by its archetype.
2. **Candidates (MoMA API):** `GET /api/objects?searchtype=title&search=…` for each word. Results are normalized and sorted so works with images and works on view come first. If a search comes back empty, random works on view fill in.
3. **Reflection (Sonnet):** writes the journey poem and each companion's lines, choosing **only** from that companion's candidate IDs. The server rejects any ID that wasn't offered, so no artwork is invented.
4. **Network (opt-in):** if `shareToNetwork` is true (Studio), records themes, archetypes and the chosen works. The response also carries a signed `seed` holding only themes, archetypes and chosen works, so the world can share later, if the visitor chooses to leave a seed.

Replies are matched to companions by id, then name, then position, and an unlisted artwork id falls back to that companion's first real candidate, so a vessel is never empty.

### `GET /api/garden?n=200`
The community garden: every seed visitors have left, newest first, plus the total count. Each seed record holds only a timestamp, themes, kinds of kin and the works chosen. Shown at [`/garden`](garden.html); the bead band on /next and /garden stitches seven beads for every seed.

### `POST /api/seed`
Body: `{ seed }`. "Leave a seed for whoever comes next": adds the seed's themes, archetypes and works to the shared network. Only seeds signed by `/api/reflect` are accepted, so nobody can write arbitrary text into the network, and each seed is accepted only once, so the count stays honest.

### `GET /api/network`
Returns `{ enabled, count, themes, artworks }`: how many gardens have shared, the 12 most recent unique themes, and the 5 most-chosen works. Cached at the edge for 20 seconds.

### `GET /api/image?u=…`
Fetches MoMA images server-side with the token. The API's `fullImage` host isn't publicly reachable, so the route falls back to the `Size1` thumbnail on `api.moma.org`. Only MoMA hosts are allowed.

### `GET /api/moma-test`
Dev helper that shows raw MoMA responses (`?search=…&searchtype=…`).

## Data

**In the browser (`localStorage`)**
```ts
Companion { id, name, relationship, archetype, traits, remembered }
OrbThrows { [companionId]: number }
```

**In Redis (opt-in only)**
| Key | Type | Holds |
|---|---|---|
| `kg:count` | string | number of gardens that shared |
| `kg:themes` | list | last 40 themes |
| `kg:archetypes` | hash | archetype → count |
| `kg:art` | sorted set | artwork ID → times chosen |
| `kg:artinfo` | hash | artwork ID → title, artist, URL |

Never stored anywhere on the server: journeys, companion names, relationships or traits.

## MoMA API notes

- Docs list endpoints but not response fields. `searchtype=title` works; `keyword` and `all` return errors.
- Useful fields: `objectID`, `title`, `displayName`, `dated`, `medium`, `classification`, `onView`, `currentLocation` (for example "11w53, On View, 5th Floor, 517"), `thumbnail`, `fullImage`.
- Attribution: "Artwork data and images courtesy of The Museum of Modern Art, New York."

## Environment variables

| Name | Set where |
|---|---|
| `ANTHROPIC_API_KEY` | Vercel → Settings → Environment Variables |
| `MOMA_API_TOKEN` | Vercel → Settings → Environment Variables |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Added automatically when a Redis database is connected under Vercel → Storage |
| `MOMA_SEARCHTYPE`, `CLAUDE_FAST_MODEL`, `CLAUDE_POET_MODEL` | Optional overrides |

## Earlier plan: a Chrome extension (shelved)

The first design recorded browsing in a Chrome side panel. We moved to the web app on Day 1: the people we love are part of our offline days too, and a link anyone can open is easier to share and demo.
