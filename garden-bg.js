// Kin Garden — living background, the v2.0 painted garden, under a sky after Leonardo's misty landscapes
// A cross-section of a garden at dusk: a warm umber ground with a pool of light from
// the upper left. Mycelium threads through the soil; flowers, ferns, grasses and
// broad-leaved plants grow toward the light; mushrooms fruit where the network
// reaches the surface. Old growth slowly fades back into the dark.
//
// Performance: the painted backdrop is drawn once per resize; each flower head is
// painted once into a small offscreen image and reused; each frame only adds the
// newest strokes. Fixed 60 steps/second. Respects prefers-reduced-motion.
//
// API: window.gardenBg.setColors([...hex])  flower colors (companion colors)
//      window.gardenBg.setThinking(bool)    faster growth while reflecting
//      window.gardenBg.setNetwork(n)        denser mycelium as the shared network grows

(() => {
  const mk = (id) => { const c = document.createElement("canvas"); c.id = id; c.setAttribute("aria-hidden", "true"); return c; };
  const back = mk("garden-paint"), canvas = mk("garden-bg"), air = mk("garden-air");
  document.body.prepend(air); document.body.prepend(canvas); document.body.prepend(back);
  const bctx = back.getContext("2d"), ctx = canvas.getContext("2d"), actx = air.getContext("2d");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;
  const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  let W, H, DPR, groundY;
  let hyphae = [], plants = [], mushrooms = [], motes = [];
  // Old-master pigments: vermilion, lead white, rose madder, orange, a deep violet.
  const PIGMENTS = ["#b3352a", "#ece0c6", "#c4536a", "#d9892e", "#6a4f8f"];
  let flowerColors = [...PIGMENTS];
  let speed = 1, frame = 0, network = 0;

  // ---------- color helpers ----------
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  function mix(hex, f) { // f > 0 toward white, f < 0 toward black
    const [r, g, b] = rgb(hex), t = f > 0 ? 255 : 0, k = Math.abs(f);
    return "#" + [r, g, b].map((v) => Math.round(v + (t - v) * k).toString(16).padStart(2, "0")).join("");
  }
  function blend(a, b, k) { const A = rgb(a), B = rgb(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); }
  const rgba = (hex, a) => { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; };
  const isGreenish = (hex) => { const [r, g, b] = rgb(hex); return g > r * 1.15 && g > b * 1.1; };
  const pigment = (hex) => blend(hex, "#5a4630", 0.18); // knock companion colors back toward oil paint

  // ---------- the painted backdrop (once per resize) ----------
  // An evening sky in the old-master tradition, painted once per resize:
  // a smoky gradient from slate-teal to amber, towering clouds lit from below by the
  // setting sun, a hazy blue distance with rock spires, a band of trees and a windmill,
  // dark rock framing the edges, a pale crescent moon and the first stars.
  let sun = { x: 0, y: 0 };
  function paintBackdrop() {
    let c = bctx;
    // Paint into a low-resolution layer and scale it up: a cheap, natural softening.
    const soft = (scale, draw) => {
      const L = document.createElement("canvas");
      L.width = Math.ceil(W * scale); L.height = Math.ceil(H * scale);
      const lc = L.getContext("2d"); lc.scale(scale, scale);
      const prev = c; c = lc; draw(); c = prev;
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
      c.drawImage(L, 0, 0, W, H);
    };
    const horizon = Math.round(groundY - H * 0.1);
    sun = { x: W * 0.74, y: horizon - H * 0.02 };
    let seed = 20261204; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    // sky: deep slate-teal overhead to amber and gold at the horizon
    const sky = c.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, "#14202a"); sky.addColorStop(0.35, "#25343a"); sky.addColorStop(0.62, "#4d5149");
    sky.addColorStop(0.82, "#8a6a42"); sky.addColorStop(1, "#c4904f");
    c.fillStyle = sky; c.fillRect(0, 0, W, horizon + 2);
    // the sun's glow just below the clouds
    const glow = c.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, W * 0.5);
    glow.addColorStop(0, "rgba(255,214,140,0.55)"); glow.addColorStop(0.25, "rgba(230,160,80,0.22)"); glow.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = glow; c.fillRect(0, 0, W, horizon + 2);

    // first stars and a pale crescent moon in the cool upper sky
    for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(240,236,220,${0.15 + r() * 0.45})`; c.fillRect(r() * W, r() * H * 0.28, 1, 1); }
    const mx = W * 0.2, my = H * 0.11, mr = Math.max(9, W * 0.009);
    const mg = c.createRadialGradient(mx, my, 0, mx, my, mr * 5);
    mg.addColorStop(0, "rgba(240,232,205,0.18)"); mg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = mg; c.beginPath(); c.arc(mx, my, mr * 5, 0, TAU); c.fill();
    c.fillStyle = "#efe6cc"; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill();
    c.fillStyle = "#1a2830"; c.beginPath(); c.arc(mx + mr * 0.45, my - mr * 0.2, mr * 0.95, 0, TAU); c.fill();

    // cloud banks: many soft puffs, dark bodies, undersides lit by the sun
    const cloud = (cx, cy, w, h, n, dark) => {
      for (let i = 0; i < n; i++) {
        const px = cx + (r() - 0.5) * w, py = cy + (r() - 0.5) * h * (1 - Math.abs(px - cx) / w);
        const rad = h * (0.25 + r() * 0.35);
        const near = Math.max(0, 1 - Math.hypot(px - sun.x, py - sun.y) / (W * 0.55));
        const g = c.createRadialGradient(px, py, 0, px, py, rad);
        const a = dark ? 0.32 + r() * 0.12 : 0.2 + r() * 0.1, col = dark ? "38,44,48" : "72,74,68";
        g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.55, `rgba(${col},${a * 0.6})`); g.addColorStop(1, `rgba(${col},0)`);
        c.fillStyle = g; c.beginPath(); c.arc(px, py, rad, 0, TAU); c.fill();
        if (near > 0.05) { // a warm rim on the lower edge
          const lg = c.createRadialGradient(px, py + rad * 0.4, 0, px, py + rad * 0.4, rad * 0.75);
          lg.addColorStop(0, `rgba(255,196,120,${0.35 * near})`); lg.addColorStop(1, "rgba(255,196,120,0)");
          c.fillStyle = lg; c.beginPath(); c.arc(px, py + rad * 0.4, rad * 0.75, 0, TAU); c.fill();
        }
      }
    };
    soft(0.25, () => { // soft, smoky edges (sfumato)
      cloud(W * 0.62, H * 0.2, W * 0.55, H * 0.16, 140, true);   // a towering bank
      cloud(W * 0.25, H * 0.33, W * 0.45, H * 0.1, 90, false);
      cloud(W * 0.85, H * 0.36, W * 0.35, H * 0.08, 70, false);
    });
    // long glowing streaks near the horizon
    for (let i = 0; i < 14; i++) {
      const y = horizon - H * (0.04 + r() * 0.12), x = r() * W, w = W * (0.12 + r() * 0.25);
      const near = Math.max(0.15, 1 - Math.abs(x - sun.x) / W);
      c.fillStyle = `rgba(250,190,110,${0.12 * near + 0.04})`;
      c.beginPath(); c.ellipse(x, y, w, 1.5 + r() * 2.5, 0, 0, TAU); c.fill();
    }

    // the hazy distance: blue-grey hills and craggy rock spires (atmospheric perspective)
    const ridge = (base, amp, top, bottom, spires) => {
      const g = c.createLinearGradient(0, base - H * 0.15, 0, horizon + 4);
      g.addColorStop(0, top); g.addColorStop(1, bottom);
      c.fillStyle = g; c.beginPath(); c.moveTo(0, horizon + 4);
      for (let x = 0; x <= W; x += 4) {
        let y = base - amp * (0.5 + 0.5 * Math.sin(x * 0.004 + amp) * Math.sin(x * 0.0017 + 1.3)) + (r() - 0.5) * 2;
        for (const sp of spires) {
          const d = Math.abs(x - sp.x);
          if (d < sp.w) y = Math.min(y, base - sp.h * Math.pow(1 - d / sp.w, 1.3) * (0.85 + 0.15 * Math.sin(d * 0.6)) + (r() - 0.5) * 4);
        }
        c.lineTo(x, y);
      }
      c.lineTo(W, horizon + 4); c.closePath(); c.fill();
    };
    soft(0.35, () => ridge(horizon, H * 0.05, "rgba(150,160,150,0.3)", "rgba(110,124,122,0.5)", [{ x: W * 0.12, w: W * 0.03, h: H * 0.14 }, { x: W * 0.17, w: W * 0.02, h: H * 0.1 }, { x: W * 0.9, w: W * 0.035, h: H * 0.12 }]));
    soft(0.5, () => ridge(horizon + 2, H * 0.03, "rgba(96,108,100,0.55)", "rgba(70,80,72,0.75)", [{ x: W * 0.32, w: W * 0.025, h: H * 0.07 }, { x: W * 0.58, w: W * 0.02, h: H * 0.05 }]));
    // a darker band of rounded trees, and a windmill
    soft(0.6, () => {
    for (let x = -10; x < W + 10; x += 3 + r() * 6) { // clumps of foliage, several puffs each
      const h = H * (0.008 + r() * 0.03), rr = 3 + r() * 7;
      for (let k = 0; k < 3; k++) {
        const px = x + (r() - 0.5) * rr, py = horizon + 6 - h - r() * rr * 0.8, pr = rr * (0.5 + r() * 0.5);
        const near = Math.max(0, 1 - Math.abs(px - sun.x) / (W * 0.5));
        c.fillStyle = k === 0 ? "#2b2c1f" : `rgba(${60 + near * 50},${58 + near * 30},${36 + near * 8},0.9)`;
        c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
      }
      if (r() < 0.06) { c.fillStyle = "#2b2c1f"; c.fillRect(x - 0.8, horizon + 6 - h, 1.6, h); }
    }
    });
    c.fillStyle = "#2b2c1f"; c.fillRect(0, horizon + 4, W, groundY - horizon);
    const wx = W * 0.66, wy = horizon - H * 0.005; // windmill
    c.fillStyle = "#24231a"; c.beginPath(); c.moveTo(wx - 6, wy + 8); c.lineTo(wx - 3.5, wy - 22); c.lineTo(wx + 3.5, wy - 22); c.lineTo(wx + 6, wy + 8); c.fill();
    c.strokeStyle = "#24231a"; c.lineWidth = 1.6;
    for (const a of [0.5, 2.07, 3.64, 5.21]) { c.beginPath(); c.moveTo(wx, wy - 20); c.lineTo(wx + Math.cos(a) * 20, wy - 20 + Math.sin(a) * 20); c.stroke(); }
    // the near field, falling into shadow toward the garden
    const field = c.createLinearGradient(0, horizon, 0, groundY);
    field.addColorStop(0, "rgba(34,32,22,0.2)"); field.addColorStop(1, "#1a1510");
    c.fillStyle = field; c.fillRect(0, horizon, W, groundY - horizon + 1);

    // dark rock framing the edges, like a grotto opening onto the distance
    const rock = (side) => {
      const x0 = side < 0 ? 0 : W, g = c.createLinearGradient(x0, 0, x0 - side * W * 0.16, 0);
      g.addColorStop(0, "rgba(14,12,9,0.92)"); g.addColorStop(1, "rgba(14,12,9,0)");
      c.fillStyle = g; c.beginPath(); c.moveTo(x0, 0);
      for (let y = 0; y <= groundY; y += 10) c.lineTo(x0 - side * W * (0.05 + 0.06 * Math.abs(Math.sin(y * 0.011 + side)) + r() * 0.01), y);
      c.lineTo(x0, groundY); c.closePath(); c.fill();
    };
    rock(-1); rock(1);

    // soil below the garden
    const soil = c.createLinearGradient(0, groundY, 0, H);
    soil.addColorStop(0, "#2a1d12"); soil.addColorStop(1, "#0c0805");
    c.fillStyle = soil; c.fillRect(0, groundY, W, H - groundY);
    for (let i = 0; i < (W * (H - groundY)) / 90; i++) {
      c.fillStyle = pick(["rgba(90,62,36,0.18)", "rgba(20,12,6,0.25)", "rgba(140,105,70,0.08)"]);
      c.beginPath(); c.arc(rand(W), rand(groundY + 2, H), rand(0.4, 1.6), 0, TAU); c.fill();
    }
    const band = c.createLinearGradient(0, groundY - 6, 0, groundY + 14);
    band.addColorStop(0, "rgba(0,0,0,0)"); band.addColorStop(0.35, "rgba(8,5,3,0.55)"); band.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = band; c.fillRect(0, groundY - 6, W, 20);

    // canvas weave, a faint craquelure, and a vignette
    for (let i = 0; i < (W * H) / 260; i++) {
      c.fillStyle = Math.random() < 0.5 ? "rgba(255,235,200,0.025)" : "rgba(0,0,0,0.05)";
      c.fillRect(rand(W), rand(H), rand(1, 3), rand(0.5, 1.5));
    }
    c.strokeStyle = "rgba(0,0,0,0.07)"; c.lineWidth = 0.5;
    for (let i = 0; i < (W * H) / 9000; i++) {
      let x = rand(W), y = rand(H); c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += rand(-14, 14); y += rand(-14, 14); c.lineTo(x, y); }
      c.stroke();
    }
    const v = c.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.35, W / 2, H * 0.45, Math.max(W, H) * 0.8);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.55)");
    c.fillStyle = v; c.fillRect(0, 0, W, H);
  }

  // ---------- setup ----------
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    for (const [cv, c] of [[back, bctx], [canvas, ctx], [air, actx]]) {
      cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + "px"; cv.style.height = H + "px";
      c.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    groundY = Math.round(H * 0.68);
    paintBackdrop();
    ctx.clearRect(0, 0, W, H);
    hyphae = []; plants = []; mushrooms = [];
    motes = Array.from({ length: 34 }, () => ({ x: rand(W), y: rand(groundY), r: rand(0.6, 1.7), v: rand(0.04, 0.16), p: rand(TAU) }));
    for (let i = 0; i < 5; i++) plantSeed();
    for (let i = 0; i < 6; i++) hyphaSeed();
  }

  // ---------- mycelium ----------
  function hyphaSeed(x = rand(W), y = rand(groundY + 30, H), angle = rand(TAU), gen = 0) {
    hyphae.push({ x, y, a: angle, gen, life: rand(220, 420) / (1 + gen * 0.4), w: Math.max(0.3, 1.1 - gen * 0.22) });
  }

  function growHyphae() {
    ctx.lineCap = "round";
    for (let i = hyphae.length - 1; i >= 0; i--) {
      const h = hyphae[i], px = h.x, py = h.y;
      h.a += rand(-0.18, 0.18);
      h.x += Math.cos(h.a) * 1.1; h.y += Math.sin(h.a) * 1.1; h.life--;
      if (h.y < groundY + 5) {
        h.a = Math.PI / 2 + rand(-0.6, 0.6);
        if (Math.random() < 0.06 && mushrooms.length < 10) sproutMushroom(h.x);
      }
      ctx.globalAlpha = h.gen === 0 ? 0.2 : 0.12;
      ctx.strokeStyle = h.gen % 3 === 2 ? "#d8cfa8" : "#efe2c2";
      ctx.lineWidth = h.w;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(h.x, h.y); ctx.stroke();
      if (Math.random() < 0.014 && hyphae.length < 400) hyphaSeed(h.x, h.y, h.a + (Math.random() < 0.5 ? -1 : 1) * rand(0.4, 1.1), h.gen + 1);
      if (Math.random() < 0.00015 + Math.min(network, 300) * 0.000006) {
        const g = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, 6);
        g.addColorStop(0, "rgba(255,232,170,0.85)"); g.addColorStop(1, "rgba(255,232,170,0)");
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.x, h.y, 6, 0, TAU); ctx.fill();
      }
      if (h.life <= 0 || h.x < -10 || h.x > W + 10 || h.y > H + 10) hyphae.splice(i, 1);
    }
    ctx.globalAlpha = 1;
  }

  // ---------- painted flower heads (each painted once, then reused) ----------
  const headCache = new Map();
  const HEAD = 90; // offscreen size in css px; painted at 2x

  function headSprite(species, color, variant) {
    const key = `${species}|${color}|${variant}`;
    if (headCache.has(key)) return headCache.get(key);
    const cv = document.createElement("canvas"); cv.width = cv.height = HEAD * 2;
    const c = cv.getContext("2d"); c.scale(2, 2); c.translate(HEAD / 2, HEAD / 2);
    let seed = variant * 7919 + 1; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    ({ tulip: paintTulip, rose: paintRose, peony: paintPeony, anemone: paintAnemone, bud: paintBud })[species](c, color, r);
    // a final glaze of light from the upper left
    const gl = c.createRadialGradient(-14, -16, 0, -14, -16, 40);
    gl.addColorStop(0, "rgba(255,244,220,0.22)"); gl.addColorStop(1, "rgba(255,244,220,0)");
    c.globalCompositeOperation = "source-atop"; c.fillStyle = gl; c.fillRect(-HEAD / 2, -HEAD / 2, HEAD, HEAD);
    c.globalCompositeOperation = "source-over";
    headCache.set(key, cv);
    return cv;
  }

  function petal(c, len, wid, rot, fillTop, fillBase, edge) {
    c.save(); c.rotate(rot);
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(-wid, -len * 0.25, -wid * 0.9, -len * 0.85, 0, -len);
    c.bezierCurveTo(wid * 0.9, -len * 0.85, wid, -len * 0.25, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, -len);
    g.addColorStop(0, fillBase); g.addColorStop(1, fillTop);
    c.fillStyle = g; c.fill();
    if (edge) { c.strokeStyle = edge; c.lineWidth = 0.6; c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1; }
    // a lit edge on the left of each petal
    c.beginPath(); c.moveTo(-wid * 0.15, -len * 0.15); c.quadraticCurveTo(-wid * 0.85, -len * 0.55, -wid * 0.1, -len * 0.92);
    c.strokeStyle = "rgba(255,246,228,0.28)"; c.lineWidth = 1.1; c.stroke();
    c.restore();
  }

  function paintRose(c, col, r) {
    const dark = mix(col, -0.55), mid = col, light = mix(col, 0.25);
    for (let i = 0; i < 6; i++) petal(c, 26, 17, (i / 6) * TAU + r() * 0.3, light, dark, mix(col, -0.6));
    for (let i = 0; i < 5; i++) petal(c, 18, 13, (i / 5) * TAU + 0.6 + r() * 0.3, mix(col, 0.12), mix(col, -0.45), mix(col, -0.6));
    for (let i = 0; i < 4; i++) petal(c, 11, 9, (i / 4) * TAU + 1.1, mid, mix(col, -0.5), mix(col, -0.65));
    c.strokeStyle = mix(col, -0.65); c.lineWidth = 1.1; // the spiral heart
    for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(0, 0, 2.5 + k * 2.2, k * 1.3, k * 1.3 + 3.6); c.stroke(); }
  }

  function paintPeony(c, col, r) {
    const base = mix(col, 0.3);
    for (let layer = 0; layer < 3; layer++) {
      const n = 10 - layer * 2, L = 27 - layer * 7;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + r() * 0.5 + layer;
        c.save(); c.rotate(a); c.translate(0, -L * 0.45);
        c.beginPath(); c.ellipse(0, 0, L * (0.32 + r() * 0.12), L * 0.55, r() * 0.4 - 0.2, 0, TAU);
        const g = c.createRadialGradient(0, L * 0.3, 1, 0, -L * 0.2, L * 0.7);
        g.addColorStop(0, mix(col, -0.35)); g.addColorStop(1, mix(base, 0.1 + layer * 0.05));
        c.fillStyle = g; c.fill();
        c.strokeStyle = rgba(mix(col, -0.5), 0.35); c.lineWidth = 0.6; c.stroke();
        c.restore();
      }
    }
    c.fillStyle = "rgba(240,200,90,0.8)";
    for (let i = 0; i < 7; i++) { c.beginPath(); c.arc((r() - 0.5) * 6, (r() - 0.5) * 6, 0.9, 0, TAU); c.fill(); }
  }

  function paintAnemone(c, col, r) {
    for (let i = 0; i < 6; i++) petal(c, 24, 15, (i / 6) * TAU + r() * 0.2, mix(col, 0.2), mix(col, -0.35), mix(col, -0.6));
    const g = c.createRadialGradient(-1, -1, 0, 0, 0, 7);
    g.addColorStop(0, "#3a3550"); g.addColorStop(1, "#0d0b14");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 6.5, 0, TAU); c.fill();
    c.fillStyle = "#1a1620";
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, d = 8 + r() * 2; c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, 0.9, 0, TAU); c.fill(); }
  }

  function paintTulip(c, col, r) {
    // a "broken" tulip: flames of color on cream, or a deep solid cup
    const flamed = r() < 0.5;
    const ground = flamed ? "#efe3c8" : col, flame = flamed ? col : mix(col, -0.35);
    const cup = (dx, w, h, tone) => {
      c.beginPath(); c.moveTo(dx - w * 0.5, 4);
      c.bezierCurveTo(dx - w * 0.75, -h * 0.4, dx - w * 0.45, -h * 0.95, dx, -h);
      c.bezierCurveTo(dx + w * 0.45, -h * 0.95, dx + w * 0.75, -h * 0.4, dx + w * 0.5, 4);
      c.quadraticCurveTo(dx, 12, dx - w * 0.5, 4);
      const g = c.createLinearGradient(dx - w / 2, 0, dx + w / 2, 0);
      g.addColorStop(0, mix(tone, 0.18)); g.addColorStop(0.55, tone); g.addColorStop(1, mix(tone, -0.45));
      c.fillStyle = g; c.fill();
      c.save(); c.clip();
      c.strokeStyle = rgba(flame, flamed ? 0.85 : 0.35); c.lineCap = "round";
      for (let k = 0; k < 6; k++) { // flames rising from the base
        const x = dx - w * 0.4 + (k / 5) * w * 0.8;
        c.lineWidth = 1 + r() * 1.8;
        c.beginPath(); c.moveTo(x, 8);
        c.bezierCurveTo(x + (r() - 0.5) * 6, -h * 0.3, x + (r() - 0.5) * 6, -h * 0.6, x + (r() - 0.5) * 4, -h * (0.7 + r() * 0.25));
        c.stroke();
      }
      const shade = c.createLinearGradient(0, 10, 0, -h);
      shade.addColorStop(0, "rgba(20,10,5,0.45)"); shade.addColorStop(0.5, "rgba(0,0,0,0)");
      c.fillStyle = shade; c.fillRect(dx - w, -h, w * 2, h + 14);
      c.restore();
      c.strokeStyle = "rgba(30,15,8,0.35)"; c.lineWidth = 0.6; c.stroke();
    };
    cup(0, 20, 30, mix(ground, -0.18));   // back petal
    cup(-6, 18, 26, ground);              // left
    cup(6, 18, 27, mix(ground, -0.06));   // right
    c.beginPath(); c.moveTo(-9, -6); c.quadraticCurveTo(-12, -16, -7, -24); // highlight
    c.strokeStyle = "rgba(255,248,232,0.35)"; c.lineWidth = 1.4; c.stroke();
  }

  function paintBud(c, col) {
    c.beginPath(); c.moveTo(0, 8);
    c.bezierCurveTo(-9, 0, -6, -14, 0, -20); c.bezierCurveTo(6, -14, 9, 0, 0, 8);
    const g = c.createLinearGradient(-8, 0, 8, 0);
    g.addColorStop(0, mix(col, 0.15)); g.addColorStop(1, mix(col, -0.5));
    c.fillStyle = g; c.fill();
    c.fillStyle = "#3c5a2e"; // sepals
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(s * 9, 0, s * 5, -9); c.quadraticCurveTo(s * 3, 0, 0, 8); c.fill(); }
  }

  // ---------- leaves and stems ----------
  function leaf(x, y, ang, len, wid, flip) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.3, -wid, len * 0.75, -wid * 0.9, len, 0);
    ctx.bezierCurveTo(len * 0.75, wid * 0.7, len * 0.3, wid * 0.8, 0, 0);
    const g = ctx.createLinearGradient(0, -wid, 0, wid);
    g.addColorStop(0, flip ? "#8a9a62" : "#6f8446"); g.addColorStop(0.5, flip ? "#5d6e3c" : "#3f5a2c"); g.addColorStop(1, "#1d2d16");
    ctx.globalAlpha = 0.95; ctx.fillStyle = g; ctx.fill();
    ctx.globalAlpha = 0.55; ctx.strokeStyle = "#a7b47a"; ctx.lineWidth = 0.7; // midrib
    ctx.beginPath(); ctx.moveTo(1, 0); ctx.quadraticCurveTo(len * 0.5, -wid * 0.12, len * 0.92, 0); ctx.stroke();
    ctx.globalAlpha = 0.35; ctx.strokeStyle = "#141c0e"; ctx.lineWidth = 0.6; ctx.stroke();
    ctx.restore(); ctx.globalAlpha = 1;
  }

  // A plant's stem is a curve fixed at birth and painted bit by bit as it grows.
  const bez = (p, t) => { const u = 1 - t; return [u*u*u*p[0][0] + 3*u*u*t*p[1][0] + 3*u*t*t*p[2][0] + t*t*t*p[3][0], u*u*u*p[0][1] + 3*u*u*t*p[1][1] + 3*u*t*t*p[2][1] + t*t*t*p[3][1]]; };
  function curveTo(x, height, sway) {
    return [[x, groundY], [x + sway * 0.2, groundY - height * 0.35], [x + sway * 0.9, groundY - height * 0.7], [x + sway, groundY - height]];
  }
  function paintStem(p, t0, t1, w0, dark, light) {
    const [x0, y0] = bez(p, t0), [x1, y1] = bez(p, t1), w = w0 * (1 - 0.55 * t1);
    ctx.lineCap = "round";
    ctx.globalAlpha = 1; ctx.strokeStyle = dark; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.globalAlpha = 0.55; ctx.strokeStyle = light; ctx.lineWidth = Math.max(0.4, w * 0.3);
    ctx.beginPath(); ctx.moveTo(x0 - w * 0.25, y0); ctx.lineTo(x1 - w * 0.25, y1); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // ---------- plants: flowers, ferns, grasses, broad leaves ----------
  const FLOWERS = ["tulip", "tulip", "rose", "peony", "anemone"];

  function plantSeed(x = rand(W * 0.02, W * 0.98)) {
    const kind = Math.random() < 0.62 ? "flower" : pick(["fern", "grass", "broad"]);
    const palette = flowerColors.filter((c) => !isGreenish(c));
    const p = { kind, x, t: 0, done: false };
    if (kind === "flower") {
      const h = rand(H * 0.12, H * 0.3);
      Object.assign(p, { curve: curveTo(x, h, rand(-24, 24)), rate: rand(0.0035, 0.006), w: rand(1.8, 2.6),
        species: pick(FLOWERS), color: pigment(pick(palette)), variant: Math.floor(rand(3)),
        leaves: [rand(0.18, 0.3), rand(0.38, 0.5), rand(0.55, 0.68)], leafSide: pick([-1, 1]), stage: 0, stageT: 0, scale: rand(0.6, 0.82) });
    } else if (kind === "fern") {
      const n = Math.floor(rand(3, 6));
      p.fronds = Array.from({ length: n }, (_, i) => {
        const lean = (i / (n - 1 || 1) - 0.5) * rand(1.4, 2.2), len = rand(H * 0.1, H * 0.2);
        return { curve: [[x, groundY], [x + lean * len * 0.2, groundY - len * 0.6], [x + lean * len * 0.8, groundY - len * 0.95], [x + lean * len, groundY - len * 0.75]], t: 0, next: 0.08, rate: rand(0.005, 0.008) };
      });
    } else if (kind === "grass") {
      p.blades = Array.from({ length: Math.floor(rand(6, 11)) }, () => {
        const len = rand(H * 0.05, H * 0.13), lean = rand(-0.9, 0.9);
        return { curve: [[x + rand(-4, 4), groundY], [x + lean * len * 0.1, groundY - len * 0.5], [x + lean * len * 0.6, groundY - len * 0.9], [x + lean * len, groundY - len]], t: 0, rate: rand(0.008, 0.014), col: pick(["#4a5f2e", "#6b7340", "#8a7f45", "#3c5228"]) };
      });
    } else {
      const n = Math.floor(rand(3, 6));
      p.leaves = Array.from({ length: n }, (_, i) => ({ ang: -Math.PI / 2 + (i / (n - 1 || 1) - 0.5) * 2.2 + rand(-0.15, 0.15), len: rand(22, 42), s: 0, flip: Math.random() < 0.3 }));
    }
    plants.push(p);
    hyphaSeed(x, groundY + 2, Math.PI / 2 + rand(-0.4, 0.4), 0); // roots join the network
  }

  function growPlants() {
    for (const p of plants) {
      if (p.done) continue;
      if (p.kind === "flower") {
        if (p.t < 1) {
          const t0 = p.t; p.t = Math.min(1, p.t + p.rate);
          paintStem(p.curve, t0, p.t, p.w, "#2a3d20", "#7d8f4c");
          for (const lt of p.leaves) if (t0 < lt && p.t >= lt) {
            const [lx, ly] = bez(p.curve, lt); p.leafSide *= -1;
            leaf(lx, ly, p.leafSide > 0 ? -0.55 : Math.PI + 0.55, rand(16, 26) * (1 - lt * 0.4), rand(5, 8), Math.random() < 0.25);
          }
        } else if (p.stage < 3) {
          if (++p.stageT > 45) {
            p.stage++; p.stageT = 0;
            const spr = p.stage === 1 ? headSprite("bud", p.color, 0) : headSprite(p.species, p.color, p.variant);
            const s = p.scale * (p.stage === 1 ? 0.8 : p.stage === 2 ? 0.75 : 1);
            const [hx, hy] = bez(p.curve, 1), [ax, ay] = bez(p.curve, 0.96);
            ctx.save(); ctx.globalAlpha = 1; ctx.translate(hx, hy); ctx.rotate(Math.atan2(hy - ay, hx - ax) + Math.PI / 2);
            ctx.drawImage(spr, (-HEAD / 2) * s, (-HEAD / 2) * s - (p.species === "tulip" || p.stage === 1 ? 6 * s : 0), HEAD * s, HEAD * s);
            ctx.restore();
          }
        } else p.done = true;
      } else if (p.kind === "fern") {
        let all = true;
        for (const f of p.fronds) {
          if (f.t >= 1) continue; all = false;
          const t0 = f.t; f.t = Math.min(1, f.t + f.rate);
          paintStem(f.curve, t0, f.t, 1.4, "#33481f", "#7e9150");
          while (f.next <= f.t && f.next < 0.97) { // paired leaflets, shrinking toward the tip
            const [fx, fy] = bez(f.curve, f.next), [gx, gy] = bez(f.curve, Math.min(1, f.next + 0.02));
            const ang = Math.atan2(gy - fy, gx - fx), L = 13 * (1 - f.next * 0.8) + 2;
            leaf(fx, fy, ang - 1.15, L, L * 0.28, false); leaf(fx, fy, ang + 1.15, L, L * 0.28, true);
            f.next += 0.065;
          }
        }
        if (all) p.done = true;
      } else if (p.kind === "grass") {
        let all = true;
        for (const b of p.blades) {
          if (b.t >= 1) continue; all = false;
          const t0 = b.t; b.t = Math.min(1, b.t + b.rate);
          paintStem(b.curve, t0, b.t, 2.2, b.col, "#b5ad72");
        }
        if (all) p.done = true;
      } else { // broad leaves unfurl from the ground
        let all = true;
        for (const l of p.leaves) {
          if (l.s >= 1) continue; all = false;
          l.s = Math.min(1, l.s + 0.02);
          if (frame % 3 === 0 || l.s === 1) leaf(p.x, groundY, l.ang, l.len * l.s, l.len * 0.38 * l.s, l.flip);
        }
        if (all) p.done = true;
      }
    }
    plants = plants.filter((p) => !p.done || Math.random() > 0.0012);
  }

  // ---------- mushrooms (painted, five species) ----------
  const FUNGI = ["amanita", "porcini", "chanterelle", "inkcap", "cluster"];
  function sproutMushroom(x) {
    if (mushrooms.some((m) => Math.abs(m.x - x) < 40)) return;
    mushrooms.push({ x, species: pick(FUNGI), s: 1, size: rand(0.75, 1.25), n: 0, t: 0, done: false });
  }

  function paintMushroomAt(m) { const a = ctx.globalAlpha; paintMushroom(m, a); }
  function paintMushroom(m, alpha = 1) {
    const k = m.s * m.size, x = m.x, g0 = groundY + 1;
    const vgrad = (x0, x1, a, b, c) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, a); g.addColorStop(0.5, b); g.addColorStop(1, c); return g; };
    const stem = (h, w, cols, bulb) => {
      ctx.fillStyle = vgrad(x - w, x + w, ...cols);
      ctx.beginPath(); ctx.moveTo(x - w * 0.8, g0 - h); ctx.lineTo(x + w * 0.8, g0 - h);
      ctx.quadraticCurveTo(x + w * (bulb ? 1.6 : 1), g0 - h * 0.2, x + w, g0); ctx.lineTo(x - w, g0);
      ctx.quadraticCurveTo(x - w * (bulb ? 1.6 : 1), g0 - h * 0.2, x - w * 0.8, g0 - h); ctx.fill();
    };
    const dome = (cy, rx, ry, cols) => {
      const g = ctx.createRadialGradient(x - rx * 0.35, cy - ry * 0.6, 1, x, cy, rx * 1.1);
      g.addColorStop(0, cols[0]); g.addColorStop(0.55, cols[1]); g.addColorStop(1, cols[2]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, cy, rx, ry, 0, Math.PI, TAU); ctx.closePath(); ctx.fill();
    };
    ctx.globalAlpha = alpha;
    if (m.species === "amanita") {
      const h = 30 * k, rx = 15 * k;
      stem(h, 2.6 * k, ["#fbf4e4", "#e6dcc6", "#a79b80"], true);
      ctx.fillStyle = "#efe5d0"; ctx.beginPath(); ctx.ellipse(x, g0 - h * 0.72, 4.2 * k, 1.4 * k, 0, 0, TAU); ctx.fill(); // ring
      ctx.fillStyle = "#e8dcc0"; ctx.beginPath(); ctx.ellipse(x, g0 - h, rx * 0.95, 2.4 * k, 0, 0, TAU); ctx.fill(); // gills
      dome(g0 - h, rx, rx * 0.72, ["#e0644a", "#b32d1c", "#5e150b"]);
      ctx.fillStyle = "rgba(250,240,222,0.92)";
      for (let i = 0; i < 7; i++) { const a = Math.PI + 0.35 + (i / 6) * (Math.PI - 0.7), d = rx * (0.35 + (i % 3) * 0.2); ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * d, g0 - h + Math.sin(a) * d * 0.72, 1.3 * k, 0.9 * k, 0, 0, TAU); ctx.fill(); }
    } else if (m.species === "porcini") {
      const h = 20 * k, rx = 17 * k;
      stem(h, 6 * k, ["#f1e4c6", "#d6c196", "#8f7a52"], true);
      ctx.fillStyle = "#cbb45a"; ctx.beginPath(); ctx.ellipse(x, g0 - h, rx * 0.92, 3 * k, 0, 0, TAU); ctx.fill(); // pores
      dome(g0 - h, rx, rx * 0.6, ["#b98656", "#80522c", "#3e2412"]);
    } else if (m.species === "chanterelle") {
      const h = 18 * k, w = 13 * k;
      const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
      g.addColorStop(0, "#f4c35a"); g.addColorStop(0.5, "#df9530"); g.addColorStop(1, "#8f5414");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 2 * k, g0);
      ctx.quadraticCurveTo(x - 2.5 * k, g0 - h * 0.6, x - w, g0 - h);
      ctx.quadraticCurveTo(x, g0 - h - 3 * k, x + w, g0 - h);
      ctx.quadraticCurveTo(x + 2.5 * k, g0 - h * 0.6, x + 2 * k, g0); ctx.fill();
      ctx.strokeStyle = "rgba(120,62,14,0.6)"; ctx.lineWidth = 0.6; // ridges
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(x + i * 0.6 * k, g0 - h * 0.35); ctx.quadraticCurveTo(x + i * 1.6 * k, g0 - h * 0.75, x + i * 3.6 * k, g0 - h + 1); ctx.stroke(); }
    } else if (m.species === "inkcap") {
      const h = 34 * k, w = 7 * k, ch = 22 * k;
      stem(h - ch * 0.6, 1.6 * k, ["#fbf6ea", "#e6dfd0", "#a9a090"], false);
      const top = g0 - h, base = top + ch;
      const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
      g.addColorStop(0, "#fffcf4"); g.addColorStop(0.55, "#e9e2d3"); g.addColorStop(1, "#9d927e");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w, base);
      ctx.bezierCurveTo(x - w * 1.05, top + ch * 0.3, x - w * 0.5, top, x, top);
      ctx.bezierCurveTo(x + w * 0.5, top, x + w * 1.05, top + ch * 0.3, x + w, base); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(140,120,95,0.75)"; // shaggy scales
      for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(x + (i % 3 - 1) * w * 0.5, top + ch * (0.2 + (i / 9) * 0.65), 1.1 * k, 0.6 * k, 0.3, 0, TAU); ctx.fill(); }
      ctx.fillStyle = "#2c2622"; ctx.fillRect(x - w, base - 2 * k, w * 2, 2 * k); // ink
      ctx.fillStyle = "#b08a5c"; ctx.beginPath(); ctx.ellipse(x, top + 2 * k, 2.5 * k, 1.8 * k, 0, 0, TAU); ctx.fill();
    } else {
      for (const [dx, f] of [[-7, 0.7], [0, 1], [6, 0.8]]) {
        const h = 16 * k * f, rx = 6 * k * (0.8 + f * 0.3), cx = x + dx * k;
        ctx.fillStyle = vgrad(cx - 1.5 * k, cx + 1.5 * k, "#f0e0bb", "#d2bb8e", "#9b8458");
        ctx.fillRect(cx - 1.2 * k, g0 - h, 2.4 * k, h);
        const g = ctx.createRadialGradient(cx - rx * 0.35, g0 - h - rx * 0.4, 0.5, cx, g0 - h, rx);
        g.addColorStop(0, "#e2ad66"); g.addColorStop(0.6, "#b77b37"); g.addColorStop(1, "#6a4216");
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, g0 - h, rx, rx * 0.55, 0, Math.PI, TAU); ctx.closePath(); ctx.fill();
      }
    }
  }

  function growMushrooms() {
    for (const m of mushrooms) {
      if (m.done) continue;
      // emerge by fading in at full size: no growth rings
      if (++m.t % 12) continue;
      const alphas = [0.18, 0.22, 0.3, 0.45, 1];
      ctx.save(); ctx.globalAlpha = alphas[m.n]; paintMushroomAt(m); ctx.restore();
      if (++m.n >= alphas.length) m.done = true;
    }
    mushrooms = mushrooms.filter((m) => !m.done || Math.random() > 0.0012);
  }

  // ---------- light and time ----------
  function drawMotes() { // dust motes drifting in the light
    actx.clearRect(0, 0, W, H);
    for (const m of motes) {
      m.y -= m.v * speed; m.x += Math.sin((frame * 0.01) + m.p) * 0.18;
      if (m.y < 0) { m.y = groundY; m.x = rand(W); }
      const lit = Math.max(0.15, 1 - Math.hypot(m.x - sun.x, m.y - sun.y) / Math.max(W, H));
      actx.fillStyle = `rgba(255,232,180,${0.55 * lit})`;
      actx.beginPath(); actx.arc(m.x, m.y, m.r, 0, TAU); actx.fill();
    }
  }

  // Let old growth slowly fade back into the painted dark.
  // Blooms last about half a minute; a stronger pass every ten seconds clears the
  // faint residue that small fades leave behind, so no ghosts build up.
  function fade(amount) {
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = amount; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  }

  function step() {
    frame++;
    if (frame % 600 === 0) fade(0.3);
    else if (frame % 60 === 0) fade(0.045);
    growHyphae(); growPlants(); growMushrooms();
    if (hyphae.length < 25 + Math.min(network, 300) / 6) hyphaSeed();
    if (plants.filter((p) => !p.done).length < 4 && Math.random() < 0.012 * speed && plants.length < 20) plantSeed();
  }

  let last = 0, buffer = 0;
  function loop(t = 0) {
    requestAnimationFrame(loop);
    buffer = Math.min(buffer + (t - last), 100); last = t;
    let drew = false;
    for (; buffer >= 1000 / 60; buffer -= 1000 / 60) { for (let i = 0; i < speed; i++) step(); drew = true; }
    if (drew) drawMotes();
  }

  window.addEventListener("resize", () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 200); });
  resize();
  if (reduceMotion) { for (let i = 0; i < 900; i++) step(); drawMotes(); } else loop();

  window.gardenBg = {
    setColors(colors) { if (colors?.length) flowerColors = [...colors.filter((c) => !isGreenish(c)), ...PIGMENTS]; },
    setThinking(on) { speed = on ? 3 : 1; },
    setNetwork(n) { network = Number(n) || 0; },
  };
})();
