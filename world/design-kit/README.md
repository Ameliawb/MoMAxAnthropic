# Design kit · Desert dusk and the salvage language

*From Samar, Thursday 3 December. Everything here is a proposal for the one build, not a new branch or a new sketch. Take what helps.*

We are going with **Desert dusk**. This folder holds what you asked for (the new lens) and the pieces needed to bring the first screen and the community garden page into the same language as the kin and the pitch deck.

| | |
|---|---|
| `tokens.css`, `tokens.json` | Desert dusk as values: the field, the night opening, the ink, the four kin colours, the signal orange |
| `lens/` | The dark optical lens: `lens.svg`, `lens.png`, and `lens-canvas.js` for the canvas build |
| `parts/kin-parts.js` | Ink stems, roots, flower heads, the lens and a garden sprout, as SVG strings. No dependencies |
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

**Working.** "Bring someone with you" and "Call them in" are the right words. The night opening has the depth of your first iteration. The cluster of small parts already feels like something waiting for a name.

**Change, in order of value.**
1. **Typing is the invocation.** Each letter adds or stirs a part, so the kin starts forming before the button. In the still, three letters have become three parts on short ink stems.
2. **One place to look.** The cluster moves to the centre and grows; the name line sits directly under it.
3. **A far plane.** A few kin from earlier visits, very large and very faint, behind everything. Depth, and a first sign that others have been here.
4. **Roots along the bottom.** One seed per earlier visit with a pulsing point, and a small count. Reciprocity is visible before anything is typed.
5. **A quieter header.** A larger wordmark, "Community garden" as a text link, sound as a small control. "Begin again" appears only once there is something to begin again.
6. **One line of promise** under the headline: "They will wander MoMA's collection and return with one work."
7. **Sound starts with "Call them in"**, with a mute control afterwards, so nobody meets the garden silent.
8. **"or try an example"** smaller and lighter than the main action.

**Must before Friday.** 1 and 7. The rest is polish.

**Weak.** The still is a drawing, not the engine: the cluster is my approximation of yours. The night gradient is new and untested against the moment the page lights.

## 3. The community garden page

![Community garden, proposal](02-community-garden.jpg)

**What I was reacting to.** The page still wears the earlier design: smooth green leaves and bubble flowers, navy blobs for the text, and the bead band from before we set it aside. Next to the kin it reads as a different work.

**The change.**
- **Plants** drawn with `KP.sprout(seed, colours, parts)`: an ink stem that kinks, with leaves, coils, dotted discs and tangles, a flower head carrying the kin's colours, a woven seed and hair roots. It takes the same three inputs your `sprout()` takes, so it can stand in for it.
- **Text** on a paper tag with an ink edge, in place of the navy blob.
- **The band is gone**, and the line about it. In its place: "every seed feeds the next visitor's kin".
- **The count** sits in a sentence ("7 seeds, each one a visit") with the numeral in Doto and orange, smaller than before.
- **The field** is the Desert dusk gradient, with two faint kin far behind.
- **Type** stays with your two fonts, Doto and Libre Franklin.

`mock/garden.html` is a working page: it asks `/api/garden` and falls back to four sample seeds. The sample titles in brackets are placeholders.

**Weak.** With many seeds the tags will crowd; they may need to collapse to the themes until tapped. I have not tested it against live data or on a phone.

**A question.** If a seed was followed by a later visitor's kin, could the two plants share a root? That would draw the inheritance on this page.

## 4. Everywhere else, small things

- **Kin colours** remapped to the four in `tokens`, at lower opacity, on the dusk field.
- **Stems and vines** anywhere on the site: ink, kinked, thick at the base, no curls. `KP.stem(points, options)`.
- **Seeds** use `seed/seed-woven.png` where a flat green oval is drawn now.
- **The ink**: near-black indigo `#0B1020` for type, stems and the ground.
- **Orange `#FF5A1F`** only for the one travelling point of light and for hand-set lines.

The mocks render in a browser from this folder. Stills were made without Libre Franklin installed, so the body type in them is a stand-in.
