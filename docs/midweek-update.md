# Midweek Project Update: Kin Garden

**Team:** Amelia Winger-Bearskin & Samar Younes
**Prompt:** *Create Connections*
**Live:** [kin-garden.vercel.app](https://kin-garden.vercel.app) (v2.0)
**Repo:** [github.com/Ameliawb/MoMAxAnthropic](https://github.com/Ameliawb/MoMAxAnthropic)
**Case study:** [studioamelia.com/kin-garden](https://studioamelia.com/kin-garden)

---

## Concept

Moving through a day, online or off, is often solitary. **Kin Garden** lets you bring a small garden of companions with you: people and creatures from your life, each with an explorer archetype (Questioner, Caretaker, Dreamer…). They travel beside you as glowing orbs.

You list what you did today, online and in real life: a walk, a recipe, an article, a call. When you press **Reflect**, each companion responds to the journey you took together through its own lens. It chooses a real work from MoMA's collection, offers a few lines in its own voice, and, if the work is on view, says where to find it in the museum. Then you can send the reflection to the real people who inspired your companions. A companion can be marked *remembered*, for someone no longer living but still in your constellation of kin, and then speaks gently.

The project grows from the idea of **creative sistering**. Amelia is a member of the Seneca-Cayuga Nation, and in Cayuga the word for aunt means "little mother," someone who helps raise you alongside your parents. Kin Garden asks how the people who shape us could keep us company in digital spaces, and how what we find there could become something we bring back to them.

**The connections:**
- you ↔ the people you love (companions, and reflections you send back to them)
- your day ↔ MoMA's collection
- the screen ↔ the museum floor (works on view, with floor and gallery)
- each garden ↔ every other garden, through a shared mycelium network underground

## Progress (Day 1: v1.0 → v2.0)

Everything below is live and working end to end.

**The core loop (v1.0)**
1. **Plant your garden:** up to four companions with a name, relationship, archetype, traits and a "remembered" option
2. **Add a journey:** what you did today, online and in real life, or a sample journey
3. **Reflect:** Claude finds the threads in the journey and searches the **MoMA Collection API** for works each companion would reach for. It may only choose from real search results, which the code enforces
4. **See it:** a journey poem, a generative constellation of the journey, and each companion's artwork, lines and gallery location

**Added in v1.5**
- **Whole-day journeys:** we dropped the original Chrome-extension plan. The people we love are part of our offline days too, so journeys now cover both
- **Share with your kin:** email the reflection, copy it for a text or DM, or send one companion's part to the person who inspired it (not offered for remembered companions)
- **A shared mycelium network (opt-in):** visitors can add their garden's threads to a shared network: a count, recent themes and the works companions keep choosing. Journeys, names and relationships are never stored. The background mycelium grows denser as more gardens join
- **Playful, living orbs** (from user input by Tristan Winger-Bearskin, who also shared Kin Garden with his online gaming community): drag and throw the orbs and they arc, squash and bounce off the edges and each other, then float home. They grow a little with play, and every third throw they sprout a seedling or mushroom, which they remember
- **Clearer onboarding:** a three-step guide, better hints, and time estimates while reflecting

**Added in v2.0: the garden as a Dutch still life.** The living background is now painted in the manner of the old masters, under an evening sky that draws on Leonardo's misty distances and the Dutch painters' dusk: smoky clouds lit from below, a crescent moon, hazy rock spires, a windmill, and dark rock framing the view like a grotto. In the garden, flame-streaked tulips, roses, peonies and anemones bloom among ferns and grasses, and fly agaric, porcini, chanterelle, ink cap and honey fungus come up where the mycelium reaches the surface. In Dutch still lifes, flowers that never bloomed at the same time share one canvas, the way Kin Garden gathers the people we love. It still runs at 60 frames per second.

![Kin Garden with its living mycelium background](images/garden-background.png)

![The companion orbs changing shape over time](images/orbs.png)

![Orbs that have sprouted seedlings and mushrooms after being thrown](images/orb-sprouts.png)

**Example reflection** from a sample journey (tomatoes on a fire escape, a river map, a cat in a sunbeam, an unfinished letter):
- A *Questioner* chose Ben Kinmont's question cards from *Uninvited* (2007) and asked who gets to ask the first question.
- A *Caretaker* chose Lygia Clark's *Poetic Shelter* (1964): "Have you eaten? … Keep a corner like that for yourself."
- A *remembered* cat, a *Dreamer*, chose George Maciunas's *One Year Tungsram Frosted Light Bulb* (1973): "One bulb, left on all year, and nobody asked it to hurry."

**Tech:** plain HTML/CSS/JavaScript; Vercel serverless functions that keep the API keys private; Claude (Haiku to find themes, Sonnet for the companion voices); the MoMA Collection API; Upstash Redis for the shared network; HTML Canvas for the generative visuals.

## Next (through Dec 4)

- **Samar's world-building:** how the beings look and behave as material, the environment's visual language, and the threshold. Her mood and material board lives in [`world/`](../world/)
- **Tune the voices** for each archetype, and the gentle voice of remembered companions
- **Grow the shared network** before Friday
- **Presentation:** a live demo, with a recorded fallback

## Questions & challenges

1. **Larger images:** the API's `fullImage` links point to `moma-images.museum.moma.org`, which isn't reachable from outside MoMA's network, so only small thumbnails load. Is there a public route to larger images?
2. **API search:** `searchtype=title` works, but `keyword` and `all` return errors. Is there a supported way to search by subject or theme?
3. **Live demo:** will the presentation room have reliable Wi-Fi for a live demo that calls the APIs?
4. **Presentation format:** how long does each team have, and can we present from our own laptop?
