import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getBarbellState,PLATE_WEIGHT,PAIR_COUNT} from '../js/barbell-state.js';

// Exercise the actual equipment factory without a GPU/network.
class Vector{constructor(x=0,y=0,z=0){this.set(x,y,z);}set(x,y,z){Object.assign(this,{x,y,z});return this;}setScalar(value){return this.set(value,value,value);}}
class Group{constructor(){this.children=[];this.position=new Vector();this.rotation=new Vector();this.scale=new Vector(1,1,1);this.visible=true;}add(child){this.children.push(child);}}
class Mesh extends Group{constructor(geometry,material){super();Object.assign(this,{geometry,material});}}
class Material{constructor(options){Object.assign(this,options);}}
class Geometry{constructor(...args){this.args=args;}}
const THREE={Group,Mesh,MeshStandardMaterial:Material,MeshBasicMaterial:Material,CylinderGeometry:Geometry,TorusGeometry:Geometry,PlaneGeometry:Geometry,CanvasTexture:Material,SRGBColorSpace:'srgb'};
const labels=[];
const document={createElement(tag){assert.equal(tag,'canvas');return {getContext(){return {fillText(text){labels.push(text);}};}};}};
const source=(await readFile(new URL('../js/scene3d.js',import.meta.url),'utf8')).replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'');
const createBarbell=new Function('THREE','document','navigator','matchMedia','getBarbellState','PLATE_WEIGHT','PAIR_COUNT',source+'\nreturn createBarbell;')(THREE,document,{hardwareConcurrency:8},()=>({matches:false}),getBarbellState,PLATE_WEIGHT,PAIR_COUNT);
const model=createBarbell();
const plates=model.group.children.filter(child=>!(child instanceof Mesh));
assert.equal(plates.length,8,'Exactly four plates per side');
assert(labels.includes('10 KG'));
for(const [progress,count] of [[0,0],[.2,2],[.4,4],[.6,6],[.8,8],[1,8],[0,0]]){
  model.update(progress);
  assert.equal(plates.filter(p=>p.visible).length,count);
  assert.equal(plates.filter(p=>p.visible&&p.position.x>0).length,count/2);
  assert.equal(plates.filter(p=>p.visible&&p.position.x<0).length,count/2);
}
model.update(1);
assert.equal(new Set(plates.filter(p=>p.position.x>0).map(p=>p.position.x)).size,4);
assert.equal(new Set(plates.filter(p=>p.position.x<0).map(p=>p.position.x)).size,4);
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
assert(html.includes('aria-valuemin="0"')&&html.includes('aria-valuenow="0"'));
assert(html.includes('id="story-weight-value">0</span>'));
assert(html.includes('id="story-total-weight">20</b>'));
assert(html.includes('01 / 05'));
console.log('PASS: actual factory has eight separate plates, four per side, correct assembly at all five stages, bare-bar reset and initial UI.');
