/* Run with: node tests/time.test.js */
'use strict';
const assert = require('node:assert');
const { getState } = require('../js/time.js');

const at = (...args) => getState(new Date(...args));
const parts = (s) => [s.days, s.hours, s.minutes, s.seconds];
let passed = 0;
function test(name, fn) { fn(); passed += 1; console.log('ok  ' + name); }

test('Dec 24 23:59:59 has one second left', () => {
  const s = at(2026, 11, 24, 23, 59, 59);
  assert.deepStrictEqual(parts(s), [0, 0, 0, 1]);
  assert.strictEqual(s.isChristmas, false);
});
test('Dec 24 23:59:59.999 still shows one second', () => {
  assert.strictEqual(at(2026, 11, 24, 23, 59, 59, 999).total, 1);
});
test('Dec 25 00:00:00 is Christmas', () => {
  const s = at(2026, 11, 25);
  assert.strictEqual(s.isChristmas, true);
  assert.deepStrictEqual(parts(s), [0, 0, 0, 0]);
});
test('Dec 25 23:59:59 is still Christmas', () => {
  assert.strictEqual(at(2026, 11, 25, 23, 59, 59).isChristmas, true);
});
test('Dec 26 00:00 rolls over to next year', () => {
  const s = at(2026, 11, 26);
  assert.strictEqual(s.isChristmas, false);
  assert.strictEqual(s.target.getFullYear(), 2027);
  assert.deepStrictEqual(parts(s), [364, 0, 0, 0]);
});
test('Dec 26 before a leap year counts the extra day', () => {
  assert.strictEqual(at(2027, 11, 26).days, 365);
});
test('Dec 31 23:59:59 and Jan 1 are one second apart', () => {
  assert.strictEqual(at(2026, 11, 31, 23, 59, 59).total - at(2027, 0, 1).total, 1);
});
test('Nov 25 is not Christmas', () => {
  assert.strictEqual(at(2026, 10, 25).isChristmas, false);
  assert.strictEqual(at(2026, 10, 25).days, 30);
});
test('Mixed value', () => {
  assert.deepStrictEqual(parts(at(2026, 11, 21, 20, 30, 15)), [3, 3, 29, 45]);
});
console.log(`${passed} passed`);
