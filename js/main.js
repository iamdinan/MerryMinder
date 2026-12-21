/*
 * main.js: starts every feature in order, then the frame loop.
 */
(function () {
  'use strict';
  const X = window.XMAS;
  const FEATURES = [
    'sound', 'bubble', 'fx', 'scene', 'snow', 'sky', 'lights', 'trees', 'snowman',
    'gifts', 'house', 'reindeer', 'santa', 'celebrate', 'countdown', 'cards',
  ];
  FEATURES.forEach((name) => { if (X[name] && X[name].init) X[name].init(); });
  X.startLoop();
}());
