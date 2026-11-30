// Kin Garden — living background
// A cross-section of a garden: mycelium spreads through the soil, plants grow
// toward the light, and mushrooms fruit wherever the network reaches the surface.
// Everything slowly fades and regrows, so the garden is always changing.
//
// API: window.gardenBg.setColors([...hex]) — flower colors (companion colors)
//      window.gardenBg.setThinking(bool)   — faster growth while Claude is reflecting

(() => {
  const canvas = document.createElement("canvas");
  canvas.id = "garden-bg";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  // Spores float on their own layer, cleared every frame, so they don't leave trails.
  const air = document.createElement("canvas");
  air.id = "garden-air";
  air.setAttribute("aria-hidden", "true");
  canvas.after(air);
  const actx = air.getContext("2d");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;
  const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));

  let W, H, DPR, groundY, bg;
  let hyphae = [], plants = [], mushrooms = [], spores = [];
  let flowerColors = ["#e8833a", "#8a6bd1", "#3a8fd1", "#e7a0b8", "#f2e6c9"];
  let speed = 1, frame = 0, network = 0;

  // ---------- setup ----------
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    air.width = W * DPR; air.height = H * DPR;
    air.style.width = W + "px"; air.style.height = H + "px";
    actx.setTransform(DPR, 0, 0, DPR, 0, 0);
    groundY = Math.round(H * 0.68);

    bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0b120e");                      // night air
    bg.addColorStop((groundY - 1) / H, "#14201a");      // air at the ground
    bg.addColorStop(groundY / H, "#21180f");            // topsoil
    bg.addColorStop(1, "#0e0a07");                      // deep soil
    ctx.globalAlpha = 1; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    hyphae = []; plants = []; mushrooms = [];
    spores = Array.from({ length: 40 }, () => ({ x: rand(W), y: rand(groundY), r: rand(0.5, 1.6), v: rand(0.05, 0.2) }));
    for (let i = 0; i < 4; i++) plantSeed();
    for (let i = 0; i < 6; i++) hyphaSeed();
  }

  // ---------- mycelium ----------
  function hyphaSeed(x = rand(W), y = rand(groundY + 30, H), angle = rand(TAU), gen = 0) {
    hyphae.push({ x, y, a: angle, gen, life: rand(220, 420) / (1 + gen * 0.4), w: Math.max(0.35, 1.3 - gen * 0.25) });
  }

  function pixelGlow(gx, gy) {
    const put = (dx, dy, a, c) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect((gx + dx) * PX, (gy + dy) * PX, PX, PX); };
    for (const [dx, dy] of [[-2,0],[2,0],[0,-2],[0,2]]) put(dx, dy, 0.25, "#d6ffc8");
    for (const [dx, dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]) put(dx, dy, 0.35, "#d6ffc8");
    for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1]]) put(dx, dy, 0.7, "#d6ffc8");
    put(0, 0, 1, "#f4fff0");
  }

  function growHyphae() {
    for (let i = hyphae.length - 1; i >= 0; i--) {
      const h = hyphae[i];
      const px = h.x, py = h.y;
      h.a += rand(-0.18, 0.18);
      h.x += Math.cos(h.a) * 1.1;
      h.y += Math.sin(h.a) * 1.1;
      h.life--;

      // Turn back down at the surface; sometimes fruit a mushroom there.
      if (h.y < groundY + 4) {
        h.a = Math.PI / 2 + rand(-0.6, 0.6);
        if (Math.random() < 0.08 && mushrooms.length < 12) sproutMushroom(h.x);
      }

      // Draw the thread one art-pixel at a time, only when it enters a new cell.
      const gx = Math.floor(h.x / PX), gy = Math.floor(h.y / PX);
      if (gx !== h.gx || gy !== h.gy) {
        h.gx = gx; h.gy = gy;
        ctx.globalAlpha = h.gen === 0 ? 0.36 : h.gen === 1 ? 0.26 : 0.18;
        ctx.fillStyle = h.gen % 3 === 2 ? "#cfe3c4" : "#ece3cb";
        ctx.fillRect(gx * PX, gy * PX, PX, PX);
        if (h.gen === 0) { ctx.globalAlpha = 0.14; ctx.fillRect(gx * PX, (gy + 1) * PX, PX, PX); } // thicker main strands
      }

      if (Math.random() < 0.014 && hyphae.length < 420) {
        hyphaSeed(h.x, h.y, h.a + (Math.random() < 0.5 ? -1 : 1) * rand(0.4, 1.1), h.gen + 1);
      }
      // Glowing nodes where hyphae meet: a small pixel star.
      if (Math.random() < 0.0015 + Math.min(network, 300) * 0.00002) pixelGlow(gx, gy);
      if (h.life <= 0 || h.x < -10 || h.x > W + 10 || h.y > H + 10) hyphae.splice(i, 1);
    }
  }

  // ---------- plants ----------
  // ---------- pixel-art plants ----------
  // Flowers, stems and leaves are drawn on a coarse pixel grid with three-tone shading
  // (highlight, base, shadow; light from the top left) and a dark outline.
  const PX = 2; // screen pixels per art pixel
  const SPECIES = ["poppy", "cosmos", "daisy", "tulip", "poppy", "cosmos", "tulip"];
  const spriteCache = new Map();

  function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(hex, f) { // f > 0 lightens toward white, f < 0 darkens toward black
    const [r, g, b] = hexToRgb(hex);
    const t = f > 0 ? 255 : 0, k = Math.abs(f);
    const c = (v) => Math.round(v + (t - v) * k).toString(16).padStart(2, "0");
    return `#${c(r)}${c(g)}${c(b)}`;
  }
  function isGreenish(hex) { const [r, g, b] = hexToRgb(hex); return g > r * 1.15 && g > b * 1.1; }

  // Hand-drawn tulips (side view). H highlight, B base, D shadow, L outline.
  const TULIP = {
    1: ["..L..", ".LHL.", "LHBDL", "LHBDL", ".LBL.", "..L.."],
    2: ["..L.L..", ".LHLBL.", "LHHBBDL", "LHBBBDL", "LHBBBDL", ".LHBDL.", "..LLL.."],
    3: [".L...L...L.", "LHL.LBL.LDL", "LHHLBBBLBDL", "LHHBBBBBDDL", "LHHBBBBBDDL", "LHBBBBBBBDL",
        ".LHBBBBBDL.", ".LHBBBBBDL.", "..LHBBBDL..", "...LLLLL..."],
  };

  // Build one flower head as a tiny pixel canvas. size: 1 bud, 2 opening, 3 open.
  function flowerSprite(species, color, size) {
    const key = `${species}|${color}|${size}`;
    if (spriteCache.has(key)) return spriteCache.get(key);
    if (species === "tulip") {
      const rows = TULIP[size], t = { H: mix(color, 0.35), B: color, D: mix(color, -0.32), L: mix(color, -0.68) };
      const cv = document.createElement("canvas"); cv.width = rows[0].length; cv.height = rows.length;
      const c = cv.getContext("2d");
      rows.forEach((row, y) => [...row].forEach((ch, x) => { if (t[ch]) { c.fillStyle = t[ch]; c.fillRect(x, y, 1, 1); } }));
      spriteCache.set(key, cv); return cv;
    }
    const R = [0, 2, 4, 7][size];
    const N = species === "tulip" ? R * 2 + 3 : R * 2 + 3;
    const grid = Array.from({ length: N }, () => Array(N).fill(null));
    const c0 = Math.floor(N / 2);
    const tones = { hi: mix(color, 0.35), base: color, lo: mix(color, -0.32), line: mix(color, -0.68) };
    const center = species === "daisy" ? ["#f3c64a", "#b9861f"] : species === "poppy" ? ["#2a1d18", "#4a3a2a"] : ["#f0c75a", "#a87a22"];
    if (species === "daisy") { tones.hi = "#fffaf0"; tones.base = "#efe7d6"; tones.lo = "#c9bfa8"; tones.line = "#6f6656"; }

    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = x - c0, dy = y - c0, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
      const lit = (-dx * 0.6 - dy * 0.8) / (R || 1); // light from the top left
      if (species === "tulip") {
        // side view: a cup with three pointed tips
        const v = (y - (c0 - R)) / (2 * R); if (v < 0 || v > 1) continue;
        const hw = R * 0.85 * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.6) / 0.62, 2)));
        if (Math.abs(dx) > hw + 0.3) continue;
        if (v < 0.28 && size > 1 && Math.abs(Math.abs(dx) - R * 0.38) < 0.8) continue; // notches between tips
        const side = dx / (R || 1);
        grid[y][x] = Math.abs(dx) < 0.6 && v > 0.25 ? tones.lo : side < -0.25 ? tones.hi : side > 0.35 ? tones.lo : tones.base;
        continue;
      }
      if (size === 1) { // closed bud
        if (r <= R + 0.3) grid[y][x] = lit > 0.3 ? tones.hi : lit < -0.3 ? tones.lo : tones.base;
        continue;
      }
      const n = species === "daisy" ? 12 : species === "cosmos" ? 8 : 5;
      const k = species === "daisy" ? 2.2 : species === "cosmos" ? 0.9 : 0.5;
      const petal = Math.pow(Math.abs(Math.cos((n * th) / 2)), k);
      const rp = R * (species === "poppy" ? 0.74 + 0.26 * petal : 0.35 + 0.65 * petal);
      const rc = species === "daisy" ? R * 0.38 : species === "poppy" ? R * 0.3 : R * 0.28;
      if (r <= rc + 0.2) { grid[y][x] = lit > 0.2 ? center[1] : center[0]; continue; }
      if (r > rp + 0.35) continue;
      // a ring of dark stamens around a poppy's center
      if (species === "poppy" && size === 3 && r < rc + 1.3 && (x + y) % 2 === 0) { grid[y][x] = "#3a2a20"; continue; }
      const crease = (species === "poppy" ? petal < 0.22 : petal < 0.35) && r > rc + 1;
      grid[y][x] = crease || lit < -0.35 ? tones.lo : lit > 0.35 && r < rp - 0.6 ? tones.hi : tones.base;
    }
    // outline: empty cells touching the flower
    const out = grid.map((row) => row.slice());
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (grid[y][x]) continue;
      if ([[1,0],[-1,0],[0,1],[0,-1]].some(([a, b]) => grid[y + b]?.[x + a])) out[y][x] = tones.line;
    }
    const cv = document.createElement("canvas");
    cv.width = N; cv.height = N;
    const c = cv.getContext("2d");
    out.forEach((row, y) => row.forEach((col, x) => { if (col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); } }));
    spriteCache.set(key, cv);
    return cv;
  }

  function cell(cx, cy, color) { ctx.fillStyle = color; ctx.fillRect(cx * PX, cy * PX, PX, PX); }

  function plantSeed(x = rand(W * 0.02, W * 0.98)) {
    const palette = flowerColors.filter((c) => !isGreenish(c));
    const species = SPECIES[Math.floor(rand(SPECIES.length))];
    plants.push({
      cx: Math.round(x / PX), cy: Math.floor(groundY / PX), len: 0,
      height: Math.round(rand(H * 0.1, H * 0.3) / PX), acc: 0, lean: 0,
      nextLeaf: Math.round(rand(8, 12)), side: Math.random() < 0.5 ? 1 : -1,
      species, color: palette[Math.floor(rand(palette.length))] || "#e8833a", stage: 0, stageT: 0,
      stem: ["#4f8a52", "#3c6e43", "#6aa86d"],
    });
    hyphaSeed(x, groundY + 2, Math.PI / 2 + rand(-0.4, 0.4), 0); // roots join the network
  }

  function growPlants() {
    ctx.globalAlpha = 1;
    for (const p of plants) {
      if (p.len < p.height) {
        p.acc += 0.8;
        while (p.acc >= 1 && p.len < p.height) {
          p.acc -= 1; p.len++; p.cy--;
          // a gentle pixel sway: step sideways now and then, back toward vertical
          if (Math.random() < 0.18) { const step = Math.random() < 0.5 + p.lean * 0.15 ? -1 : 1; p.cx += step; p.lean += step; }
          cell(p.cx - 1, p.cy, p.stem[2]); // lit side of the stem
          cell(p.cx, p.cy, p.stem[0]);
          cell(p.cx + 1, p.cy, p.stem[1]); // shaded side
          if (p.len > p.nextLeaf && p.len < p.height - 6) { pixelLeaf(p.cx, p.cy, p.side, p.len); p.side *= -1; p.nextLeaf += Math.round(rand(9, 15)); }
        }
      } else if (p.stage < 3) {
        p.stageT += 1;
        if (p.stageT > 40) { p.stage++; p.stageT = 0;
          const spr = flowerSprite(p.species, p.color, p.stage);
          ctx.imageSmoothingEnabled = false;
          const w = spr.width * PX;
          ctx.drawImage(spr, p.cx * PX + PX / 2 - w / 2, (p.cy - spr.height / 2 + (p.species === "tulip" ? -1 : 0)) * PX, w, spr.height * PX);
        }
      }
    }
    plants = plants.filter((p) => p.stage < 3 || Math.random() > 0.002);
  }

  // A shaded pixel leaf: a short lens shape angled up and out from the stem.
  function pixelLeaf(cx, cy, side, len) {
    const L = 5 + Math.round(rand(1, 4)), light = "#7cbf7a", base = "#4f9455", dark = "#2f5e37", line = "#1f3d26";
    const cells = [];
    for (let i = 1; i <= L; i++) {
      const lift = Math.round(i * 0.55);
      const w = i === L || i === 1 ? 0 : i === 2 || i === L - 1 ? 1 : 2;
      for (let j = -w; j <= w; j++) cells.push([cx + side * (i + 1), cy - lift + j, j < 0 ? light : j > 0 ? dark : (i % 3 === 0 ? dark : base)]);
    }
    const key = (x, y) => `${x},${y}`;
    const set = new Set(cells.map(([x, y]) => key(x, y)));
    for (const [x, y] of cells) for (const [a, b] of [[1,0],[-1,0],[0,1],[0,-1]])
      if (!set.has(key(x + a, y + b)) && Math.abs(x + a - cx) > 1) cell(x + a, y + b, line);
    for (const [x, y, c] of cells) cell(x, y, c);
  }

  // ---------- mushrooms (pixel art, five species) ----------
  const FUNGI = {
    amanita:     { h: [10, 18], cap: [6, 9] },  // fly agaric: red cap, white warts, ring, bulb
    porcini:     { h: [7, 12],  cap: [7, 10] }, // bolete: brown cap, yellow pores, thick netted stem
    chanterelle: { h: [6, 10],  cap: [5, 7] },  // golden funnel with ridges and a wavy rim
    inkcap:      { h: [12, 20], cap: [4, 6] },  // shaggy ink cap: tall scaly bell, inky edge
    cluster:     { h: [6, 10],  cap: [4, 6] },  // honey fungus: a small cluster
  };
  const FUNGI_NAMES = Object.keys(FUNGI);

  function sproutMushroom(x) {
    if (mushrooms.some((m) => Math.abs(m.x - x) < 34)) return;
    const species = FUNGI_NAMES[Math.floor(rand(FUNGI_NAMES.length))], f = FUNGI[species];
    mushrooms.push({ x, species, h: 0, cap: 0, t: 0, seed: Math.floor(rand(1e6)),
      maxH: Math.round(rand(...f.h)), maxCap: Math.round(rand(...f.cap)) });
  }

  function mushroomSprite(species, stemH, capR, seed) {
    const key = `f|${species}|${stemH}|${capR}|${seed}`;
    if (spriteCache.has(key)) return spriteCache.get(key);
    const Wd = capR * 3 + 10, Ht = stemH + capR * 3 + 8, cx = Math.floor(Wd / 2), ground = Ht - 2;
    const g = Array.from({ length: Ht }, () => Array(Wd).fill(null));
    const set = (x, y, c) => { if (y >= 0 && y < Ht && x >= 0 && x < Wd) g[y][x] = c; };
    let r = seed || 1; const rnd = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    const tone3 = (x, ox, hw, [hi, base, lo]) => { const t = (x - ox) / Math.max(1, hw); return t < -0.34 ? hi : t > 0.34 ? lo : base; };

    function stem(ox, top, bottom, hwAt, cols) {
      for (let y = top; y <= bottom; y++) { const hw = hwAt(y); for (let x = ox - hw; x <= ox + hw; x++) set(x, y, tone3(x, ox, hw, cols)); }
    }
    function dome(ox, bottom, R, Hc, cols) {
      for (let y = bottom - Hc; y <= bottom; y++) for (let x = ox - R - 1; x <= ox + R + 1; x++) {
        const dx = (x - ox) / (R + 0.5), dy = (bottom - y) / (Hc + 0.5);
        if (dx * dx + dy * dy > 1) continue;
        const lit = -dx * 0.6 + dy * 0.8;
        set(x, y, lit > 0.6 ? cols[0] : lit < 0.1 || y === bottom ? cols[2] : cols[1]);
      }
    }
    const stemTop = ground - stemH;
    const WHITE = ["#fffaf0", "#efe6d2", "#c9bda3"];

    if (species === "amanita") {
      const hw = capR >= 5 ? 1 : 0;
      stem(cx, stemTop, ground, (y) => (y >= ground - 1 ? hw + 1 : hw), WHITE);
      if (capR >= 3) for (let x = cx - hw - 1; x <= cx + hw + 1; x++) set(x, stemTop + 2, x <= cx ? "#fffaf0" : "#d6cbb3"); // ring
      if (capR > 0) {
        const Hc = Math.round(capR * 0.75);
        for (let x = cx - capR + 1; x <= cx + capR - 1; x++) set(x, stemTop, x % 2 ? "#f1e6cf" : "#d8c9a8"); // gills
        dome(cx, stemTop - 1, capR, Hc, ["#ec7a5e", "#cc3d2a", "#8c261a"]);
        for (let k = 0; k < capR + 1; k++) { // white warts
          const x = Math.round(cx + (rnd() * 2 - 1) * (capR - 1)), y = Math.round(stemTop - 2 - rnd() * (Hc - 1));
          if (g[y]?.[x] && !String(g[y][x]).startsWith("#f")) { set(x, y, "#fbf3e6"); if (rnd() < 0.3) set(x + 1, y, "#e6dccb"); }
        }
      }
    } else if (species === "porcini") {
      const base = Math.max(1, Math.round(capR * 0.35));
      stem(cx, stemTop, ground, (y) => base + Math.round(((y - stemTop) / Math.max(1, stemH)) * capR * 0.25), ["#f3e7c8", "#dcc89e", "#b89e6e"]);
      for (let k = 0; k < stemH; k++) { const y = stemTop + 1 + Math.floor(rnd() * stemH), x = cx + Math.round((rnd() * 2 - 1) * base); if (g[y]?.[x]) set(x, y, "#c4ad7f"); } // net
      if (capR > 0) {
        for (let x = cx - capR; x <= cx + capR; x++) set(x, stemTop, x % 2 ? "#e2cd72" : "#cdb55a"); // pores
        dome(cx, stemTop - 1, capR + 1, Math.round(capR * 0.6), ["#b98052", "#8a5a34", "#5a361d"]);
      }
    } else if (species === "chanterelle") {
      stem(cx, stemTop, ground, () => 1, ["#f6c860", "#e19a32", "#b26c1e"]);
      if (capR > 0) {
        const Hc = Math.max(3, Math.round(capR * 1.2));
        for (let i = 0; i < Hc; i++) {
          const y = stemTop - i, hw = 1 + Math.round(Math.pow(i / (Hc - 1 || 1), 1.8) * (capR - 1)); // trumpet flare
          for (let x = cx - hw; x <= cx + hw; x++) {
            if (i === Hc - 1 && rnd() < 0.28 && Math.abs(x - cx) > 1) continue; // wavy rim
            const ridge = i < Hc - 1 && (x - cx) % 2 === 0 && x !== cx;
            set(x, y, ridge ? "#b26c1e" : tone3(x, cx, hw, ["#f6c860", "#e19a32", "#c37a24"]));
          }
        }
        for (let x = cx - capR + 2; x <= cx + capR - 2; x++) set(x, stemTop - Hc + 1, "#f9d989"); // the cup's top surface
      }
    } else if (species === "inkcap") {
      stem(cx, stemTop, ground, () => 0, WHITE);
      if (capR > 0) {
        const Hc = Math.round(capR * 2.2);
        for (let i = 0; i <= Hc; i++) {
          const t = i / Hc, hw = Math.max(0, Math.round(capR * 0.62 * Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.2)))));
          const y = stemTop - i;
          for (let x = cx - hw; x <= cx + hw; x++) {
            let c = tone3(x, cx, hw, ["#fffdf7", "#ece6da", "#c4baa8"]);
            if (i <= 1) c = i === 0 ? "#2f2a26" : "#5e554c";               // inky edge
            else if (rnd() < 0.18 && i < Hc - 1) c = "#a3967f";            // shaggy scales
            if (i === Hc && Math.abs(x - cx) <= 1) c = "#c9a77c";          // brown tip
            set(x, y, c);
          }
        }
      }
    } else { // honey fungus cluster
      const caps = [[-Math.round(capR * 0.9), 0.65], [0, 1], [Math.round(capR * 0.8), 0.8]];
      for (const [ox, k] of caps) {
        const top = ground - Math.round(stemH * k), R = Math.max(0, Math.round(capR * 0.55 * (0.8 + k * 0.3)));
        stem(cx + ox, top, ground, () => 0, ["#f1e2bd", "#d9c296", "#b49a6c"]);
        if (R > 0) { set(cx + ox, top, "#e6d6a8"); dome(cx + ox, top - 1, R, Math.max(1, Math.round(R * 0.7)), ["#e0aa62", "#c58b43", "#8f5f27"]); }
      }
    }

    // outline: each empty cell touching the shape takes a deep version of its neighbor's color
    const out = g.map((row) => row.slice());
    for (let y = 0; y < Ht; y++) for (let x = 0; x < Wd; x++) {
      if (g[y][x] || y > ground) continue;
      const n = [[0,1],[1,0],[-1,0],[0,-1]].map(([a, b]) => g[y + b]?.[x + a]).find(Boolean);
      if (n) out[y][x] = mix(n, -0.72);
    }
    const cv = document.createElement("canvas"); cv.width = Wd; cv.height = Ht;
    const c = cv.getContext("2d");
    out.forEach((row, y) => row.forEach((col, x) => { if (col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); } }));
    cv.groundRow = ground;
    spriteCache.set(key, cv);
    return cv;
  }

  function growMushrooms() {
    for (const m of mushrooms) {
      m.t++;
      if (m.t % 6) continue;
      if (m.h < m.maxH) m.h++;
      else if (m.cap < m.maxCap) m.cap++;
      else continue;
      const spr = mushroomSprite(m.species, m.h, m.cap, m.seed);
      ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
      const gx = Math.round(m.x / PX) - Math.floor(spr.width / 2), gy = Math.floor(groundY / PX) - spr.groundRow;
      ctx.drawImage(spr, gx * PX, gy * PX, spr.width * PX, spr.height * PX);
    }
    mushrooms = mushrooms.filter((m) => m.cap < m.maxCap || m.h < m.maxH || Math.random() > 0.003);
  }

  // ---------- atmosphere ----------
  function drawGround() {
    ctx.globalAlpha = 0.5; ctx.strokeStyle = "#3a2c1c"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, groundY + 0.5); ctx.lineTo(W, groundY + 0.5); ctx.stroke();
  }

  function drawSpores() {
    actx.clearRect(0, 0, W, H);
    for (const s of spores) {
      s.y -= s.v * speed; s.x += Math.sin((frame + s.r * 100) * 0.01) * 0.2;
      if (s.y < 0) { s.y = groundY; s.x = rand(W); }
      const gx = Math.floor(s.x / PX) * PX, gy = Math.floor(s.y / PX) * PX;
      actx.fillStyle = s.r > 1.1 ? "rgba(233,245,216,0.75)" : "rgba(233,245,216,0.45)";
      actx.fillRect(gx, gy, PX, PX);
    }
  }

  // Slowly let the old garden fade back into the dark so new growth can replace it.
  function fade() {
    ctx.globalAlpha = 0.035; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  }

  // ---------- loop ----------
  function step() {
    frame++;
    if (frame % 5 === 0) fade();
    growHyphae(); growPlants(); growMushrooms();
    drawGround();
    if (hyphae.length < 25 + Math.min(network, 300) / 6) hyphaSeed();
    if (plants.filter((p) => p.bloom < 1).length < 3 && Math.random() < 0.01 * speed && plants.length < 14) plantSeed();
  }

  // Fixed 60 steps/second whatever the screen's refresh rate (as in Frank Force's
  // "Stormy Window"), so growth looks the same on every display.
  let last = 0, buffer = 0;
  function loop(t = 0) {
    requestAnimationFrame(loop);
    buffer = Math.min(buffer + (t - last), 100);
    last = t;
    let drew = false;
    for (; buffer >= 1000 / 60; buffer -= 1000 / 60) {
      for (let i = 0; i < speed; i++) step();
      drew = true;
    }
    if (drew) drawSpores();
  }

  window.addEventListener("resize", () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 200); });
  resize();

  if (reduceMotion) {
    for (let i = 0; i < 700; i++) step(); // a grown, still garden
  } else {
    loop();
  }

  window.gardenBg = {
    setColors(colors) { if (colors?.length) flowerColors = [...colors, "#f2e6c9", "#e7a0b8"]; },
    setThinking(on) { speed = on ? 3 : 1; },
    // More people sharing = a denser, brighter network underground.
    setNetwork(n) { network = Number(n) || 0; },
  };
})();
