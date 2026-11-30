// Kin Garden — web prototype

const ARCHETYPES = ["Wanderer", "Collector", "Questioner", "Caretaker", "Dreamer", "Trickster", "Witness", "Maker"];
const COLORS = ["#e8833a", "#4f9a6b", "#8a6bd1", "#3a8fd1"];
const STORE_KEY = "kin-garden-companions";

const SAMPLE_JOURNEY = [
  "Watered the tomatoes on the fire escape",
  "Looked at a satellite map of a river in Oklahoma",
  "Watched the cat sleep in a sunbeam",
  "Browsed used piano listings",
  "Made corn soup",
  "Walked home under the first winter stars",
  "Read about an old bridge being taken down",
  "Started a letter to someone I haven't spoken to in years",
];

const DEFAULT_GARDEN = [
  { id: "a", name: "Orb A", relationship: "my grown son", archetype: "Questioner", traits: "funny, restless, asks big questions", remembered: false },
  { id: "b", name: "Orb B", relationship: "a dear caregiver", archetype: "Caretaker", traits: "steady, kind, notices everything", remembered: false },
  { id: "c", name: "Orb C", relationship: "our cat", archetype: "Dreamer", traits: "sunbeams, windowsills, quiet company", remembered: true },
];

const $ = (s) => document.querySelector(s);
let garden = load();

// ---------- storage (localStorage can throw in some contexts) ----------
function load() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || DEFAULT_GARDEN; } catch { return DEFAULT_GARDEN; }
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(garden)); } catch {}
}

// ---------- garden editor ----------
function renderGarden() {
  const list = $("#companion-list");
  list.innerHTML = "";
  garden.forEach((c, i) => {
    const el = $("#companion-template").content.firstElementChild.cloneNode(true);
    el.querySelector(".swatch").style.background = COLORS[i];
    const sel = el.querySelector(".archetype");
    sel.innerHTML = ARCHETYPES.map((a) => `<option>${a}</option>`).join("");
    for (const f of ["name", "relationship", "traits"]) {
      const input = el.querySelector(`.${f}`);
      input.value = c[f] || "";
      input.addEventListener("input", () => { c[f] = input.value; save(); });
    }
    sel.value = c.archetype;
    sel.addEventListener("change", () => { c.archetype = sel.value; save(); });
    const rem = el.querySelector(".remembered input");
    rem.checked = !!c.remembered;
    rem.addEventListener("change", () => { c.remembered = rem.checked; save(); });
    el.querySelector(".remove").addEventListener("click", () => { garden.splice(i, 1); save(); renderGarden(); });
    list.appendChild(el);
  });
  $("#add-companion").hidden = garden.length >= 4;
  renderOrbs();
}

function renderOrbs() {
  window.gardenBg?.setColors(COLORS.slice(0, garden.length));
  $("#orbs").innerHTML = garden
    .map((c, i) => `<div class="orb" title="${escapeHTML(c.name)}" style="--c:${COLORS[i]}"></div>`)
    .join("");
}

$("#add-companion").addEventListener("click", () => {
  garden.push({ id: crypto.randomUUID().slice(0, 8), name: "", relationship: "", archetype: "Wanderer", traits: "", remembered: false });
  save(); renderGarden();
});

$("#sample-journey").addEventListener("click", () => {
  $("#journey-input").value = SAMPLE_JOURNEY.join("\n");
  setStatus("Sample journey added. Now press Reflect together.");
});

