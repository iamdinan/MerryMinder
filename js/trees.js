/*
 * trees.js: shake on click, shedding snow and dropping a few ornaments. Hover speeds up the lights (CSS).
 */
(function () {
  'use strict';
  const X = window.XMAS;
  const { rand } = X.util;

  function dropOrnament(ornament, floor) {
    const { x, y, r } = X.center(ornament);
    X.fx.spawn('ornament', x, y, {
      vx: rand(-90, 90), vy: rand(-240, -120), size: r.width / 2, color: ornament.dataset.color, floor,
    });
    ornament.classList.add('is-gone');
    setTimeout(() => {
      ornament.classList.remove('is-gone');
      X.play(ornament, [{ transform: 'scale(0)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 480, easing: 'ease-out' });
    }, rand(5000, 8000));
  }

  function shake(hit) {
    const box = hit.getBoundingClientRect();
    X.sound.play('rustle');
    X.play(hit.querySelector('.sway'),
      [0, -5, 5, -4, 3.4, -2, 1.2, 0].map((a) => ({ transform: `rotate(${a}deg)` })),
      { duration: 950, easing: 'ease-in-out' });

    // Snow slides off each layer of branches and grows back slowly
    [0.36, 0.58, 0.8].forEach((level, i) => {
      X.fx.snowfall(box.left + box.width / 2, box.top + box.height * level, box.width * (0.45 + i * 0.25), 14 + i * 5);
    });
    hit.classList.add('is-bare');
    clearTimeout(hit.regrow);
    hit.regrow = setTimeout(() => hit.classList.remove('is-bare'), 900);

    const ornaments = [...hit.querySelectorAll('.ornament:not(.is-gone)')];
    ornaments.forEach((o) => {
      X.play(o, [0, 26, -22, 16, -9, 0].map((a) => ({ transform: `rotate(${a * rand(0.7, 1.2)}deg)` })),
        { duration: rand(900, 1300), easing: 'ease-in-out' });
    });
    const falling = Math.min(ornaments.length, Math.floor(rand(1, 4)));
    for (let i = 0; i < falling; i += 1) {
      const [o] = ornaments.splice(Math.floor(Math.random() * ornaments.length), 1);
      dropOrnament(o, box.bottom + rand(-4, 12));
    }
  }

  X.trees = {
    init() {
      document.querySelectorAll('.tree .hit').forEach((hit) => {
        X.interactive(hit, { label: 'Christmas tree, shake it', onClick: () => shake(hit) });
      });
    },
  };
}());
