# World-building

*Led by Samar Younes ([@samaritual](https://github.com/samaritual))*

How the **beings** look and behave as material, the **visual language** of the environment, and the **threshold**.

Everything here is a proposal to work through together, not a fixed spec.

## The direction in one paragraph

Kin Garden as one living organism that grows through MoMA's collection, fed by the kin each visitor invokes. It enters the archive the way Beirut's trees grow through broken infrastructure: uninvited, curious, out of step with the museum's order, tending what it touches. Every visit adds to one shared body. The visitor never "uses a tool"; they host a guest.

**Feeling:** lush and magical, many things happening at once. Seeds cracking, roots pushing, shoots unfurling, buds swelling into blossom, pollen and seed scattering, pigment blooming and bleeding. Immersive and full-bleed: an installation, not an interface.

**Relation to the current build:** the world wraps around the existing engine (plant kin → journey → Reflect together → three artworks with their lines → shared network). Same steps, new body.

## Start here: the interactive sketch

**[`sketch/index.html`](sketch/index.html)** is the current direction (sketch 06). **Open it live: [raw.githack.com/…/world/sketch/index.html](https://raw.githack.com/Ameliawb/momaxanthropic/main/world/sketch/index.html)** (renders the file straight from this repo; best full screen on a laptop). It is one self-contained file with no build step, so downloading it and opening it in a browser works too. The physical sheet is live the same way: [physical/index.html](https://raw.githack.com/Ameliawb/momaxanthropic/main/world/physical/index.html). Stills are in [`sketch/stills/`](sketch/stills/).

![The garden at the fruit stage](sketch/stills/02-fruit-stage.jpg)

It runs on stand-in data: the sample kin, the sample day, and the three works and lines the current build returned for its sample journey. Nothing calls the API. Where a collection image would go there is a stand-in plate.

| In the sketch | In the build (`app.js`) |
|---|---|
| "before you go in: who comes with you?" One sentence: *i call in ___, who asks, here with me.* Each name falls as a seed and germinates a body. | Planting companions: name, archetype, remembered or not |
| "what did the day leave on you?" Lines drift in the field. Kin can be picked up and thrown, and seed where they land. | The journey entries, and Tristan's throwing |
| "let them talk it over". Pollen travels to each kin and the garden overgrows for about nine seconds. | The wait on `POST /api/reflect` |
| Each kin grows a **vessel** on a cord. Open it for the work, the lines, and what the kin may do with the image. | The companion cards: artwork, lines, why |
| The poem sits in the field on strips of paper. | `journeyPoem` |
| "leave a seed for whoever comes next". Seeds arc to the bottom edge and become a band of beadwork that every visit adds to. Other gardens' themes drift above it. | The shared network |

**What a kin may do with a work** (to check against the image terms):
- *Commons* (public domain): the kin may touch it. The caretaker embroiders and beads over it.
- *Vault* (in copyright): the image arrives whole behind glass. Growth crowds the frame and stays outside.
- *Absent* (no image on record): the absence is held. A patch of light moves across an empty frame.

## The beings and their fruit

Heads in the garden are assembled one salvaged part at a time: lens rigs, rotors with a broken blade, aerials with mismatched tips, sponges, washer stacks, brushes, grilles. Seeds land as washers, screws, staples, shards and beads.

Each kin's fruit is a different vessel. All four are faceless, with one riveted port and a small light curled behind the glass, beating. The glass swings aside when the vessel is opened.

![Four vessels](sketch/stills/03-four-vessels.jpg)

- **Hair in a gimbal:** a ball of hair that breathes, inside two rings that turn around it.
- **Button hull:** a capsule armoured in buttons and sequins that roll as it turns. Glass nose, aerials, a guarded screw.
- **Tall pelt:** long hair in bands down to the hem, hoses below, aerials for a crown.
- **Float totem:** found floats strung on a spine under a glass helmet with no face in it. A wind gauge turns on top; the collar has a speaker grille.

Each kin holds its own colour in the ground around it, so the three territories stay readable when the garden is full.

References, in words only: Samar's Future Ancestors adornments for the materials; Soundsuits (Nick Cave) as a material cue for hair, buttons and found parts hiding the body; the engraved plates of Jules Verne's novels for the brass and the hatched shading; technological disobedience (Ernesto Oroza) for the habit of rebuilding from parts.

## Three strands: where each one lives, and what is thin

- **Ecological:** the strongest. Germination, roots, stems, seed scatter, pigment bleeding into paper, a garden that overgrows the archive and then becomes shared ground.
- **Technological:** present as salvage. Nothing is sleek: lenses, rotors, rivets, gauges, the API's own data (title, date, rights, the missing image) treated as material with limits.
- **Ancestral:** carried by the mechanics more than by the image, and the thinnest of the three right now.
  - Present: calling kin in by name; remembered kin, who arrive translucent; the first seed is one "someone who came before you left"; you leave a seed for whoever comes next; the shared ground is beadwork that accumulates across visits.
  - Thin: the beadwork is still a generic grid, and the pelts borrow from someone else's lineage. Samar's own pattern language (her adornments, the patterns sewn in her family) should replace the generic grid. Amelia's own lineage work belongs here too, and that is hers to bring.

## Sound (proposals, for Amelia)

Sound comes from material. No synth score.

1. **Assembly is the score.** Every part that lands has a small recorded sound: washer, glass, spring, raffia. The garden builds a rhythm as it builds heads. Each kin has a material voice.
2. **Sonar.** The vessels ping; the other kin answer. Kinship heard as call and reply.
3. **Commons, vault, absent.** A public-domain work sounds open; a work in copyright is heard through glass; a work with no image is a held breath.
4. **The name, spoken.** The visitor says who they call in, and that voice stays as a hum under the kin's body.
5. **Shared ground.** Each seed left adds one beat, so the room's rhythm is made by everyone who came before.

## Physical (proposals)

![Things you can hold](physical/physical-sketch-01.jpg)

1. **Worn:** a lens rig over one eye, aerials, a tassel, and a collar carrying three kin in miniature.
2. **The lens, in the hand:** hold it up to the real work. One per kin: a prism, amber glass, frosted glass, and for remembered kin a ring with no glass. Nothing on a screen is altered.
3. **The fruit as a slip in a capsule:** the work, where it hangs and the kin's line, printed and rolled into a vial. The map for the walk through the galleries.
4. **The seed:** a tray of parts at the door. Build a seed for whoever you bring; tap it to plant them.

For Friday, one real lens piece in hand would be enough.

## Open questions for Amelia

- Does the sentence at the threshold work as the planting step, or do you want to keep the current form and restyle it?
- The ritual: your walk through the galleries and this threshold could be one arc. Calling in at the door, the slip as the map, the seed left on the way out.
- Which of the sound ideas is closest to what you can build by Friday?
- Can the reflect response say whether a work is public domain, in copyright, or has no image, so each fruit knows what its kin may do?

## Mood & material board

Samar's own images go in [`board/`](board/). Third-party references are listed as links with credit rather than uploaded, since this repo is public.

| File / reference | Notes |
|---|---|
| [`01-future-ancestors-adornment.jpg`](board/01-future-ancestors-adornment.jpg) (Samar) | Strongest anchor. Adornment becoming anatomy: wire, glass lens, fringe, beads, fruit and seed forms. The beings are built from these materials. |
| Flowers growing out of letters (poster ref) | Interference: growth erupts from the existing structure. The organism sprouts from MoMA's own page: titles, labels, the grid. |
| Asimov chronology visualization (*Le sue opere*) | Data that becomes a body: banded, symmetrical, garment-like silhouette on a spine. The shared body grows one band per visit. |
| Chromatography strips | Pigment bleeding and separating over time. Each kin's colour bleeds into what it touches, and fades as it withers. |
| Ink-spray tendrils with acid green blooms | Black organic growth, sprayed grain, tiny labels on dotted leader lines. |
| Dither-style organisms | Pixel grain instead of smooth glow. Dotted, halftoned bodies. |
| Pigment blots with fine threads (animated) | Motion: pop, diffuse, connect. |
| Organic clusters in pixel bounding boxes (animated) | Motion: blink and scramble. The machine-vision box turned into a growth habit. |
| Grid of crosses, dots and squares (animated) | Motion: germinate. Reads like cross-stitch or beadwork: stitch and bead, both as pixels. |
| dreampixels.cloud | Entering a world: full screen and sound asked before entry. |

## Questions to explore: first answers

**Beings: what are they made of?**
Adornment materials rather than light: wire, glass, fringe, beads, seed pods, thread. One material family per archetype. Rendered with grain (dither, spray), no glow.
- Idle: breathe slowly.
- Listening: swell with sound and voice.
- Thinking: contract and digest, threads trembling. The ~20 second wait becomes part of the body's rhythm.
- Choosing an artwork: tendrils reach out, pop, diffuse, connect.
- Play: keep Tristan's throwing. Thrown beings could shed seeds that root where they land.

**Remembered beings**
Translucent rather than simply fainter. They speak in fragments, carry a low hum, and are drawn to works with no image or unknown makers. Those absences stay absences: held, not filled with guesses.

**Environment**
Keep: growth, the network getting denser as more gardens join (that's the shared body).
Change: from a garden cross-section under a painted sky toward an organism growing through the archive itself. Growth comes out of the page's own text and grid. Textured and grainy (dither, spray, pigment bleed), never glossy or glowing.
Possible boundary to make visible: public-domain works (1930 and earlier) can be grown into, torn, mended, woven; works still under copyright stay behind glass, and the organism presses against them without getting in. To check with MoMA.

**The threshold**
An intentional ritual that kicks everything off. A held breath of darkness; the visitor speaks (or writes) each kin's name, and each name drops in as a seed that cracks open and germinates a different body. The page asks for full screen and sound first, and the organism waits as a dormant spore until kin arrive.

## Motion vocabulary

germinate · unfurl · blossom · seed · pop · diffuse · connect · scramble (only when the kin interfere)

Organic and breathing. Nothing loops mechanically. A few parts do turn, each at its own pace and some hesitating: loose rotors, the gimbal rings, the wind gauge.

---

Sketches made with Claude from Samar's direction. Everything here is a proposal.