// ---------- reflect ----------
$("#reflect").addEventListener("click", async () => {
  const journey = $("#journey-input").value.split("\n").map((s) => s.trim()).filter(Boolean);
  if (!garden.length) return setStatus("Add at least one companion first.");
  if (!journey.length) return setStatus("Add a few pages to your journey first.");

  $("#reflect").disabled = true;
  document.body.classList.add("thinking");
  window.gardenBg?.setThinking(true);
  setStatus("Your garden is talking it over… this takes about 20 seconds.");

  try {
    const res = await fetch("/api/reflect", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ companions: garden, journey, shareToNetwork: $("#share-network").checked }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || res.statusText);
    renderReflection(data, journey);
    setStatus("");
    if ($("#share-network").checked) setTimeout(loadNetwork, 1500);
  } catch (e) {
    setStatus(`Something went wrong: ${e.message}`);
  } finally {
    $("#reflect").disabled = false;
    document.body.classList.remove("thinking");
    window.gardenBg?.setThinking(false);
  }
});

let lastReflection = null;

function renderReflection(data, journey) {
  lastReflection = data;
  $("#share-status").textContent = "";
  $("#reflection").hidden = false;
  $("#journey-poem").textContent = data.journeyPoem;
  drawConstellation(journey, data);

  $("#companion-reflections").innerHTML = data.companions
    .map((r) => {
      const i = garden.findIndex((c) => c.id === r.companionId);
      const c = garden[i] || {};
      const a = r.artwork;
      const art = a?.image
        ? `<img class="art" src="/api/image?u=${encodeURIComponent(a.image)}" alt="${escapeAttr(a.title)}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'art',textContent:this.alt}))" />`
        : `<div class="art">${a ? escapeHTML(a.title) : "—"}</div>`;
      const meta = a
        ? `<a href="${escapeAttr(a.url)}" target="_blank" rel="noopener"><em>${escapeHTML(a.title)}</em></a>, ${escapeHTML(a.artist)}${a.date ? `, ${escapeHTML(a.date)}` : ""}`
        : "No artwork chosen this time.";
      return `<article class="reflection-card">
        ${art}
        <div>
          <div class="who"><span class="swatch" style="background:${COLORS[i] || "#999"};width:12px;height:12px;border-radius:50%"></span>${escapeHTML(c.name || "")}</div>
          <p class="lines">${escapeHTML(r.lines)}</p>
          <p class="meta">${meta}</p>
          ${a?.location ? `<p class="meta on-view">On view at MoMA · ${escapeHTML(a.location)}</p>` : ""}
          ${r.why ? `<p class="meta">${escapeHTML(r.why)}</p>` : ""}
          ${c.remembered ? "" : `<button class="ghost send-one" data-id="${escapeAttr(r.companionId)}">Send this to ${escapeHTML(c.name || "them")}</button>`}
        </div>
      </article>`;
    })
    .join("");
  $("#reflection").scrollIntoView({ behavior: "smooth" });
}

// ---------- share with your kin ----------
const SITE = "https://kin-garden.vercel.app";

function companionText(r) {
  const c = garden.find((g) => g.id === r.companionId) || {};
  const a = r.artwork;
  let t = `${c.name || "A companion"}`;
  if (a) t += `, through "${a.title}"${a.artist ? ` by ${a.artist}` : ""}${a.date ? ` (${a.date})` : ""}`;
  t += `:\n${r.lines}`;
  if (a?.location) t += `\nOn view at MoMA · ${a.location}`;
  if (a?.url) t += `\n${a.url}`;
  return t;
}

function shareText(onlyId) {
  const d = lastReflection;
  const parts = d.companions.filter((r) => !onlyId || r.companionId === onlyId).map(companionText);
  return `🌱 A reflection from my Kin Garden today\n\n${d.journeyPoem}\n\n${parts.join("\n\n")}\n\nPlant your own garden: ${SITE}`;
}

function openEmail(text, to = "") {
  const subject = "Something I want to tell you (from my Kin Garden)";
  location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = Object.assign(document.createElement("textarea"), { value: text });
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy"); ta.remove(); return ok;
  }
}

