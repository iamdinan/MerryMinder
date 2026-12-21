/*
 * bubble.js: speech bubbles and small notes that pop up beside things.
 */
(function () {
  'use strict';
  const X = window.XMAS;
  const root = document.getElementById('bubbles');
  const byOwner = new Map(); // one bubble per speaker

  function place(b) {
    const { x, y } = b.where();
    const half = b.el.offsetWidth / 2 + 8;
    const left = X.util.clamp(x, half, innerWidth - half);
    const top = Math.max(y, b.el.offsetHeight + 16);
    b.el.style.transform = `translate(${left}px, ${top}px) translate(-50%, -100%)`;
    b.el.style.setProperty('--tail', `${X.util.clamp(x - left, 22 - half, half - 22)}px`);
  }

  X.bubble = {
    init() { X.onFrame(() => byOwner.forEach(place)); },
    /** Show text above where(), a function returning viewport coordinates, for ms. */
    say(owner, text, where, ms = 2400) {
      const old = byOwner.get(owner);
      if (old) { clearTimeout(old.timer); old.el.remove(); }
      const el = document.createElement('div');
      el.className = 'bubble';
      const inner = document.createElement('span');
      inner.textContent = text;
      el.append(inner);
      root.append(el);
      const b = { el, where };
      b.timer = setTimeout(() => { el.remove(); byOwner.delete(owner); }, ms);
      byOwner.set(owner, b);
      place(b);
      document.getElementById('announcer').textContent = text;
    },
    /** Position helper: just above an element. */
    above: (el, gap = 10) => () => {
      const c = X.center(el);
      return { x: c.x, y: c.r.top - gap };
    },
  };
}());
