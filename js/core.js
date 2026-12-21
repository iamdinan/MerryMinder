/*
 * core.js: the single global, XMAS, plus helpers every feature shares:
 * math, motion preference, pointer, frame loop, animation and interaction wiring.
 */
(function () {
  'use strict';

  const X = window.XMAS = {};
  X.params = new URLSearchParams(location.search);

  /* ---------- Math ---------- */
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  X.util = {
    rand,
    clamp,
    lerp: (a, b, t) => a + (b - a) * t,
    pick: (list) => list[Math.floor(Math.random() * list.length)],
  };

  /** Centre of an element in viewport pixels. */
  X.center = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, r };
  };

  /* ---------- Reduced motion (?motion=reduce or ?motion=full overrides the system) ---------- */
  const query = matchMedia('(prefers-reduced-motion: reduce)');
  const forced = X.params.get('motion');
  const motionListeners = [];
  X.motion = {
    reduced: false,
    onChange(fn) { motionListeners.push(fn); },
  };
  function readMotion() {
    X.motion.reduced = forced ? forced === 'reduce' : query.matches;
    document.documentElement.classList.toggle('reduced-motion', X.motion.reduced);
    motionListeners.forEach((fn) => fn(X.motion.reduced));
  }
  query.addEventListener('change', readMotion);
  readMotion();

  /* ---------- Pointer, shared by the snow and the sleigh ---------- */
  const pointer = X.pointer = { x: 0, y: 0, active: false };
  function track(e) { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; }
  addEventListener('pointermove', track, { passive: true });
  addEventListener('pointerdown', track, { passive: true });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') pointer.active = false; });
  addEventListener('pointercancel', () => { pointer.active = false; });
  document.documentElement.addEventListener('pointerleave', () => { pointer.active = false; });

  /* ---------- One frame loop for everything; stops while the tab is hidden ---------- */
  const frameFns = [];
  let raf = 0;
  let last = 0;
  let elapsed = 0;
  X.onFrame = (fn) => { frameFns.push(fn); };
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); // clamp so a stall never teleports things
    last = now;
    elapsed += dt;
    for (const fn of frameFns) fn(dt, elapsed);
  }
  X.startLoop = () => {
    const sync = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    document.addEventListener('visibilitychange', sync);
    sync();
  };

  /** Run fn now and after every resize (debounced to a frame). */
  X.onResize = (fn) => {
    let id = 0;
    addEventListener('resize', () => { cancelAnimationFrame(id); id = requestAnimationFrame(fn); });
    fn();
  };

  /** Size a canvas for the device pixel ratio (max 2) and return its context in CSS pixels. */
  X.fitCanvas = (canvas) => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  };

  /* ---------- One-shot animations ---------- */
  const running = new WeakMap();
  /**
   * Play keyframes on el, replacing the previous animation started this way.
   * With reduced motion the movement becomes a soft opacity pulse.
   */
  X.play = (el, frames, options) => {
    const previous = running.get(el);
    if (previous) previous.cancel();
    const anim = X.motion.reduced
      ? el.animate([{ opacity: 1 }, { opacity: 0.6 }, { opacity: 1 }], { duration: 500 })
      : el.animate(frames, options);
    running.set(el, anim);
    return anim;
  };

  /* ---------- Click, hover, touch and keyboard for any element ---------- */
  X.interactive = (el, { label, onClick, onHover, focusable = true }) => {
    const isButton = el.tagName === 'BUTTON';
    el.setAttribute('data-interactive', '');
    if (label) el.setAttribute('aria-label', label);
    if (!isButton) {
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', focusable ? '0' : '-1');
    }
    let touchTimer = 0;
    const hover = (on) => {
      el.classList.toggle('is-hover', on);
      if (onHover) onHover(on);
    };
    el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') hover(true); });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') hover(false); });
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      hover(true); // a tap also gives a short taste of the hover effect
      clearTimeout(touchTimer);
      touchTimer = setTimeout(() => hover(false), 1500);
    });
    el.addEventListener('focus', () => { if (el.matches(':focus-visible')) hover(true); });
    el.addEventListener('blur', () => hover(false));
    el.addEventListener('click', (e) => onClick && onClick(e));
    if (!isButton) {
      el.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        if (!e.repeat && onClick) onClick(e);
      });
    }
  };
}());