$("#share-email").addEventListener("click", () => lastReflection && openEmail(shareText()));
$("#share-copy").addEventListener("click", async () => {
  if (!lastReflection) return;
  $("#share-status").textContent = (await copyText(shareText())) ? "Copied. Paste it into a text or DM to your kin." : "Couldn't copy. Try Email it instead.";
});
if (navigator.share) {
  $("#share-native").hidden = false;
  $("#share-native").addEventListener("click", () => lastReflection && navigator.share({ title: "Kin Garden", text: shareText() }).catch(() => {}));
}
$("#companion-reflections").addEventListener("click", (e) => {
  const b = e.target.closest(".send-one");
  if (b && lastReflection) openEmail(shareText(b.dataset.id));
});

// ---------- journey constellation ----------
// Each page is a star placed along the timeline; each companion's orb traces
// a path through the journey. Deterministic per journey so it's repeatable.
function drawConstellation(journey, data) {
  const cv = $("#constellation");
  const ctx = cv.getContext("2d");
  const W = cv.width, H = cv.height;
  const palette = data.palette?.length ? data.palette : COLORS;
  const rand = seeded(hash(journey.join("|")));

  ctx.fillStyle = "#121110";
  ctx.fillRect(0, 0, W, H);

  // background dust
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(255,255,255,${rand() * 0.25})`;
    ctx.fillRect(rand() * W, rand() * H, 1.2, 1.2);
  }

  const stars = journey.map((_, i) => ({
    x: 80 + (i / Math.max(1, journey.length - 1)) * (W - 160),
    y: H / 2 + (rand() - 0.5) * H * 0.6,
    r: 3 + rand() * 4,
  }));

  // companion paths
  garden.forEach((c, gi) => {
    const color = COLORS[gi] || palette[gi % palette.length];
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    stars.forEach((s, i) => {
      const x = s.x + (rand() - 0.5) * 40, y = s.y + (rand() - 0.5) * 60;
      i ? ctx.quadraticCurveTo((x + stars[i - 1].x) / 2, y - 40 * (gi - 1), x, y) : ctx.moveTo(x, y);
    });
    ctx.stroke();
    ctx.globalAlpha = 1;
  });

  // stars
  stars.forEach((s, i) => {
    const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
    g.addColorStop(0, palette[i % palette.length]);
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r / 2, 0, Math.PI * 2); ctx.fill();
  });

  // themes as faint words
  ctx.font = "16px Georgia, serif";
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  (data.themes || []).forEach((t, i) => ctx.fillText(t, 40 + rand() * (W - 240), 40 + (i * (H - 60)) / Math.max(1, data.themes.length)));
}

// ---------- utils ----------
function setStatus(msg) { $("#status").textContent = msg; }
function escapeHTML(s = "") { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function escapeAttr(s = "") { return escapeHTML(s); }
function hash(s) { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; }
function seeded(seed) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- the shared network ----------
async function loadNetwork() {
  try {
    const n = await (await fetch("/api/network")).json();
    if (!n.enabled) return;
    window.gardenBg?.setNetwork(n.count);
    const line = n.count === 0 ? "The network is waiting for its first garden. Be the first to share"
      : n.count === 1 ? "1 garden has shared its threads so far"
      : `${n.count.toLocaleString()} gardens have shared their threads so far`;
    $("#network-line").hidden = false;
    $("#network-line").innerHTML = `<span class="dot"></span> ${line}`;
    $("#network").hidden = false;
    $("#network-count").textContent = `${line}.`;
    $("#network-themes").innerHTML = n.themes.length
      ? n.themes.map((t) => `<span class="thread">${escapeHTML(t)}</span>`).join("")
      : `<span class="hint">No threads yet. Be the first to share.</span>`;
    $("#network-art").innerHTML = n.artworks.length
      ? n.artworks.map((a) => `<li><a href="${escapeAttr(a.url || "#")}" target="_blank" rel="noopener"><em>${escapeHTML(a.title)}</em></a>${a.artist ? `, ${escapeHTML(a.artist)}` : ""} <span class="times">chosen ${a.times}×</span></li>`).join("")
      : `<li class="hint">Nothing yet.</li>`;
  } catch {}
}

renderGarden();
loadNetwork();
