# Design kit · Desert dusk and the salvage language

*From Samar, Thursday 3 December. Everything here is a proposal for the one build, not a new branch or a new sketch. Take what helps.*

We are going with **Desert dusk**. This folder holds what you asked for (the new lens) and the pieces needed to bring the first screen and the community garden page into the same language as the kin and the pitch deck.

| | |
|---|---|
| `tokens.css`, `tokens.json` | Desert dusk as values: the field, the night opening, the ink, the four kin colours, the signal orange |
| `lens/` | The dark optical lens: `lens.svg`, `lens.png`, and `lens-canvas.js` for the canvas build |
| `parts/kin-parts.js` | Ink stems, roots, flower heads, ink splashes, the lens and a garden sprout, as SVG strings. No dependencies |
| `seed/seed-woven.png` | A seed cut from the Future Ancestors mustard weave, tinted olive |
| `mock/` | Pages built only from the files above; `garden-studies.html` is animated |
| `01` to `06` `.jpg` | Stills: first screen, garden at 7 seeds, lens, and the garden at 50 seeds three ways |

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

**Open it moving:** [`mock/garden-studies.html`](mock/garden-studies.html) (download and open in a browser, or [raw.githack](https://raw.githack.com/Ameliawb/MoMAxAnthropic/main/world/design-kit/mock/garden-studies.html)). Four views behind tabs. Sample seeds only; nothing calls the API.

![Seven seeds](02-garden-7-seeds.jpg)

**What I was reacting to.** The page still wears the earlier design: smooth green leaves and bubble flowers, navy blobs for the text, and the bead band. Next to the kin it reads as a different work. And the thing I loved in your first night garden, the ground with roots lighting up under it, is not here.

**The change: one bed, planted.**
- **Seeds planted in the ground.** Each visit is a woven seed half buried, in a small pool of wet ink.
- **Stems in the salvage language** (`KP.stem`, `KP.head`). Heights vary a lot; stems lean, kink and often carry a side shoot with a smaller head; heads tilt. They grow in one by one and sway.
- **The ground has depth.** Sand descends softly into earth (umber, plum, deep indigo), in uneven strata with wet edges and a fine grain. No hard band.
- **Mycelium.** Fine branching threads under every seed, joining neighbours, with points that pulse in the kin's colours and a soft glow. Your first video, in the garden's present hand.
- **Small mechanical mushrooms** between the plants: a spring or bolt for a stem, a riveted dome for a cap, a tiny antenna. My guess at the ones you're adding; swap in yours.
- **A faint back layer** of plants for depth.
- **The words live in the soil**, light on dark, under each seed. Tap a plant to show them when there are many.
- **The band is gone.** The count sits in a sentence with a smaller orange numeral.

### When there are 50 seeds or more

| | |
|---|---|
| ![Long bed](04-garden-50-long-bed.jpg) | **One long bed** (our choice). The same bed, walked sideways. A "swipe" tag with a moving arrow sits at the right edge until you move; an orange bar and "seeds 1 to 10 of 50" below say where you are. Smallest change from the page as it is. |
| ![From above](06-garden-50-from-above.jpg) | **From above.** The ground becomes the picture, in three depths that drift slightly: deep threads soft and dim, near blooms sharp and casting a shadow. Orange threads are seeds a later kin followed. Most interesting; could be what you see when you scroll below the bed. |
| ![Field](05-garden-50-field.jpg) | **A field.** Rows recede to a horizon. Fits one screen; back rows are hard to read. Kept for comparison. |

**Weak.** The wet-edge and grain effects are SVG filters and are the heaviest part: test the 50-seed bed on a phone. Not tested against live data. The ink edges at the ground line still have a few stiff spikes.

**A question.** If a seed was followed by a later visitor's kin, could that one thread glow orange between the two plants, as in the view from above? That would draw the inheritance on this page.

`mock/garden.html` is the earlier static version, wired to `/api/garden`; the studies page is the direction.

## 3b. Clearer actions: a playable mock

**Play it:** [`mock/flow.html`](mock/flow.html) ([raw.githack](https://raw.githack.com/Ameliawb/MoMAxAnthropic/main/world/design-kit/mock/flow.html)). One file, no API, to test against the real build.

![The lens asks for the kin; the card](07-flow-stray-and-card.jpg)

**What I was reacting to.** A first-time player couldn't tell what to move. The instructions sit in the strip at the top while the eye and hand are in the garden; the lens arrives in the densest moment with a small "drag me".

**What the mock tries.**
- **The instruction sits on the thing.** The lens carries its own label: "BRING TETA HERE".
- **Only the kin glow.** The garden dims; each kin has a pulsing ring.
- **A ghost shows the gesture once**: a dot travels from kin to lens until the first touch.
- **Three ways to send, all forgiving.** Drag a kin to the lens (it grows as soon as you pick one up; a release anywhere near counts). Or tap a kin, then the lens. Or tap the lens alone to send everyone.
- **The movement is named**, in one fixed place: INVOKE · OFFER · STRAY · ENCOUNTER · RECIRCULATE, the current one lit.
- **Each returning kin carries its own label**: "TAP · WHAT TETA FOUND".
- **The card fills the stage.** The work first and large; then "TETA ASKS" with her colour, the question, one line of why, the credit, and two exits: see the next, or leave a seed. No scrolling.
- **The seed can be left after one card**, from the card or from the garden.
- **Recirculate is drawn**: the seed drifts over and lands among strangers' seeds, and one thread lights.

**Weak.** The mock skips Offer, since "your day" is changing and I don't know what replaces it. Kin, lens and the return are simple drawings, not yours. Tested by clicking through on a laptop only. The card is still the least resolved part.

## 4. Everywhere else, small things

- **Kin colours** remapped to the four in `tokens`, at lower opacity, on the dusk field.
- **Stems and vines** anywhere on the site: ink, kinked, thick at the base, no curls. `KP.stem(points, options)`.
- **Seeds** use `seed/seed-woven.png` where a flat green oval is drawn now.
- **The ink**: near-black indigo `#0B1020` for type, stems and the ground.
- **Orange `#FF5A1F`** only for the one travelling point of light and for hand-set lines.

The mocks render in a browser from this folder. Stills were made without Libre Franklin installed, so the body type in them is a stand-in.
