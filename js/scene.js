/*
 * scene.js: puts the drawings from art.js into their placeholders, and handles background clicks.
 */
(function () {
  'use strict';
  const X = window.XMAS;

  /** A click on nothing in particular sends a gust through the snow. */
  function onBackgroundClick(e) {
    if (e.target.closest('[data-interactive], button, a')) return;
    X.snow.gust(e.clientX, e.clientY);
    X.sound.play('whoosh');
  }

  X.scene = {
    init() {
      document.body.insertAdjacentHTML('afterbegin', X.art.defs());
      document.getElementById('hills').innerHTML = X.art.hills();
      document.querySelectorAll('[data-art]').forEach((el) => {
        el.innerHTML = X.art[el.dataset.art](Number(el.dataset.seed) || el.dataset.gift);
      });
      document.addEventListener('click', onBackgroundClick);
    },
  };
}());
