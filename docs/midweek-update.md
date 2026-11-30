# Midweek Project Update: Kin Garden

**Team:** Amelia Winger-Bearskin & Samar Yunes
**Prompt:** *Create Connections*
**Live prototype:** [kin-garden.vercel.app](https://kin-garden.vercel.app)
**Repo:** [github.com/Ameliawb/MoMAxAnthropic](https://github.com/Ameliawb/MoMAxAnthropic)
**Case study:** [studioamelia.com/kin-garden](https://studioamelia.com/kin-garden)

---

## Concept

Moving through a day, online or off, is often solitary. **Kin Garden** lets you bring a small "garden" of companions with you: people and creatures from your life, each with an explorer archetype (Questioner, Caretaker, Dreamer…). They travel beside you as glowing orbs.

You list what you did today, online and in real life. When you press **Reflect**, each companion responds to the journey you took together through its own lens. It chooses a real work from MoMA's collection and offers a few lines in its own voice. A companion can be marked *remembered*, for someone who has passed, and then speaks gently.

The project grows from the idea of **creative sistering**. Amelia is a member of the Seneca-Cayuga Nation, and in Cayuga the word for aunt means "little mother," someone who helps raise you alongside your parents. Kin Garden asks how the people who shape us could keep us company in digital spaces, and how what we find there could become something we bring back to them.

**The connections:** you ↔ the people you love, your day ↔ MoMA's collection, the screen ↔ the museum floor (companions can point to works on view now, with gallery numbers), and underneath it all a mycelium network, the living system that connects a garden.

## Progress (Days 1–2)

The core loop works end to end on a live site:

1. **Plant your garden:** create up to four companions with a name, relationship, archetype, traits and a "remembered" option
2. **Add a journey:** what you did today, online and in real life
3. **Reflect:** Claude finds the threads in the journey and searches the **MoMA Collection API** for works each companion would reach for. It chooses one per companion, only from real search results, and writes their response
4. **See it:** a journey poem, a generative constellation of the journey, and each companion's artwork, lines, and where to find the work at MoMA if it's on view

**Design:** a living generative background shows a cross-section of a garden. Mycelium spreads through the soil, plants bloom in each companion's color, and mushrooms come up where the network reaches the surface. It slowly fades and regrows, and speeds up while the companions are "thinking." The companion orbs glow and shift shape between blobs, drops and puddles.

![Kin Garden with its living mycelium background](images/garden-background.png)

![The companion orbs changing shape over time](images/orbs.png)

**Example reflection** from a test journey about tomatoes, a river map, cats in sunbeams and an old letter:
- A *Questioner* companion chose Ben Kinmont's question cards from *Uninvited* (2007) and asked who gets to ask the first question.
- A *Caretaker* chose Lygia Clark's *Poetic Shelter* (1964): "Have you eaten? … Keep a corner like that for yourself."
- A *remembered* cat, a *Dreamer*, chose George Maciunas's *One Year Tungsram Frosted Light Bulb* (1973): "One bulb, left on all year, and nobody asked it to hurry."

**Tech:** plain HTML/CSS/JavaScript, with Vercel serverless functions that keep the API keys private. We use Claude (Haiku to find themes, Sonnet for the poetic voices), the MoMA Collection API, and HTML Canvas for the generative visuals.

## Next (through Dec 4)

- ✅ **Share with your kin** (added Day 1): email the reflection, copy it for a text or DM, or send one companion's part to the person who inspired it
- **Shared mycelium network:** an anonymous, opt-in view of how many gardens have reflected, their themes and the artworks companions chose
- **Tune the voices** for each archetype, and for remembered companions
- **Onsite demo:** a reflection that leads to a work on view at MoMA, then walking to it

## Questions & challenges

1. **Larger images:** the API's `fullImage` links point to `moma-images.museum.moma.org`, which isn't reachable from outside MoMA's network. Only the small thumbnails load. Is there a public route to larger images for the demo?
2. **API search:** `searchtype=title` works, but `keyword` and `all` return errors. Is there a supported way to search by subject or theme?
3. **Live demo:** will the presentation room have reliable Wi-Fi for a live demo that calls the APIs, or should we prepare a recorded fallback?
