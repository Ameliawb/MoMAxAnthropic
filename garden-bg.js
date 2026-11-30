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

  function growHyphae() {
    ctx.lineCap = "round";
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

      ctx.globalAlpha = 0.38;
      ctx.strokeStyle = h.gen % 3 === 2 ? "#cfe3c4" : "#ece3cb";
      ctx.lineWidth = h.w;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(h.x, h.y); ctx.stroke();

      if (Math.random() < 0.014 && hyphae.length < 420) {
        hyphaSeed(h.x, h.y, h.a + (Math.random() < 0.5 ? -1 : 1) * rand(0.4, 1.1), h.gen + 1);
      }
      // Glowing nodes where hyphae meet.
      if (Math.random() < 0.0015 + Math.min(network, 300) * 0.00002) {
        const g = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, 7);
        g.addColorStop(0, "rgba(214,255,200,0.9)"); g.addColorStop(1, "rgba(214,255,200,0)");
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.x, h.y, 7, 0, TAU); ctx.fill();
      }
      if (h.life <= 0 || h.x < -10 || h.x > W + 10 || h.y > H + 10) hyphae.splice(i, 1);
    }
  }

  // ---------- plants ----------
  function plantSeed(x = rand(W * 0.02, W * 0.98)) {
    const height = rand(H * 0.12, H * 0.34);
    plants.push({
      x, y: groundY, a: -Math.PI / 2 + rand(-0.15, 0.15), len: 0, height,
      w: rand(1.6, 2.6), nextLeaf: rand(14, 24), side: Math.random() < 0.5 ? 1 : -1,
      color: flowerColors[Math.floor(rand(flowerColors.length))], bloom: 0, petals: Math.floor(rand(5, 8)),
      leafColor: ["#3f7d52", "#58935f", "#6aa86d"][Math.floor(rand(3))],
    });
    // Roots join the mycelium network.
    hyphaSeed(x, groundY + 2, Math.PI / 2 + rand(-0.4, 0.4), 0);
  }

  function growPlants() {
    for (const p of plants) {
      if (p.len < p.height) {
        const px = p.x, py = p.y;
        p.a += rand(-0.05, 0.05) + (-Math.PI / 2 - p.a) * 0.04; // sway, but keep reaching up
        p.x += Math.cos(p.a) * 1.3; p.y += Math.sin(p.a) * 1.3; p.len += 1.3;
        const t = 1 - p.len / p.height;
        ctx.globalAlpha = 1; ctx.strokeStyle = "#4c8a58"; ctx.lineWidth = 0.6 + p.w * t;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(p.x, p.y); ctx.stroke();
        if (p.len > p.nextLeaf) { leaf(p.x, p.y, p.a + p.side * 1.0, 6 + 10 * t, p.leafColor); p.side *= -1; p.nextLeaf += rand(14, 26); }
      } else if (p.bloom < 1) {
        p.bloom = Math.min(1, p.bloom + 0.02);
        flower(p.x, p.y, p.bloom, p.color, p.petals);
      }
    }
    plants = plants.filter((p) => p.bloom < 1 || Math.random() > 0.002);
  }

  function leaf(x, y, a, size, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.globalAlpha = 0.9; ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(size * 0.5, -size * 0.45, size, 0);
    ctx.quadraticCurveTo(size * 0.5, size * 0.45, 0, 0); ctx.fill();
    ctx.restore();
  }

  function flower(x, y, b, color, n) {
    const r = 7 * b;
    ctx.globalAlpha = 0.85; ctx.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.75, r * 0.45, a, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.fillStyle = "#f6e7b0";
    ctx.beginPath(); ctx.arc(x, y, 2.4 * b, 0, TAU); ctx.fill();
  }

  // ---------- mushrooms ----------
  function sproutMushroom(x) {
    if (mushrooms.some((m) => Math.abs(m.x - x) < 26)) return;
    mushrooms.push({
      x, h: 0, maxH: rand(16, 40), cap: 0, maxCap: rand(9, 18),
      color: ["#d9b38c", "#c46a4a", "#ede0c8", "#9c7bd6"][Math.floor(rand(4))], lean: rand(-0.12, 0.12),
    });
  }

  function growMushrooms() {
    for (const m of mushrooms) {
      if (m.h < m.maxH) m.h += 0.35;
      else if (m.cap < m.maxCap) m.cap += 0.25;
      else continue;
      const top = groundY - m.h, tx = m.x + m.lean * m.h;
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#efe6d2"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(m.x, groundY); ctx.lineTo(tx, top); ctx.stroke();
      if (m.cap > 0) {
        ctx.fillStyle = m.color;
        ctx.beginPath(); ctx.ellipse(tx, top, m.cap, m.cap * 0.6, 0, Math.PI, TAU); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(tx + (i - 1) * m.cap * 0.45, top - m.cap * 0.3, m.cap * 0.09, 0, TAU); ctx.fill(); }
      }
    }
    mushrooms = mushrooms.filter((m) => m.cap < m.maxCap || Math.random() > 0.003);
  }

  // ---------- atmosphere ----------
  function drawGround() {
    ctx.globalAlpha = 0.5; ctx.strokeStyle = "#3a2c1c"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, groundY + 0.5); ctx.lineTo(W, groundY + 0.5); ctx.stroke();
  }

  function drawSpores() {
    actx.clearRect(0, 0, W, H);
    actx.fillStyle = "rgba(233,245,216,0.55)";
    for (const s of spores) {
      s.y -= s.v * speed; s.x += Math.sin((frame + s.r * 100) * 0.01) * 0.2;
      if (s.y < 0) { s.y = groundY; s.x = rand(W); }
      actx.beginPath(); actx.arc(s.x, s.y, s.r, 0, TAU); actx.fill();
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
