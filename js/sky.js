/*
 * sky.js: background stars, clickable stars, the moon and the hidden aurora.
 */
(function () {
  'use strict';
  const X = window.XMAS;
  const { rand } = X.util;
  const sky = document.getElementById('sky');

  const BIG_STARS = 14;
  const STAR_PATH = 'M12 0Q13 11 24 12 13 13 12 24 11 13 0 12 11 11 12 0Z';

  /** Static star dust as one still image, plus a few twinkling dots on their own layers. */
  function drawDust() {
    let dots = '';
    for (let i = 0; i < 130; i += 1) {
      const y = Math.pow(Math.random(), 1.3) * 66;
      dots += `<circle cx="${rand(0, 100).toFixed(2)}%" cy="${y.toFixed(2)}%" r="${rand(0.5, 1.4).toFixed(2)}" opacity="${rand(0.3, 0.9).toFixed(2)}"/>`;
    }
    let twinkles = '';
    for (let i = 0; i < 22; i += 1) {
      twinkles += `<i class="twinkle" style="left:${rand(0, 100).toFixed(1)}%;top:${rand(4, 55).toFixed(1)}%;animation-delay:${rand(-5, 0).toFixed(2)}s;animation-duration:${rand(2.4, 5).toFixed(2)}s"></i>`;
    }
    sky.innerHTML = `<div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
      <svg class="dust" fill="#fff" aria-hidden="true">${dots}</svg>${twinkles}`;
  }

  function addStars() {
    const tall = innerHeight > innerWidth * 1.25;
    for (let i = 0; i < BIG_STARS; i += 1) {
      const el = document.createElement('div');
      el.className = 'star';
      // Spread evenly across the width, clear of the countdown in the middle
      const x = ((i + rand(0.2, 0.8)) / BIG_STARS) * 100;
      let y = x > 20 && x < 80 ? rand(48, 54) : rand(14, 46);
      if (x >= 80) y = rand(39, 50); // below the moon
      if (tall) y = x > 60 ? rand(54, 58) : rand(38, 57);
      el.style.cssText = `left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--size:${rand(11, 21).toFixed(0)}px`;
      el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}"/></svg>`;
      sky.append(el);
    }
  }

  function addMoon() {
    const el = document.createElement('div');
    el.className = 'moon';
    el.innerHTML = X.art.moon();
    sky.append(el);
  }

  /* ---------- Clicking stars ---------- */
  const shooting = [];

  function twinkle(el) {
    X.play(el.firstChild, [
      { transform: 'none' },
      { transform: 'scale(2.6) rotate(90deg)', offset: 0.35 },
      { transform: 'scale(.6) rotate(180deg)', offset: 0.7 },
      { transform: 'rotate(180deg)' },
    ], { duration: 900, easing: 'ease-in-out' });
    const { x, y } = X.center(el);
    X.fx.sparkle(x, y, 12, 130);
    X.sound.play('sparkle');
  }

  function shoot(el) {
    const { x } = X.center(el);
    const dir = x < innerWidth / 2 ? 1 : -1;
    el.classList.add('is-shooting');
    shooting.push({ el, dx: 0, dy: 0, vx: dir * rand(620, 860), vy: rand(150, 300), left: 0.95, home: X.center(el) });
    X.sound.play('whoosh');
  }

  function updateShooting(dt) {
    for (let i = shooting.length - 1; i >= 0; i -= 1) {
      const s = shooting[i];
      s.left -= dt;
      s.dx += s.vx * dt;
      s.dy += s.vy * dt;
      s.el.style.transform = `translate(${s.dx}px, ${s.dy}px)`;
      for (let k = 0; k < 3; k += 1) {
        X.fx.spawn('spark', s.home.x + s.dx - s.vx * dt * (k / 3), s.home.y + s.dy - s.vy * dt * (k / 3), {
          vx: rand(-15, 15), vy: rand(-15, 15), size: rand(4, 9), color: '#fff3c4', life: rand(0.4, 0.9),
        });
      }
      if (s.left <= 0) {
        shooting.splice(i, 1);
        s.el.classList.add('is-away');
        setTimeout(() => { s.el.style.transform = ''; s.el.classList.remove('is-away', 'is-shooting'); }, 1600);
      }
    }
  }

  function onStar(el) {
    if (el.classList.contains('is-shooting')) return;
    if (X.motion.reduced || Math.random() < 0.35) twinkle(el);
    else shoot(el);
  }

  /* ---------- Clicking the moon; the third click in a row lights the aurora ---------- */
  const MOON_LINES = ['Mm? Is it Christmas yet?', 'Five more minutes...', 'All right. Watch this.'];
  let moonClicks = 0;
  let moonTimer = 0;
  let auroraTimer = 0;

  function onMoon(hit) {
    const line = moonClicks % 3;
    moonClicks += 1;
    hit.classList.add('is-awake');
    X.play(hit, [0, -9, 7, -4, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 900, easing: 'ease-in-out' });
    X.bubble.say('moon', MOON_LINES[line], () => { const c = X.center(hit); return { x: c.x, y: c.r.top - 4 }; }, 2600);
    X.sound.play('chime', line * 2);
    clearTimeout(moonTimer);
    moonTimer = setTimeout(() => { hit.classList.remove('is-awake'); moonClicks = 0; }, 5000);
    if (line === 2) {
      const aurora = sky.querySelector('.aurora');
      aurora.classList.add('is-on');
      clearTimeout(auroraTimer);
      auroraTimer = setTimeout(() => aurora.classList.remove('is-on'), 14000);
    }
  }

  function wire() {
    sky.querySelectorAll('.star').forEach((el, i) => {
      // One star is enough in the tab order
      X.interactive(el, { label: 'Star, make a wish', onClick: () => onStar(el), focusable: i === 0 });
    });
    const hit = sky.querySelector('.moon .hit');
    X.interactive(hit, { label: 'Sleeping moon', onClick: () => onMoon(hit) });
    X.onFrame(updateShooting);
  }

  X.sky = {
    init() {
      drawDust();
      addStars();
      addMoon(); // last, so no star can cover it
      wire();
    },
  };
}());
