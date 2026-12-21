/*
 * cards.js: sparkle bursts from the countdown cards. The hover lift is CSS.
 */
(function () {
  'use strict';
  const X = window.XMAS;

  X.cards = {
    init() {
      Object.values(X.countdown.cards).forEach(({ el }) => {
        X.interactive(el, {
          onClick(e) {
            const c = X.center(el);
            // Keyboard clicks report 0,0, so use the centre for those
            const x = e.detail ? e.clientX : c.x;
            const y = e.detail ? e.clientY : c.y;
            X.fx.sparkle(x, y, 26, 330);
            X.sound.play('sparkle');
          },
        });
      });
    },
  };
}());
