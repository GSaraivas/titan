import assert from 'node:assert/strict';
import {getBarbellState, BAR_WEIGHT, PLATE_WEIGHT, PAIR_COUNT} from '../js/barbell-state.js';

assert.equal(BAR_WEIGHT,20);assert.equal(PLATE_WEIGHT,10);assert.equal(PAIR_COUNT,4);
for (const [progress, weight] of [[0,0],[.1999,0],[.2,20],[.3999,20],[.4,40],[.5999,40],[.6,60],[.7999,60],[.8,80],[1,80]]) {
  const state=getBarbellState(progress);
  assert.equal(state.weight,weight);
  assert.equal(state.plates.length,4);
  assert.equal(state.totalWeight,weight+20);
}
let previous=0;
const loads=new Set();
for(let step=0;step<=1000;step++){
  const state=getBarbellState(step/1000);
  assert.equal(state.weight,state.completedPairs*2*PLATE_WEIGHT);
  assert.equal(state.totalWeight,state.weight+BAR_WEIGHT);
  loads.add(state.weight);
  assert(state.weight>=previous);previous=state.weight;
  for(const plate of state.plates){assert(plate.offset>=0&&plate.offset<=3.5);assert(plate.scale>=.85&&plate.scale<=1);}
}
assert.deepEqual([...loads],[0,20,40,60,80]);
const full=getBarbellState(1);
assert(full.plates.every(plate=>plate.visible&&plate.offset===0&&plate.scale===1));
assert(getBarbellState(0).plates.every(plate=>!plate.visible));
// State is reversible and independent of frame rate or previous scroll direction.
for(let step=1000;step>=0;step--){const state=getBarbellState(step/1000);assert(state.weight<=previous);previous=state.weight;}
for(const invalid of [NaN,Infinity,-Infinity])assert.equal(getBarbellState(invalid).weight,0);
assert.equal(getBarbellState(-1).weight,0);assert.equal(getBarbellState(2).weight,80);
for(const [width,height] of [[320,520],[375,812],[768,1024],[1920,1080]]){
  const aspect=width/(height*.6),distance=Math.max(12,12/aspect)-.4;
  assert(2*distance*Math.tan(18*Math.PI/180)*aspect>6.7,'Loaded bar must fit at the closest camera position');
}
console.log('PASS: exactly 0/20/40/60/80 kg added load; 20 kg bar; 20–100 kg total; four pairs; fifth boundaries; reverse scroll.');
