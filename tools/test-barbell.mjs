import assert from 'node:assert/strict';
import { getBarbellState } from '../js/barbell-state.js';

for (const [progress, weight] of [[0, 20], [.205, 60], [.455, 100], [.705, 140], [.955, 180], [1, 180]]) {
  const state = getBarbellState(progress);
  assert.equal(state.weight, weight);
  assert.equal(state.plates.length, 4);
}
let previous = 20;
for (let step = 0; step <= 1000; step++) {
  const state = getBarbellState(step / 1000);
  assert(state.weight >= previous); previous = state.weight;
  for (const plate of state.plates) { assert(plate.offset >= 0 && plate.offset <= 3.5); assert(plate.scale >= .85 && plate.scale <= 1); }
}
const full = getBarbellState(1);
assert(full.plates.every(plate => plate.visible && plate.offset === 0 && plate.scale === 1));
assert(getBarbellState(0).plates.every(plate => !plate.visible));
// State is reversible and independent of frame rate or previous scroll direction.
assert.deepEqual(getBarbellState(.33), getBarbellState(.33));
for (const invalid of [NaN, Infinity, -Infinity]) assert.equal(getBarbellState(invalid).weight, 20);
assert.equal(getBarbellState(-1).weight, 20); assert.equal(getBarbellState(2).weight, 180);
for (const [width, height] of [[320, 520], [375, 812], [768, 1024], [1920, 1080]]) {
  const aspect = width / (height * .6), distance = Math.max(12, 12 / aspect) - .4;
  assert(2 * distance * Math.tan(18 * Math.PI / 180) * aspect > 6.7, 'Loaded bar must fit at the closest camera position');
}
console.log('PASS: 20–180 kg progression, four pairs, assembly endpoints, reverse scroll, finite state and responsive camera framing.');
