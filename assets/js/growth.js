/* Hero background: organic filaments that grow up from the soil line, branch, glow at the tips,
   hold for a moment and fade, with drifting pollen motes. Echoes the Lichen site's particles,
   but grows rather than floats.

   Performance: each filament is redrawn from its point list every frame (tens of strokes, not
   thousands), DPR is capped at 2, and the loop stops when the hero is off-screen or the tab is
   hidden. With prefers-reduced-motion it renders one fully-grown still frame. */
(() => {
  const canvas = document.getElementById('growth-canvas');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const hero = canvas.parentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const LEAF = [95, 168, 58];
  const SOFT = [159, 209, 122];
  const SUN  = [247, 195, 92];

  let W = 0, H = 0, dpr = 1;
  let filaments = [];
  let motes = [];
  let running = false;
  let rafId = 0;
  const pointer = { x: -9999, y: -9999 };

  const rand = (a, b) => a + Math.random() * (b - a);
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  function targetCount() {
    return Math.max(7, Math.min(22, Math.round(W / 70)));
  }

  function makeFilament(x, y, angle, gen = 0, maxLen) {
    return {
      pts: [[x, y]],
      angle,
      curl: rand(-0.012, 0.012),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.9, 1.6) * (gen ? 0.85 : 1),
      step: 0,
      maxSteps: maxLen ?? Math.round(rand(H * 0.22, H * 0.55) / 2.2),
      width: gen === 0 ? rand(1.3, 2.1) : Math.max(0.6, 1.6 - gen * 0.45),
      gen,
      color: Math.random() < 0.25 ? SOFT : LEAF,
      state: 'grow',   // grow → hold → fade
      hold: rand(160, 420),
      alpha: 1,
      children: 0,
    };
  }

  function spawnRoot() {
    // Mostly rising from the bottom edge, a few creeping in from the sides.
    const r = Math.random();
    if (r < 0.8) return makeFilament(rand(0, W), H + 4, -Math.PI / 2 + rand(-0.45, 0.45));
    if (r < 0.9) return makeFilament(-4, rand(H * 0.5, H), rand(-0.9, -0.3));
    return makeFilament(W + 4, rand(H * 0.5, H), Math.PI + rand(0.3, 0.9));
  }

  function makeMote() {
    return {
      x: rand(0, W), y: rand(0, H),
      r: rand(0.6, 2.0),
      vy: rand(-0.25, -0.08), vx: rand(-0.08, 0.08),
      tw: rand(0, Math.PI * 2), tws: rand(0.01, 0.035),
      hue: Math.random() < 0.7 ? SUN : SOFT,
    };
  }

  function resize() {
    const rect = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    filaments = [];
    motes = Array.from({ length: Math.round((W * H) / 26000) }, makeMote);
    for (let i = 0; i < targetCount(); i++) {
      const f = spawnRoot();
      // Stagger: some start part-grown so the first frame isn't empty.
      const pre = Math.floor(rand(0, f.maxSteps * 0.6));
      for (let s = 0; s < pre; s++) growStep(f, true);
      filaments.push(f);
    }
  }

  function growStep(f, silent) {
    const last = f.pts[f.pts.length - 1];
    f.phase += 0.06;
    f.angle += f.curl + Math.sin(f.phase) * 0.018;
    // Gentle upward bias so filaments climb rather than wander off.
    f.angle += (-Math.PI / 2 - f.angle) * 0.004;

    // Lean away from the pointer, like growth shying from a touch.
    if (!silent) {
      const dx = last[0] - pointer.x, dy = last[1] - pointer.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 140 * 140) f.angle += (Math.atan2(dy, dx) - f.angle) * 0.03;
    }

    const step = 2.2 * f.speed;
    f.pts.push([last[0] + Math.cos(f.angle) * step, last[1] + Math.sin(f.angle) * step]);
    f.step++;

    // Branch.
    if (f.gen < 3 && f.children < 3 && f.step > 12 && Math.random() < 0.018 - f.gen * 0.004) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const child = makeFilament(
        last[0], last[1],
        f.angle + side * rand(0.45, 0.9),
        f.gen + 1,
        Math.round((f.maxSteps - f.step) * rand(0.35, 0.7)),
      );
      child.color = f.color;
      child.hold = f.hold + rand(-40, 40);
      f.children++;
      filaments.push(child);
    }

    if (f.step >= f.maxSteps || last[1] < -20 || last[0] < -40 || last[0] > W + 40) f.state = 'hold';
  }

  function update() {
    for (const f of filaments) {
      if (f.state === 'grow') growStep(f, false);
      else if (f.state === 'hold') { if (--f.hold <= 0) f.state = 'fade'; }
      else f.alpha -= 0.006;
    }
    filaments = filaments.filter(f => f.alpha > 0);
    const roots = filaments.reduce((n, f) => n + (f.gen === 0 && f.state !== 'fade' ? 1 : 0), 0);
    if (roots < targetCount() && Math.random() < 0.06) filaments.push(spawnRoot());

    for (const m of motes) {
      m.y += m.vy; m.x += m.vx + Math.sin(m.tw) * 0.15; m.tw += m.tws;
      const dx = m.x - pointer.x, dy = m.y - pointer.y, d2 = dx * dx + dy * dy;
      if (d2 < 110 * 110) { const d = Math.sqrt(d2) || 1; m.x += (dx / d) * 0.9; m.y += (dy / d) * 0.9; }
      if (m.y < -10) { m.y = H + 10; m.x = rand(0, W); }
      if (m.x < -10) m.x = W + 10; else if (m.x > W + 10) m.x = -10;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const f of filaments) {
      const pts = f.pts;
      if (pts.length < 2) continue;
      // Fade the filament towards the soil so it reads as emerging from depth.
      const a = f.alpha * (f.gen === 0 ? 0.42 : 0.36);
      ctx.strokeStyle = rgba(f.color, a);
      ctx.lineWidth = f.width;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
      ctx.stroke();

      // Glowing tip while growing; a small bud once grown.
      const tip = pts[pts.length - 1];
      const tipA = f.state === 'grow' ? 0.9 : 0.45 * f.alpha;
      const g = ctx.createRadialGradient(tip[0], tip[1], 0, tip[0], tip[1], f.state === 'grow' ? 9 : 5);
      g.addColorStop(0, rgba(SUN, tipA));
      g.addColorStop(1, rgba(SUN, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(tip[0], tip[1], f.state === 'grow' ? 9 : 5, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const m of motes) {
      ctx.fillStyle = rgba(m.hue, 0.25 + Math.sin(m.tw) * 0.2);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop() {
    update();
    draw();
    rafId = requestAnimationFrame(loop);
  }
  function start() { if (!running && !reduced) { running = true; rafId = requestAnimationFrame(loop); } }
  function stop()  { running = false; cancelAnimationFrame(rafId); }

  resize();
  if (reduced) {
    // One still frame with every filament fully grown.
    for (const f of filaments) while (f.state === 'grow') growStep(f, true);
    draw();
  } else {
    start();
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // Ignore height-only jitter from mobile toolbars showing/hiding.
      const r = hero.getBoundingClientRect();
      if (Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 120) return;
      resize();
      if (reduced) { for (const f of filaments) while (f.state === 'grow') growStep(f, true); draw(); }
    }, 150);
  });

  // Pointer interaction + the sun glow that follows the cursor (CSS vars on the hero).
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    hero.style.setProperty('--mx', (0.5 + (pointer.x / W - 0.5) * 0.5).toFixed(3));
    hero.style.setProperty('--my', (0.15 + (pointer.y / H) * 0.25).toFixed(3));
  });
  hero.addEventListener('pointerleave', () => {
    pointer.x = pointer.y = -9999;
    hero.style.removeProperty('--mx');
    hero.style.removeProperty('--my');
  });

  // Only animate while visible.
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !document.hidden) start(); else stop();
  }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (hero.getBoundingClientRect().bottom > 0) start();
  });
})();
