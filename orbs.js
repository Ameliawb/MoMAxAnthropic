// Kin Garden — living companion orbs
// Drag, throw and bounce the orbs. They squash when they hit an edge, bump into each
// other, and float home to the side after resting. Every third throw (and now and
// then on their own) they sprout a tiny seedling or mushroom. Throws are remembered.
//
// API: window.kinOrbs.render(companions, colors)

(() => {
  const SIZE = 24, R = SIZE / 2;
  const STORE = "kin-garden-orb-throws";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const layer = document.getElementById("orbs");
  const state = new Map(); // id -> physics + element
  let throws = {};
  try { throws = JSON.parse(localStorage.getItem(STORE)) || {}; } catch {}
  const saveThrows = () => { try { localStorage.setItem(STORE, JSON.stringify(throws)); } catch {} };

  const homeFor = (i, n) => ({ x: 20 + R, y: window.innerHeight / 2 + (i - (n - 1) / 2) * 40 });
  const sizeFor = (t) => 1 + Math.min(t, 20) * 0.02; // grows a little with play, up to 1.4×

  // ---------- render ----------
  function render(companions, colors) {
    const ids = new Set(companions.map((c) => c.id));
    for (const [id, s] of state) if (!ids.has(id)) { s.el.remove(); state.delete(id); }

    companions.forEach((c, i) => {
      const home = homeFor(i, companions.length);
      let s = state.get(c.id);
      if (!s) {
        const el = document.createElement("div");
        el.className = "orb-wrap";
        el.innerHTML = `<div class="sprouts"></div><div class="orb"></div>`;
        layer.appendChild(el);
        s = { id: c.id, el, x: home.x, y: home.y, vx: 0, vy: 0, mode: "home", rest: 0, squash: 0, axis: "y", held: false, samples: [], sprouts: 0, nextSprout: performance.now() + randomSproutDelay() };
        state.set(c.id, s);
        attachDrag(s);
        // restore remembered sprouts
        const n = Math.min(6, Math.floor((throws[c.id] || 0) / 3));
        for (let k = 0; k < n; k++) addSprout(s, true);
      }
      s.home = home;
      s.index = i;
      s.el.title = c.name ? `${c.name}: drag and throw me` : "Drag and throw me";
      s.el.style.setProperty("--c", colors[i] || "#999");
      s.el.querySelector(".orb").style.animationDelay = `${-i * 1.3}s, ${-i * 3}s, ${-i * 5}s`;
      s.el.classList.toggle("remembered", !!c.remembered);
    });
  }

  // ---------- dragging and throwing ----------
  function attachDrag(s) {
    s.el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      s.el.setPointerCapture(e.pointerId);
      s.held = true; s.mode = "free"; s.free = 0; s.vx = s.vy = 0;
      s.grab = { dx: e.clientX - s.x, dy: e.clientY - s.y };
      s.samples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
      s.el.classList.add("held");
    });
    s.el.addEventListener("pointermove", (e) => {
      if (!s.held) return;
      s.x = e.clientX - s.grab.dx; s.y = e.clientY - s.grab.dy;
      s.samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (s.samples.length > 6) s.samples.shift();
    });
    const release = () => {
      if (!s.held) return;
      s.held = false; s.rest = 0;
      s.el.classList.remove("held");
      const a = s.samples[0], b = s.samples[s.samples.length - 1];
      const dt = Math.max(16, b.t - a.t);
      s.vx = ((b.x - a.x) / dt) * 16; s.vy = ((b.y - a.y) / dt) * 16;
      const speed = Math.hypot(s.vx, s.vy);
      if (speed > 4) {
        throws[s.id] = (throws[s.id] || 0) + 1; saveThrows();
        if (throws[s.id] % 3 === 0) addSprout(s);
      }
    };
    s.el.addEventListener("pointerup", release);
    s.el.addEventListener("pointercancel", release);
  }

  // ---------- sprouts and mushrooms ----------
  function randomSproutDelay() { return 45000 + Math.random() * 60000; }

  function addSprout(s, instant = false) {
    const box = s.el.querySelector(".sprouts");
    if (box.children.length >= 6) box.firstElementChild.remove();
    const angle = -150 + Math.random() * 120; // around the top of the orb
    const isMushroom = Math.random() < 0.45;
    const sp = document.createElement("span");
    sp.className = `sprout ${isMushroom ? "mushroom" : "seedling"}`;
    sp.style.transform = `rotate(${angle + 90}deg) translateY(-${R - 2}px)`;
    const id = Math.random().toString(36).slice(2, 7);
    const cap = ["#b3352a", "#9a6a3c", "#c48a3a", "#6a4f8f"][Math.floor(Math.random() * 4)];
    sp.innerHTML = isMushroom
      ? `<svg viewBox="0 0 12 14" width="12" height="14"><defs><radialGradient id="c${id}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${shade(cap, 0.35)}"/><stop offset=".6" stop-color="${cap}"/><stop offset="1" stop-color="${shade(cap, -0.55)}"/></radialGradient><linearGradient id="s${id}"><stop offset="0" stop-color="#fbf4e4"/><stop offset="1" stop-color="#a79b80"/></linearGradient></defs><path d="M5 7 L7 7 L7.6 14 L4.4 14 Z" fill="url(#s${id})"/><ellipse cx="6" cy="7.2" rx="4.6" ry="1" fill="#e4d6b8"/><path d="M1 7.3 Q6 -1.5 11 7.3 Z" fill="url(#c${id})"/><circle cx="4.5" cy="4.6" r=".7" fill="#f6ead2"/><circle cx="7.3" cy="3.8" r=".55" fill="#f6ead2"/></svg>`
      : `<svg viewBox="0 0 12 14" width="12" height="14"><defs><linearGradient id="l${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a9a62"/><stop offset="1" stop-color="#2f4521"/></linearGradient></defs><path d="M6 14 Q5.6 9 6 6" stroke="#3c5228" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M6 7.5 Q1.2 7.2 0.8 2.6 Q5.2 3 6 7.5 Z" fill="url(#l${id})"/><path d="M6 6.4 Q10.8 5.8 11.2 1.2 Q6.8 1.8 6 6.4 Z" fill="url(#l${id})"/><path d="M6 7.4 Q3.6 5.6 1.6 3.4" stroke="#a7b47a" stroke-width=".35" fill="none" opacity=".7"/></svg>`;
    if (instant) sp.classList.add("grown");
    box.appendChild(sp);
    if (!instant) requestAnimationFrame(() => requestAnimationFrame(() => sp.classList.add("grown")));
  }

  // Tiny pixel-art sprites as crisp SVG rectangles, to match the pixel garden.
  function pixelSVG(rows, colors) {
    const w = rows[0].length, h = rows.length;
    let rects = "";
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (colors[ch]) rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[ch]}"/>`; }));
    return `<svg viewBox="0 0 ${w} ${h}" width="${w * 1.6}" height="${h * 1.6}" shape-rendering="crispEdges">${rects}</svg>`;
  }
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16), t = f > 0 ? 255 : 0, k = Math.abs(f);
    return "#" + [16, 8, 0].map((sh) => { const v = (n >> sh) & 255; return Math.round(v + (t - v) * k).toString(16).padStart(2, "0"); }).join("");
  }

  // ---------- physics ----------
  function step(now) {
    const W = window.innerWidth, H = window.innerHeight;
    const list = [...state.values()];

    for (const s of list) {
      if (!s.held) {
        if (s.mode === "free") {
          s.vy += 0.35;                 // a little gravity while flying
          s.vx *= 0.985; s.vy *= 0.985;
          s.free = (s.free || 0) + 1;
          s.x += s.vx; s.y += s.vy;
          const r = R * sizeFor(throws[s.id] || 0);
          if (s.x < r) { s.x = r; s.vx = -s.vx * 0.7; hit(s, "x"); }
          if (s.x > W - r) { s.x = W - r; s.vx = -s.vx * 0.7; hit(s, "x"); }
          if (s.y < r) { s.y = r; s.vy = -s.vy * 0.7; hit(s, "y"); }
          if (s.y > H - r) { s.y = H - r; s.vy = -s.vy * 0.62; s.vx *= 0.8; hit(s, "y"); }
          s.rest = Math.hypot(s.vx, s.vy) < 1.2 ? s.rest + 1 : 0;
          // rested ~1.5s, or played for ~6s: float home
          if (s.rest > 90 || s.free > 360) { s.mode = "home"; s.free = 0; }
        } else {
          // float home on a soft spring
          s.vx = (s.vx + (s.home.x - s.x) * 0.012) * 0.86;
          s.vy = (s.vy + (s.home.y - s.y) * 0.012) * 0.86;
          s.x += s.vx; s.y += s.vy;
        }
      }
      s.squash *= 0.85;
    }

    // orbs bump into each other
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
      const min = R * sizeFor(throws[a.id] || 0) + R * sizeFor(throws[b.id] || 0);
      if (d < min && (a.mode === "free" || b.mode === "free" || a.held || b.held)) {
        const nx = dx / d, ny = dy / d, push = (min - d) / 2;
        if (!a.held) { a.x -= nx * push; a.y -= ny * push; }
        if (!b.held) { b.x += nx * push; b.y += ny * push; }
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rel < 0) {
          if (!a.held) { a.vx += rel * nx; a.vy += rel * ny; a.mode = "free"; a.rest = 0; }
          if (!b.held) { b.vx -= rel * nx; b.vy -= rel * ny; b.mode = "free"; b.rest = 0; }
        }
      }
    }

    for (const s of list) {
      if (!s.held && now > s.nextSprout) { addSprout(s); s.nextSprout = now + randomSproutDelay(); }
      const k = sizeFor(throws[s.id] || 0) * (s.held ? 1.25 : 1);
      const sx = s.axis === "x" ? 1 - s.squash * 0.3 : 1 + s.squash * 0.3;
      const sy = s.axis === "x" ? 1 + s.squash * 0.3 : 1 - s.squash * 0.3;
      s.el.style.transform = `translate(${s.x - R}px, ${s.y - R}px) scale(${k * sx}, ${k * sy})`;
    }
    requestAnimationFrame(step);
  }

  function hit(s, axis) {
    const speed = Math.hypot(s.vx, s.vy);
    if (speed < 1.5) return;
    s.axis = axis;
    s.squash = Math.min(1, speed / 18);
  }

  window.addEventListener("resize", () => {
    const n = state.size;
    for (const s of state.values()) s.home = homeFor(s.index, n);
  });

  requestAnimationFrame(step);
  window.kinOrbs = { render };
})();
