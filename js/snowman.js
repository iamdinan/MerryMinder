/*
 * snowman.js: tips his hat, wobbles and waves. Click him quickly and he spins until he is dizzy.
 */
(function () {
  'use strict';
  const X = window.XMAS;
  const QUICK = 900; // ms between clicks that still count as "repeatedly"

  let streak = 0;
  let lastClick = 0;
  let dizzyTimer = 0;

  function greet(hit) {
    X.sound.play('boing');
    X.play(hit.querySelector('.hat'), [
      { transform: 'none' },
      { transform: 'translate(16px, -26px) rotate(28deg)', offset: 0.3 },
      { transform: 'translate(16px, -26px) rotate(22deg)', offset: 0.65 },
      { transform: 'none' },
    ], { duration: 1100, easing: 'ease-in-out' });
    X.play(hit.querySelector('.wobble'),
      [0, -7, 6, -4, 2.5, 0].map((a) => ({ transform: `rotate(${a}deg)` })),
      { duration: 1100, easing: 'ease-in-out' });
    X.play(hit.querySelector('.arm'),
      [0, -38, -8, -38, -8, -34, 0].map((a) => ({ transform: `rotate(${a}deg)` })),
      { duration: 1300, easing: 'ease-in-out' });
  }

  function spin(hit, prop) {
    X.sound.play('whoosh');
    const turns = Math.min(streak - 1, 5);
    X.play(prop.querySelector('svg'),
      [{ transform: 'rotateY(0)' }, { transform: `rotateY(${turns * 360}deg)` }],
      { duration: 500 + turns * 260, easing: 'cubic-bezier(.2,.6,.2,1)' });
    X.fx.snowfall(X.center(prop).x, X.center(prop).y, prop.offsetWidth, 12);
    if (streak >= 5) {
      hit.classList.add('is-dizzy');
      X.bubble.say('snowman', 'Whoa. Which way is north?', X.bubble.above(prop), 2600);
      clearTimeout(dizzyTimer);
      dizzyTimer = setTimeout(() => hit.classList.remove('is-dizzy'), 3000);
    }
  }

  X.snowman = {
    init() {
      const prop = document.querySelector('.snowman');
      const hit = prop.querySelector('.hit');
      X.interactive(hit, {
        label: 'Snowman, say hello',
        onClick() {
          const now = performance.now();
          streak = now - lastClick < QUICK ? streak + 1 : 1;
          lastClick = now;
          if (streak >= 3) spin(hit, prop);
          else greet(hit);
        },
      });
    },
  };
}());
