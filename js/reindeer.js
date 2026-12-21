/*
 * reindeer.js: builds each reindeer and handles its hop, nose flash and head-bob.
 * santa.js positions them.
 */
(function () {
  'use strict';
  const X = window.XMAS;
  const team = [];

  function bobHead(deer, delay = 0) {
    X.play(deer.querySelector('.head'),
      [0, 16, -8, 12, 0].map((a) => ({ transform: `rotate(${a}deg)` })),
      { duration: 620, delay, easing: 'ease-in-out' });
  }

  function hop(deer) {
    X.sound.play('jingle');
    X.play(deer.querySelector('.hop'), [
      { transform: 'none' },
      { transform: 'translateY(5px) scaleY(.92)', offset: 0.12 },
      { transform: 'translateY(-46px) rotate(-12deg)', offset: 0.45 },
      { transform: 'translateY(-10px) rotate(9deg)', offset: 0.8 },
      { transform: 'none' },
    ], { duration: 760, easing: 'ease-out' });
  }

  function flashNose(deer) {
    const nose = deer.querySelector('.nose-glow');
    X.play(nose, [
      { transform: 'scale(1)' },
      { transform: 'scale(4.2)', offset: 0.25 },
      { transform: 'scale(3)', offset: 0.6 },
      { transform: 'scale(1)' },
    ], { duration: 1300, easing: 'ease-out' });
    const { x, y } = X.center(nose);
    X.fx.sparkle(x, y, 12, 170, ['#ff2d3d', '#ff8a8a']);
  }

  X.reindeer = {
    /** Create a reindeer; the first one is Rudolph. */
    create(name) {
      const isRudolph = name === 'Rudolph';
      const el = document.createElement('div');
      el.className = 'flyer deer';
      el.innerHTML = X.art.deer(isRudolph);
      team.push(el);
      X.interactive(el.querySelector('.hit'), {
        label: `${name} the reindeer`,
        onClick() {
          hop(el);
          if (isRudolph) {
            flashNose(el);
            team.forEach((other, i) => { if (other !== el) bobHead(other, i * 110); });
          } else {
            bobHead(el);
          }
        },
      });
      return el;
    },
  };
}());
