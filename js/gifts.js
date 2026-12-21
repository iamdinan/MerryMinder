/*
 * gifts.js: four boxes, each holding something different (data-gift in index.html).
 */
(function () {
  'use strict';
  const X = window.XMAS;
  const OPEN_FOR = 5200;

  const MESSAGES = [
    'You are on the nice list. Checked twice.',
    'Good for one extra cookie. No questions asked.',
    'May your socks be warm and your cocoa be hot.',
    'This box holds one long nap. Use it wisely.',
    'Someone is glad you exist. Pass it on.',
  ];
  let nextMessage = 0;

  const SURPRISES = {
    confetti({ x, y }) { X.fx.confetti(x, y, 70, 780, 0.6); },
    message({ x, y }, prop) {
      X.fx.sparkle(x, y, 14, 200);
      X.bubble.say('note', MESSAGES[nextMessage % MESSAGES.length], X.bubble.above(prop, 26), OPEN_FOR - 400);
      nextMessage += 1;
    },
    toy(at, prop) { // the bear rises with CSS when the box gets .is-open
      X.sound.play('boing');
      X.bubble.say('bear', 'Boo! Merry Christmas!', X.bubble.above(prop, 34), 2600);
    },
    snow({ x, y }) {
      X.snow.burst(x, y, 60, 560);
      X.fx.sparkle(x, y, 16, 260, ['#ffffff', '#bfe3ff']);
    },
  };
  const LABELS = {
    confetti: 'Red gift', message: 'Blue gift', toy: 'Green gift', snow: 'Purple gift',
  };

  function wire(prop) {
    const hit = prop.querySelector('.hit');
    const kind = prop.dataset.gift;
    let timer = 0;
    const setOpen = (open) => {
      clearTimeout(timer);
      hit.classList.toggle('is-open', open);
      hit.setAttribute('aria-expanded', String(open));
      if (!open) return;
      const box = X.center(prop).r;
      SURPRISES[kind]({ x: box.left + box.width / 2, y: box.top + box.height * 0.5 }, prop);
      timer = setTimeout(() => setOpen(false), OPEN_FOR);
    };
    X.interactive(hit, {
      label: `${LABELS[kind]}, open it`,
      onClick() { X.sound.play('pop'); setOpen(!hit.classList.contains('is-open')); },
    });
    hit.setAttribute('aria-expanded', 'false');
  }

  X.gifts = {
    init() { document.querySelectorAll('.gift').forEach(wire); },
  };
}());
