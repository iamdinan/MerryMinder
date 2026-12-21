/*
 * snow.js: the canvas snowfall, the way it reacts to the cursor, and the drift on the ground.
 *
 * Each flake has a depth z (0 far, 1 near) that scales size, speed, opacity and how hard the
 * cursor pushes it. Pushes go into a separate velocity (ex, ey) that decays, so flakes ease
 * back into their normal fall.
 */
(function () {
  'use strict';
  const X = window.XMAS;
  const { rand, clamp, lerp } = X.util;
  const canvas = document.getElementById('snow');

  const MIN_FLAKES = 150;
  const MAX_FLAKES = 250;
  const CALM_FLAKES = 70; // reduced motion
  const HARD_CAP = 420; // includes temporary flakes from bursts
  const REACH = 130; // cursor radius
  const COL = 8; // width of one column of the drift, in px
  const MAX_DRIFT = 46;

  let ctx;
  let W = 0;
  let H = 0;
  let flakes = [];
  let drift = new Float32Array(0);
  let gustWind = 0;

  /* ---------- Sprites, drawn once ---------- */
  function sprite(size, draw) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    draw(c.getContext('2d'), size / 2);
    return c;
  }
  const soft = sprite(32, (g, r) => {
    const fill = g.createRadialGradient(r, r, 0, r, r, r);
    fill.addColorStop(0, 'rgba(255,255,255,1)');
    fill.addColorStop(0.45, 'rgba(255,255,255,.85)');
    fill.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fill;
    g.fillRect(0, 0, r * 2, r * 2);
  });
  const crystal = sprite(64, (g, r) => {
    g.translate(r, r);
    g.strokeStyle = '#fff';
    g.lineWidth = 4;
    g.lineCap = 'round';
    for (let i = 0; i < 6; i += 1) {
      g.beginPath();
      g.moveTo(0, 0); g.lineTo(0, -27);
      g.moveTo(-7, -23); g.lineTo(0, -16); g.lineTo(7, -23);
      g.stroke();
      g.rotate(Math.PI / 3);
    }
  });

  /* ---------- Flakes ---------- */
  function makeFlake(x, y, extra) {
    const z = Math.pow(Math.random(), 1.5);
    return {
      x, y, z, extra,
      r: 1 + z * 3.4 + rand(0, 0.8),
      vy: 20 + z * 58 + rand(-5, 8),
      alpha: 0.4 + z * 0.55,
      amp: rand(6, 22) * (0.5 + z),
      freq: rand(0.4, 1.3),
      phase: rand(0, 6.28),
      spin: rand(-0.8, 0.8),
      crystal: z > 0.62,
      ex: 0,
      ey: 0,
    };
  }
  const fromTop = (extra) => makeFlake(rand(-20, W + 20), rand(-60, -8), extra);

  const targetCount = () => (X.motion.reduced
    ? CALM_FLAKES
    : Math.round(clamp((W * H) / 4600, MIN_FLAKES, MAX_FLAKES)));

  function fillFlakes() {
    const want = targetCount();
    flakes = flakes.filter((f) => !f.extra).slice(0, want);
    while (flakes.length < want) flakes.push(makeFlake(rand(0, W), rand(0, H), false));
  }

  /* ---------- The drift on the ground ---------- */
  const baseHeight = (x) => 15 + 6 * Math.sin(x / 170 + 1) + 3 * Math.sin(x / 61);
  const columnAt = (x) => clamp(Math.round(x / COL), 0, drift.length - 1);
  const surfaceY = (x) => H - baseHeight(x) - drift[columnAt(x)];

  function deposit(x, r) {
    const c = columnAt(x);
    for (let i = -3; i <= 3; i += 1) {
      const k = c + i;
      if (k < 0 || k >= drift.length) continue;
      const room = 1 - drift[k] / MAX_DRIFT; // slows as it fills, so it never hits a hard stop
      drift[k] += r * 0.7 * (1 - Math.abs(i) / 4) * Math.max(0, room);
    }
  }

  /** Loose snow slides sideways until the surface is smooth. */
  function settle(dt) {
    const k = Math.min(0.25, dt * 2.2);
    for (let i = 1; i < drift.length; i += 1) {
      const flow = (drift[i - 1] - drift[i]) * k * 0.5;
      drift[i - 1] -= flow;
      drift[i] += flow;
    }
  }

  function drawDrift() {
    const top = H - 15 - 9 - MAX_DRIFT;
    const fill = ctx.createLinearGradient(0, top, 0, H);
    fill.addColorStop(0, '#ffffff');
    fill.addColorStop(1, '#cdd5ff');
    ctx.globalAlpha = 1;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let i = 0; i < drift.length; i += 1) ctx.lineTo(i * COL, H - baseHeight(i * COL) - drift[i]);
    ctx.lineTo(W, H);
    ctx.fill();
  }

  /* ---------- Frame ---------- */
  function update(dt, t) {
    const calm = X.motion.reduced;
    const speed = calm ? 0.45 : 1;
    const wind = (Math.sin(t * 0.13) * 11 + Math.sin(t * 0.37) * 6) * speed + gustWind;
    gustWind *= Math.exp(-dt * 0.9);
    const damping = Math.exp(-dt * 2.4);
    const p = X.pointer;

    for (let i = flakes.length - 1; i >= 0; i -= 1) {
      const f = flakes[i];

      if (p.active) {
        const dx = f.x - p.x;
        const dy = f.y - p.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < REACH * REACH && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const near = 1 - d / REACH;
          const push = near * near * (calm ? 260 : 1500) * (0.35 + f.z) * dt;
          // Mostly outwards, partly sideways, which makes the swirl
          f.ex += (dx / d) * push - (dy / d) * push * 0.75;
          f.ey += (dy / d) * push + (dx / d) * push * 0.75;
        }
      }
      f.ex *= damping;
      f.ey *= damping;
      const sway = Math.cos(t * f.freq + f.phase) * f.amp * speed;
      f.x += (wind * (0.3 + f.z) + sway + f.ex) * dt;
      f.y += (f.vy * speed + f.ey) * dt;

      if (f.x < -30) f.x += W + 60;
      else if (f.x > W + 30) f.x -= W + 60;

      // Near flakes land on the drift; far ones vanish higher up, on the hills behind
      const near = clamp(f.z / 0.35, 0, 1);
      const ground = lerp(H * 0.8, surfaceY(f.x), near);
      if (f.y >= ground && f.vy + f.ey > 0) {
        if (near === 1) deposit(f.x, f.r);
        if (f.extra) flakes.splice(i, 1);
        else flakes[i] = fromTop(false);
      }
    }
    settle(dt);
    draw(t);
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    drawDrift();
    for (const f of flakes) {
      ctx.globalAlpha = f.alpha;
      if (f.crystal) {
        const s = f.r * 1.75;
        const a = t * f.spin + f.phase;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(a);
        ctx.drawImage(crystal, -s, -s, s * 2, s * 2);
        ctx.restore();
      } else {
        const s = f.r * 1.35;
        ctx.drawImage(soft, f.x - s, f.y - s, s * 2, s * 2);
      }
    }
    ctx.globalAlpha = 1;
  }

  function resize() {
    const old = drift;
    W = innerWidth;
    H = innerHeight;
    ctx = X.fitCanvas(canvas);
    drift = new Float32Array(Math.ceil(W / COL) + 1);
    for (let i = 0; i < drift.length && old.length; i += 1) {
      drift[i] = old[Math.floor((i / drift.length) * old.length)]; // keep the snow that already fell
    }
    fillFlakes();
  }

  /** Add temporary flakes thrown outwards from a point. */
  function burst(x, y, count, power) {
    const n = Math.min(X.motion.reduced ? Math.ceil(count / 4) : count, HARD_CAP - flakes.length);
    for (let i = 0; i < n; i += 1) {
      const f = makeFlake(x + rand(-8, 8), y + rand(-8, 8), true);
      const a = rand(0, 6.28);
      const v = rand(0.2, 1) * power;
      f.ex = Math.cos(a) * v;
      f.ey = Math.sin(a) * v - power * 0.25;
      flakes.push(f);
    }
  }

  X.snow = {
    init() {
      X.onResize(resize);
      X.onFrame(update);
      X.motion.onChange(fillFlakes);
    },
    burst,

    /** A gust at a point: a shockwave, a puff of new flakes, some wind, and a dent in the drift. */
    gust(x, y) {
      const strength = X.motion.reduced ? 0.25 : 1;
      const radius = 280;
      for (const f of flakes) {
        const dx = f.x - x;
        const dy = f.y - y;
        const d = Math.hypot(dx, dy) || 1;
        if (d > radius) continue;
        const k = (1 - d / radius) * 620 * strength * (0.4 + f.z);
        f.ex += (dx / d) * k;
        f.ey += (dy / d) * k;
      }
      gustWind = clamp(gustWind + (x < W / 2 ? 1 : -1) * 130 * strength, -200, 200);
      burst(x, y, 26, 330);

      const depth = surfaceY(x);
      if (y > depth - 30) {
        const c = columnAt(x);
        let lifted = 0;
        for (let i = -9; i <= 9; i += 1) {
          if (c + i < 0 || c + i >= drift.length) continue;
          const take = drift[c + i] * 0.75 * Math.cos((i / 10) * (Math.PI / 2));
          drift[c + i] -= take;
          lifted += take;
        }
        burst(x, depth - 6, Math.min(40, Math.round(lifted / 5)), 300);
      }
    },

    /** Heavy snowfall from the top edge. */
    storm(count) {
      const n = Math.min(X.motion.reduced ? Math.ceil(count / 5) : count, HARD_CAP - flakes.length);
      for (let i = 0; i < n; i += 1) {
        const f = fromTop(true);
        f.y = rand(-H * 0.6, -10);
        flakes.push(f);
      }
    },

    /** For tests. */
    stats: () => ({
      count: flakes.length,
      drift: Math.max(...drift),
      disturbed: flakes.filter((f) => Math.hypot(f.ex, f.ey) > 20).length,
    }),
  };
}());
