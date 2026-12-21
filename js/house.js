/*
 * house.js: steady chimney smoke, plus a window flicker and a big puff on click.
 */
(function () {
  'use strict';
  const X = window.XMAS;
  const { rand } = X.util;
  const LIT = '#ffcf6b';
  const DARK = '#3b2b52';

  X.house = {
    init() {
      const hit = document.querySelector('.house .hit');
      const chimney = hit.querySelector('.chimney-top');

      let wait = 0;
      X.onFrame((dt) => {
        wait -= dt;
        if (wait > 0) return;
        wait = X.motion.reduced ? 1.6 : 0.5;
        const { x, y } = X.center(chimney);
        X.fx.spawn('smoke', x, y, { vx: rand(4, 16), vy: rand(-46, -30), size: rand(7, 12) });
      });

      X.interactive(hit, {
        label: 'Cabin, knock on the door',
        onClick() {
          X.sound.play('pop');
          // Three slow dips, kept under three flashes a second
          const frames = [LIT, DARK, LIT, DARK, LIT, LIT, DARK, LIT].map((fill) => ({ fill }));
          hit.querySelectorAll('.glass').forEach((g) => X.play(g, frames, { duration: 1500, easing: 'steps(2)' }));
          X.play(hit.querySelector('.window-glow'),
            [1, 0.1, 1, 0.1, 1, 1, 0.1, 1].map((opacity) => ({ opacity })), { duration: 1500 });
          const { x, y } = X.center(chimney);
          X.fx.puff(x, y - 6, 16, 95);
        },
      });
    },
  };
}());
