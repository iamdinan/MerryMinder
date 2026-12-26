/*
 * lights.js: the string of warm bulbs along the top, and the blinking for it and the trees.
 * Each bulb swings when clicked and, with sound on, rings a note.
 */
(function () {
  'use strict';
  const X = window.XMAS;
  const root = document.getElementById('lights');
  const COLORS = ['#ffcf6b', '#ff6b61', '#ffcf6b', '#6fdc9a', '#ffcf6b', '#6cc4ff'];

  /** Rebuilt on resize: swags of a fixed rough width, with bulbs spaced along each curve. */
  function build() {
    const width = innerWidth;
    const height = root.clientHeight;
    const swags = Math.max(2, Math.round(width / 300));
    const span = width / swags;
    const perSwag = Math.max(5, Math.round(span / 46));
    const top = 4;
    const droop = height * 0.46;
    let wire = `M0 ${top}`;
    let bulbs = '';
    for (let s = 0; s < swags; s += 1) {
      const x0 = s * span;
      wire += `Q${x0 + span / 2} ${top + droop * 2} ${x0 + span} ${top}`;
      for (let b = 0; b < perSwag; b += 1) {
        const k = (b + 0.5) / perSwag;
        const x = x0 + span * k;
        const y = top + droop * 4 * k * (1 - k);
        const i = s * perSwag + b;
        bulbs += `
          <g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((k - 0.5) * -34).toFixed(1)})"><g data-interactive class="string-bulb blink-${i % 3}" data-i="${i}" fill="${COLORS[i % COLORS.length]}">
            <circle cy="12" r="17" opacity=".16"/><circle cy="12" r="10.5" opacity=".25"/>
            <path d="M-3.5-1h7v5h-7z" fill="#2c3a35"/><path d="M-3.5 4h7q3 5 2 9-2 6-5.5 8-3.5-2-5.5-8-1-4 2-9z"/><path d="M-1.5 8q-2 4 0 8" stroke="#fff" stroke-width="1.5" fill="none" opacity=".7"/>
          </g></g>`;
      }
    }
    root.innerHTML = `<svg width="${width}" height="${height + 24}"><path d="${wire}" fill="none" stroke="#1d2b33" stroke-width="3"/>${bulbs}</svg>`;
  }

  /** The clicked bulb swings hardest and the swing runs along the wire. */
  function ring(bulb) {
    const index = Number(bulb.dataset.i);
    root.querySelectorAll('.string-bulb').forEach((el) => {
      const away = Math.abs(Number(el.dataset.i) - index);
      if (away > 5) return;
      const force = 1 - away / 6;
      X.play(el, [0, 38, -30, 20, -10, 0].map((a) => ({ transform: `rotate(${a * force}deg)`, opacity: 1 })),
        { duration: 1000, delay: away * 70, easing: 'ease-in-out' });
    });
    const { x, y } = X.center(bulb);
    X.fx.sparkle(x, y, 8, 130, [bulb.getAttribute('fill')]);
    X.sound.play('chime', index);
  }

  /* ---------- Blinking, for this string and the trees ----------
   * A running CSS animation inside an SVG costs style and paint work on every frame.
   * Stepping a data attribute instead costs something only when a bulb changes. */
  const SLOW = 0.8;
  const FAST = 0.25;
  const strings = [];

  function blink(dt) {
    if (X.motion.reduced) return;
    for (const s of strings) {
      s.wait -= dt;
      if (s.wait > 0) continue;
      s.wait = s.hit && s.hit.classList.contains('is-hover') ? FAST : SLOW;
      s.phase = (s.phase + 1) % 3;
      s.el.dataset.dim = s.phase;
    }
  }

  function addString(el, hit) {
    const s = { el, hit, phase: strings.length % 3, wait: Math.random() * SLOW };
    if (hit) hit.addEventListener('pointerenter', () => { s.wait = 0; }); // react at once
    strings.push(s);
  }

  X.lights = {
    init() {
      addString(root);
      document.querySelectorAll('.tree').forEach((tree) => addString(tree, tree.querySelector('.hit')));
      X.onFrame(blink);
      X.onResize(build);
      root.addEventListener('click', (e) => {
        const bulb = e.target.closest('.string-bulb');
        if (bulb) ring(bulb);
      });
    },
  };
}());
