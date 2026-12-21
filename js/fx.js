/*
 * fx.js: one capped canvas particle pool for confetti, sparks, snow puffs, smoke,
 * falling ornaments and gifts. The canvas is only redrawn while something is alive.
 */
(function () {
  'use strict';
  const X = window.XMAS;
  const { rand, pick } = X.util;
  const canvas = document.getElementById('fx');
  const CAP = 520;
  const PARTY = ['#ff5a5f', '#ffd15c', '#59d98c', '#5cc8ff', '#ff9ff0', '#ffffff'];

  let ctx;
  let dirty = false;
  const live = [];

  /* Physics per type: gravity, drag per second, lifetime range in seconds */
  const TYPES = {
    confetti: { g: 420, drag: 1.7, life: [2.2, 3.8] },
    spark: { g: 60, drag: 2.2, life: [0.5, 1.1] },
    snow: { g: 330, drag: 1.4, life: [0.9, 1.7] },
    smoke: { g: -16, drag: 0.8, life: [2.4, 3.8] },
    ornament: { g: 1100, drag: 0.1, life: [3.2, 3.8], bounce: 0.5 },
    gift: { g: 420, drag: 0.5, life: [5, 6.5], bounce: 0.32 },
  };

  /* Soft glow sprites, one per colour, made on first use */
  const glows = new Map();
  function glow(color) {
    if (!glows.has(color)) {
      const c = document.createElement('canvas');
      c.width = 32;
      c.height = 32;
      const g = c.getContext('2d');
      const fill = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      fill.addColorStop(0, '#fff');
      fill.addColorStop(0.25, color);
      fill.addColorStop(1, `${color}00`); // fade within the hue; plain transparent leaves grey rims
      g.fillStyle = fill;
      g.fillRect(0, 0, 32, 32);
      glows.set(color, c);
    }
    return glows.get(color);
  }

  function spawn(type, x, y, o = {}) {
    if (live.length >= CAP) return;
    const t = TYPES[type];
    live.push({
      type, x, y,
      vx: 0,
      vy: 0,
      size: 4,
      color: '#ffffff',
      color2: '#ffffff',
      rot: rand(0, 6.28),
      vr: rand(-7, 7),
      floor: Infinity,
      age: 0,
      life: rand(t.life[0], t.life[1]),
      ...o,
    });
  }

  const DRAW = {
    confetti(p) {
      ctx.rotate(p.rot);
      ctx.scale(1, Math.cos(p.age * 9 + p.rot)); // tumbling
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
    },
    spark(p, k) {
      const s = p.size * (1 - k * 0.6);
      ctx.drawImage(glow(p.color), -s, -s, s * 2, s * 2);
    },
    snow(p) {
      ctx.drawImage(glow('#ffffff'), -p.size, -p.size, p.size * 2, p.size * 2);
    },
    smoke(p, k) {
      const s = p.size * (1 + k * 2.2);
      ctx.globalAlpha *= 0.55 * Math.min(1, k * 8);
      ctx.drawImage(glow('#dfe0f5'), -s, -s, s * 2, s * 2);
    },
    ornament(p) {
      ctx.rotate(p.rot);
      ctx.fillStyle = '#e9c46a';
      ctx.fillRect(-p.size * 0.25, -p.size * 1.25, p.size * 0.5, p.size * 0.4);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, 6.29);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.beginPath();
      ctx.arc(-p.size * 0.32, -p.size * 0.35, p.size * 0.26, 0, 6.29);
      ctx.fill();
    },
    gift(p) {
      const s = p.size;
      ctx.rotate(Math.sin(p.rot) * 0.5);
      ctx.fillStyle = p.color;
      ctx.fillRect(-s, -s * 0.8, s * 2, s * 1.7);
      ctx.fillStyle = p.color2;
      ctx.fillRect(-s * 0.22, -s * 0.8, s * 0.44, s * 1.7);
      ctx.fillRect(-s, -s * 0.12, s * 2, s * 0.36);
      ctx.strokeStyle = p.color2;
      ctx.lineWidth = s * 0.24;
      ctx.beginPath();
      ctx.ellipse(-s * 0.4, -s * 1.05, s * 0.4, s * 0.24, 0.4, 0, 6.29);
      ctx.ellipse(s * 0.4, -s * 1.05, s * 0.4, s * 0.24, -0.4, 0, 6.29);
      ctx.stroke();
    },
  };

  function update(dt) {
    if (!live.length && !dirty) return;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    dirty = live.length > 0;
    for (let i = live.length - 1; i >= 0; i -= 1) {
      const p = live[i];
      const t = TYPES[p.type];
      p.age += dt;
      if (p.age >= p.life || p.y > innerHeight + 80) {
        live[i] = live[live.length - 1];
        live.pop();
        continue;
      }
      const drag = Math.exp(-t.drag * dt);
      p.vy = (p.vy + t.g * dt) * drag;
      p.vx *= drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.y > p.floor && p.vy > 0) {
        p.y = p.floor;
        p.vy *= -(t.bounce || 0);
        p.vx *= 0.7;
        p.vr = p.vx / Math.max(p.size, 1); // rolls to a stop
        if (Math.abs(p.vy) < 40) p.vy = 0;
      }
      const k = p.age / p.life;
      ctx.save();
      ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      ctx.translate(p.x, p.y);
      DRAW[p.type](p, k);
      ctx.restore();
    }
  }

  /** Fewer particles when motion is reduced. */
  const amount = (n) => (X.motion.reduced ? Math.ceil(n / 5) : n);

  function ring(type, x, y, count, power, props) {
    for (let i = 0; i < amount(count); i += 1) {
      const a = rand(0, 6.28);
      const v = rand(0.25, 1) * power * (X.motion.reduced ? 0.4 : 1);
      spawn(type, x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, ...props() });
    }
  }

  X.fx = {
    PARTY,
    spawn,
    count: () => live.length,
    init() {
      X.onResize(() => { ctx = X.fitCanvas(canvas); });
      X.onFrame(update);
    },
    sparkle(x, y, count = 18, power = 240, colors = ['#ffd27a', '#fff3c4', '#ffb3c7']) {
      ring('spark', x, y, count, power, () => ({ size: rand(4, 9), color: pick(colors) }));
    },
    /** A fountain of paper, aimed upwards. */
    confetti(x, y, count = 60, power = 620, spread = 0.9) {
      for (let i = 0; i < amount(count); i += 1) {
        const a = -Math.PI / 2 + rand(-spread, spread);
        const v = rand(0.35, 1) * power;
        spawn('confetti', x, y, {
          vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: rand(7, 13), color: pick(PARTY),
        });
      }
    },
    puff(x, y, count = 10, power = 80) {
      ring('smoke', x, y, count, power, () => ({ size: rand(9, 17), vy: rand(-power, -10) }));
    },
    snowfall(x, y, width, count) {
      for (let i = 0; i < amount(count); i += 1) {
        spawn('snow', x + rand(-width / 2, width / 2), y + rand(-6, 6), {
          vx: rand(-50, 50), vy: rand(-60, 60), size: rand(3, 7),
        });
      }
    },
  };
}());
