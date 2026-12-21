/*
 * celebrate.js: Christmas Day. Confetti cannons and heavy snow, repeating gently.
 */
(function () {
  'use strict';
  const X = window.XMAS;
  let timers = [];

  function cannons() {
    if (document.hidden) return;
    const y = innerHeight * 0.72;
    const power = Math.min(1150, innerHeight * 1.5);
    X.fx.confetti(innerWidth * 0.12, y, 65, power, 0.5);
    X.fx.confetti(innerWidth * 0.88, y, 65, power, 0.5);
  }

  X.celebrate = {
    toggle(on) {
      timers.forEach(clearInterval);
      timers = [];
      if (!on) return;
      cannons();
      X.snow.storm(170);
      const slow = X.motion.reduced ? 3 : 1;
      timers = [
        setInterval(cannons, 4500 * slow),
        setInterval(() => { if (!document.hidden) X.snow.storm(60); }, 7000 * slow),
      ];
      X.sound.play('tune');
    },
  };
}());
