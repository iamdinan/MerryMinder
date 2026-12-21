/*
 * santa.js: flies the sleigh and reindeer like a little train.
 *
 * The team shares one distance value. Each member sits a fixed distance behind the leader
 * and looks up its own place on the flight path, so when a loop is added to the path every
 * member goes round it in turn.
 */
(function () {
  'use strict';
  const X = window.XMAS;
  const { rand, clamp, pick } = X.util;
  const layer = document.getElementById('santa');
  const TAU = Math.PI * 2;

  const members = []; // { el, w, h, back }, leader first
  let reins;
  let scale = 1;
  let length = 0; // leader to sleigh
  let bandTop = 300;
  let altitude = 340; // eases towards aim, so a layout change never makes the team jump
  let aim = 340;

  let lead = 0; // distance flown by the leader
  let speed = 0;
  let boost = 0; // seconds of speed boost left
  let loop = null; // { at, r }
  let clicks = 0;
  let clickTimer = 0;
  let trail = 0;

  /* ---------- Flight path ---------- */
  const wave = (x) => altitude + Math.sin(x / 190) * 15 * scale;
  function pathAt(s) {
    if (loop && s > loop.at) {
      const around = TAU * loop.r;
      if (s < loop.at + around) {
        const a = (s - loop.at) / loop.r;
        return { x: loop.at + loop.r * Math.sin(a), y: wave(loop.at) - loop.r * (1 - Math.cos(a)), a: -a };
      }
      s -= around;
    }
    return { x: s, y: wave(s), a: Math.atan(Math.cos(s / 190) * (15 / 190) * scale) };
  }

  function layout() {
    scale = clamp(Math.min(innerWidth / 1150, innerHeight / 680), 0.56, 1.3);
    members.forEach((m, i) => {
      const isSleigh = i === members.length - 1;
      m.w = (isSleigh ? 170 : 120) * scale;
      m.h = (isSleigh ? 130 : 110) * scale;
      m.back = (isSleigh ? (i - 1) * 100 + 138 : i * 100) * scale;
      m.el.style.width = `${m.w}px`;
    });
    length = members[members.length - 1].back;
    // Fly in the gap just below the countdown block
    bandTop = document.getElementById('ui').getBoundingClientRect().bottom + 88 * scale;
    aim = clamp(aim, bandTop, bandTop + 30 * scale);
  }

  function newPass() {
    lead = -60 * scale;
    aim = bandTop + rand(0, 30) * scale;
    altitude = aim;
  }

  /* ---------- Frame ---------- */
  function update(dt, t) {
    const calm = X.motion.reduced;
    const sleigh = members[members.length - 1];
    const cruise = (calm ? 38 : 118) * Math.max(0.62, scale);

    // Hover is measured from the pointer, because the sleigh moves under a still cursor
    const p = X.pointer;
    const hovered = sleigh.pos && p.active
      && Math.hypot(p.x - sleigh.pos.x, p.y - sleigh.pos.y) < sleigh.w * 0.55;
    boost = Math.max(0, boost - dt);
    let target = cruise;
    if (loop) target = cruise * 2.7;
    else if (boost) target = cruise * (calm ? 1.5 : 4);
    else if (hovered) target = cruise * 0.22;
    speed += (target - speed) * Math.min(1, dt * 4);
    lead += speed * dt;
    if (!loop) altitude += (aim - altitude) * Math.min(1, dt * 2.5);

    if (loop && lead - length > loop.at + TAU * loop.r) {
      lead -= TAU * loop.r; // the whole team is round, so straighten the path again
      loop = null;
    }
    if (!loop && lead - length > innerWidth + 130 * scale) newPass();

    members.forEach((m, i) => {
      const at = pathAt(lead - m.back);
      const bob = calm ? 0 : Math.sin(t * 4.4 - i * 0.9);
      m.pos = { x: at.x, y: at.y + bob * 4.5 * scale, a: at.a + bob * 0.025 };
      m.el.style.transform = `translate3d(${m.pos.x - m.w / 2}px, ${m.pos.y - m.h / 2}px, 0) rotate(${m.pos.a}rad)`;
    });
    drawReins();
    emitTrail(dt, sleigh, calm);
  }

  /** A point given in a member's own art units, in viewport pixels. */
  function pointOn(m, dx, dy) {
    const c = Math.cos(m.pos.a);
    const s = Math.sin(m.pos.a);
    return { x: m.pos.x + (dx * c - dy * s) * scale, y: m.pos.y + (dx * s + dy * c) * scale };
  }

  function drawReins() {
    const from = pointOn(members[members.length - 1], 66, 2);
    let d = `M${from.x} ${from.y}`;
    for (let i = members.length - 2; i >= 0; i -= 1) {
      const to = pointOn(members[i], -10, 5);
      d += `L${to.x} ${to.y}`;
    }
    reins.setAttribute('d', d);
  }

  function emitTrail(dt, sleigh, calm) {
    trail += dt * (calm ? 5 : 34 + speed * 0.09);
    while (trail > 1) {
      trail -= 1;
      if (sleigh.pos.x < -80 || sleigh.pos.x > innerWidth + 120) continue;
      const at = pointOn(sleigh, -78 + rand(-8, 8), 34 + rand(-16, 16));
      X.fx.spawn('spark', at.x, at.y, {
        vx: rand(-40, 10), vy: rand(-18, 24), size: rand(3, 8) * Math.max(0.8, scale),
        color: pick(['#ffd27a', '#fff3c4', '#ffb3c7', '#bfe3ff']), life: rand(0.8, 1.9),
      });
    }
  }

  /* ---------- Clicks ---------- */
  function trick() {
    if (loop) return;
    const r = Math.min(100 * scale, (altitude - 60) / 2);
    const fits = lead + 20 + r < innerWidth - 10 && lead > r;
    if (fits && !X.motion.reduced) loop = { at: lead + 20, r };
    else boost = 1.5;
  }

  function giftRain() {
    const colors = [['#d63a4c', '#ffe08a'], ['#2f7fc4', '#ffffff'], ['#2a8f74', '#ff9a9f'], ['#8759c9', '#ffd27a']];
    const total = X.motion.reduced ? 12 : 56;
    for (let i = 0; i < total; i += 1) {
      setTimeout(() => {
        const [color, color2] = pick(colors);
        X.fx.spawn('gift', rand(20, innerWidth - 20), -30, {
          vx: rand(-30, 30), vy: rand(40, 200), vr: rand(-3, 3), size: rand(11, 19), color, color2, floor: innerHeight - rand(24, 90),
        });
      }, i * 75);
    }
    X.sound.play('tune');
  }

  function onSantaClick(el) {
    clicks += 1;
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => { clicks = 0; }, 8000);
    const secret = clicks === 5;
    X.bubble.say('santa', secret ? 'Gifts for everyone!' : 'Ho ho ho!', () => ({
      x: members[members.length - 1].pos.x, y: members[members.length - 1].pos.y - 62 * scale,
    }), 2200);
    X.sound.play('hoho');
    X.sound.play('whoosh');
    X.play(el.querySelector('.santa-arm'),
      [0, -34, 12, -34, 12, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 1200, easing: 'ease-in-out' });
    trick();
    if (secret) { clicks = 0; giftRain(); }
  }

  X.santa = {
    init() {
      layer.innerHTML = '<svg class="reins" aria-hidden="true"><path/></svg>';
      reins = layer.querySelector('path');
      ['Rudolph', 'Dasher', 'Comet', 'Blitzen'].forEach((name) => members.push({ el: X.reindeer.create(name) }));
      const el = document.createElement('div');
      el.className = 'flyer sleigh';
      el.innerHTML = X.art.sleigh();
      members.push({ el });
      members.forEach((m) => layer.append(m.el));
      X.interactive(el.querySelector('.hit'), { label: 'Santa in his sleigh', onClick: () => onSantaClick(el) });

      X.onResize(layout);
      newPass();
      // Already arriving when the page opens; further in when it flies slowly
      lead = X.motion.reduced ? innerWidth * 0.55 : innerWidth * 0.22;
      // The block changes height as cards render, fonts load and Christmas arrives
      new ResizeObserver(layout).observe(document.getElementById('ui'));
      X.onFrame(update);
    },
    /** For tests. */
    state: () => ({ lead, speed, loop: !!loop, boost, members: members.map((m) => ({ ...m.pos })) }),
  };
}());
