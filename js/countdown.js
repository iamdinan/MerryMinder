/*
 * countdown.js: the four split-flap cards and the switch to Christmas Day.
 * Every tick recomputes from the clock, so throttled or sleeping tabs stay correct.
 */
(function () {
  'use strict';
  const X = window.XMAS;

  const UNITS = ['days', 'hours', 'minutes', 'seconds'];
  const cards = {};
  const FLIP_MS = 460;
  let celebrating = null;
  let lastMinute = -1;
  let titled = null; // celebration state the page title was last written for

  // ?now=2026-12-24T23:59:50 starts the clock at a chosen local time, for testing.
  const fake = X.params.get('now') ? new Date(X.params.get('now')) : null;
  const offset = fake && !isNaN(fake) ? fake - Date.now() : 0;
  const now = () => new Date(Date.now() + offset);

  /* ---------- One split-flap digit ---------- */
  function createDigit() {
    const el = document.createElement('span');
    el.className = 'digit';
    el.innerHTML = ['top', 'bottom', 'top flap', 'bottom flap']
      .map((c) => `<span class="half ${c}"><b></b></span>`).join('');
    const [top, bottom, flapTop, flapBottom] = el.children;
    const text = (half, v) => { half.firstChild.textContent = v; };
    let value = null;
    let anims = [];

    return {
      el,
      set(next) {
        if (next === value) return;
        const prev = value;
        value = next;
        anims.forEach((a) => a.cancel());
        anims = [];
        text(top, next);
        if (prev === null || X.motion.reduced || document.hidden) { text(bottom, next); return; }

        text(bottom, prev);
        text(flapTop, prev);
        text(flapBottom, next);
        const half = FLIP_MS / 2;
        const down = flapTop.animate(
          [{ transform: 'rotateX(0)', opacity: 1 }, { transform: 'rotateX(-90deg)', opacity: 1 }],
          { duration: half, easing: 'ease-in' });
        const up = flapBottom.animate(
          [{ transform: 'rotateX(90deg)', opacity: 1 }, { transform: 'rotateX(0)', opacity: 1 }],
          { duration: half, delay: half, easing: 'cubic-bezier(.3,1.5,.6,1)' });
        up.onfinish = () => text(bottom, next);
        anims = [down, up];
      },
    };
  }

  /* ---------- One card ---------- */
  function createCard(unit) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = `card card-${unit}`;
    el.innerHTML = `
      <svg class="card-snow" viewBox="0 0 160 26" preserveAspectRatio="none" aria-hidden="true">
        <path d="M2 16C0 5 14 1 26 5 38-1 56 0 66 4c12-5 30-4 40 0 12-5 28-3 34 1 12-2 20 3 18 11-2 6-9 5-13 3-4 8-14 8-18 1-8 5-16 4-22 0-6 7-17 7-22 0-9 4-17 3-24 0-5 6-14 6-18-1-6 6-15 5-19 0-6 5-18 4-20-3z"/>
      </svg>
      <span class="digits" aria-hidden="true"></span>
      <span class="unit">${unit}</span>`;
    const holder = el.querySelector('.digits');
    let digits = [];
    return {
      el,
      set(value) {
        const chars = String(value).padStart(2, '0');
        if (digits.length !== chars.length) { // only days changes width (100 and up)
          digits = [...chars].map(createDigit);
          if (unit === 'days') document.getElementById('countdown').classList.toggle('is-long', chars.length > 2);
          holder.replaceChildren(...digits.map((d) => d.el));
        }
        digits.forEach((d, i) => d.set(chars[i]));
        // A label changing every second would be noisy for screen readers.
        el.setAttribute('aria-label', unit === 'seconds' ? 'Seconds' : `${value} ${unit}`);
      },
    };
  }

  /* ---------- Rendering ---------- */
  function setCelebrating(on) {
    if (on === celebrating) return;
    celebrating = on;
    document.documentElement.classList.toggle('is-christmas', on);
    document.getElementById('headline').textContent = on ? 'Merry Christmas!' : 'Christmas is coming';
    document.getElementById('tagline').textContent = on
      ? 'The big day is here. Go open something.'
      : 'Go on, poke something. Everything here is awake.';
    X.celebrate.toggle(on);
  }

  function render() {
    const s = X.time.getState(now());
    setCelebrating(s.isChristmas);
    UNITS.forEach((u) => cards[u].set(s[u]));

    const minute = Math.floor(s.total / 60);
    if (minute !== lastMinute || celebrating !== titled) {
      titled = celebrating;
      lastMinute = minute;
      const summary = `${s.days} days, ${s.hours} hours and ${s.minutes} minutes until Christmas`;
      document.getElementById('countdown-text').textContent = s.isChristmas ? 'It is Christmas Day' : summary;
      document.title = s.isChristmas
        ? 'Merry Christmas! · MerryMinder'
        : `${s.days}d ${s.hours}h ${s.minutes}m to Christmas · MerryMinder`;
    }
  }

  /** Tick just after each clock second, so ticks never drift. */
  let timer = 0;
  function tick() {
    clearTimeout(timer);
    render();
    timer = setTimeout(tick, 1000 - (now().getTime() % 1000) + 8);
  }

  X.countdown = {
    cards,
    init() {
      const root = document.getElementById('countdown');
      UNITS.forEach((u) => { cards[u] = createCard(u); root.append(cards[u].el); });
      tick();
      document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
    },
  };
}());
