# Design kit · Desert dusk and the salvage language

*From Samar, Thursday 3 December. Everything here is a proposal for the one build, not a new branch or a new sketch. Take what helps.*

We are going with **Desert dusk**. This folder holds what you asked for (the new lens) and the pieces needed to bring the first screen and the community garden page into the same language as the kin and the pitch deck.

| | |
|---|---|
| `tokens.css`, `tokens.json` | Desert dusk as values: the field, the night opening, the ink, the four kin colours, the signal orange |
| `lens/` | The dark optical lens: `lens.svg`, `lens.png`, and `lens-canvas.js` for the canvas build |
| `parts/kin-parts.js` | Ink stems, roots, flower heads, ink splashes, the lens and a garden sprout, as SVG strings. No dependencies |
| `seed/seed-woven.png` | A seed cut from the Future Ancestors mustard weave, tinted olive |
| `mock/` | Three pages built only from the files above |
| `01-first-screen.jpg`, `02-community-garden.jpg`, `03-lens.jpg` | Stills of those pages |

The colour values are my starting points, chosen by eye against the Desert dusk stills in [`../references/palette`](../references/palette). They need tuning in the build.

## 1. The lens

![The lens at three sizes](03-lens.jpg)

**What I was reacting to.** The thick brass rim, the ten rivets and the handle with its red ball read as a cartoon magnifying glass. Everything inside the glass (the glow, the collection drifting past) is good and stays.

**The change.** Only the rim. A dark indigo barrel, one thin brass line inside it, a faint violet ring, one highlight on the glass, and an outer dotted ring that turns slowly. No rivets, no handle.

**In the build.** `lens/lens-canvas.js` has one function, `drawLensBarrel(c,x,y,R,T)`. It replaces the block at the end of `drawLens` that strokes the brass ring, draws the rivets and the handle. The orange iris in `lens.svg` is only for stills where nothing shows through the glass.

**Weak.** Without the handle the lens no longer says "pick me up". The hint line under it has to carry that, or the dotted ring could quicken when a kin is dragged near.

## 2. The first screen

![First screen, proposal](01-first-screen.jpg)

**Working, and kept.** The words, the night ground, and your cluster of parts exactly as it is: the pale disc, the brackets, rings and triangles. No seed added, nothing along the bottom. The opportunity is in the page around it.

**Change: the type and the page.**
1. **The headline carries the screen.** "Bring someone with you" at roughly twice its size, on two lines, set tight.
2. **The name line speaks in the dot font.** Doto for the placeholder and for what is typed, on a dotted rule in the same rhythm, with an orange caret. The kin's voice starts here.
3. **One clear action.** "Call them in" stays in Libre Franklin with the orange underline. "Or try an example" becomes a small Doto label beside it.
4. **A quieter header.** A larger wordmark, the credit line smaller and lighter, and "Community garden" and "Sound" as two small Doto labels in place of three pills. "Begin again" waits until there is something to begin again.
5. **One line of promise** under the headline: "They will wander MoMA's collection and come back with one work."
6. **The parts, a little bolder.** Same shapes, heavier strokes and slightly larger, so they hold against the bigger type.
7. **One faint kin far behind**, at the right edge, for depth.

Still only two fonts: Doto and Libre Franklin.

**Must before Friday.** 1, 2 and 6.

**Weak.** The cluster in the still is my redrawing of yours, so its exact scatter differs. The headline at this size pushes the cluster lower; on a short laptop screen it may need to shrink.

## 3. The community garden page

![Community garden, proposal](02-community-garden.jpg)

**What I was reacting to.** The page still wears the earlier design: smooth green leaves and bubble flowers, navy blobs for the text, and the bead band. Next to the kin it reads as a different work. And the thing I loved in your very first night garden, the ground with roots lighting up under it, is not here.

**The change: one bed, planted.**
- **A ground line.** Desert dusk sky above, ink soil below, with a splashed ink edge where they meet.
- **Seeds planted in it.** Each visit is a woven seed half buried in the ink.
- **Stems in the salvage language**, from `KP.stem` and `KP.head`: ink, kinked, with coils, discs, leaves, pixel clusters and tangles, and a head carrying the kin's colours.
- **Mycelium under the ground.** Pale roots under every seed, with threads that reach both sides of its column so neighbours join into one network. Small points travel the threads and pulse in the kin's colours. This is your first video, in the garden's present hand.
- **The words live in the soil**, under each seed, light on dark. No tags, no blobs.
- **Depth.** A fainter, smaller plant stands behind each one.
- **The band is gone**, and the line about it.
- **The count** sits in a sentence with a smaller orange numeral in Doto.

`mock/garden.html` is a working page: it asks `/api/garden` and falls back to six sample seeds. Titles and themes in brackets are placeholders.

**Weak.** Every plant sits on one line, so a hundred seeds become many rows of the same bed; it may want to scroll sideways as one long garden. Not tested against live data or on a phone.

**A question.** If a seed was followed by a later visitor's kin, could that one thread be drawn brighter between the two? That would show the inheritance here.

## 4. Everywhere else, small things

- **Kin colours** remapped to the four in `tokens`, at lower opacity, on the dusk field.
- **Stems and vines** anywhere on the site: ink, kinked, thick at the base, no curls. `KP.stem(points, options)`.
- **Seeds** use `seed/seed-woven.png` where a flat green oval is drawn now.
- **The ink**: near-black indigo `#0B1020` for type, stems and the ground.
- **Orange `#FF5A1F`** only for the one travelling point of light and for hand-set lines.

The mocks render in a browser from this folder. Stills were made without Libre Franklin installed, so the body type in them is a stand-in.
