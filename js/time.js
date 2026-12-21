/*
 * time.js: pure countdown math with no DOM, so Node can test it (tests/time.test.js).
 */
(function (root) {
  'use strict';

  const DECEMBER = 11;

  /**
   * Describe the countdown at a given local Date.
   * On December 25 it returns { isChristmas: true } with zeros.
   */
  function getState(now) {
    const isChristmas = now.getMonth() === DECEMBER && now.getDate() === 25;
    let target = new Date(now.getFullYear(), DECEMBER, 25);
    if (now >= target) target = new Date(now.getFullYear() + 1, DECEMBER, 25);

    // Round up, so the display only reaches zero at midnight itself.
    const total = isChristmas ? 0 : Math.ceil((target - now) / 1000);
    return {
      isChristmas,
      target,
      total,
      days: Math.floor(total / 86400),
      hours: Math.floor(total / 3600) % 24,
      minutes: Math.floor(total / 60) % 60,
      seconds: total % 60,
    };
  }

  const api = { getState };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.XMAS.time = api;
}(typeof window === 'undefined' ? globalThis : window));
