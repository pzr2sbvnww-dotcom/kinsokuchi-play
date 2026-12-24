import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseWanderer,skinWanderer,packHairDirections} from '../js/rendering/wanderer-skin.js';
function load(v){const b=fs.readFileSync(new URL('../js/rendering/assets/wanderer-v'+v+'.ksw',import.meta.url));return parseWanderer(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));}
const old=load(4),m=load(5);const off=(m.idle+m.walk)*m.nb*12;
test('V5 anatomical mesh stays in the V4 runtime budget; only Pursuit clip changes',()=>{
 assert.equal(m.n,old.n);assert.equal(m.ni,old.ni);assert.equal(m.nb,old.nb);
 assert.deepEqual(m.frames.slice(0,off),old.frames.slice(0,off));
 assert.ok(m.frames.slice(off).some((x,i)=>x!==old.frames[off+i]));assert.ok(m.frames.every(Number.isFinite));
 assert.deepEqual(m.weights,old.weights);assert.deepEqual(m.indices,old.indices);
});
test('each black eye has slightly enlarged physical horizontal/vertical bounds',()=>{
 for(const side of [-1,1]){
  const extent=(mesh,k)=>{const a=[];for(let i=0;i<mesh.n;i++)if(mesh.color[i*4+3]===5&&mesh.pos[i*3]*side>0)a.push(mesh.pos[i*3+k]);return Math.max(...a)-Math.min(...a)};
  for(const [k,t] of [[0,1.11],[2,1.14]])assert.ok(Math.abs(extent(m,k)/extent(old,k)-t)<1e-4);
 }
});
test('all real hair fibres have packed, normalized longitudinal directions',()=>{
 const {directions,head,count}=packHairDirections(m);assert.equal(count,822);assert.ok(head>=0&&head<m.nb);
 for(let i=0;i<m.n;i++)if(m.color[i*4+3]===4){const norm=Math.hypot(...directions.slice(i*4,i*4+3))/127;assert.ok(norm>.97&&norm<1.03)}
});
test('Pursuit head sway distinctly increases while foot vertices and reach remain bounded',()=>{
 const range=(mesh)=>{let lo=Infinity,hi=-Infinity;const head=[];for(let i=0;i<mesh.n;i++)if(mesh.color[i*4+3]===5)head.push(i);
  for(let p=0;p<19;p++){const a=skinWanderer(mesh,2,p/(18*.173));let x=head.reduce((s,i)=>s+a[i*6],0)/head.length;lo=Math.min(lo,x);hi=Math.max(hi,x);}
  return hi-lo;};
 assert.ok(range(m)>range(old)*1.4,{old:range(old),now:range(m)});
 const foot=[];for(let i=0;i<m.n;i++)if(m.color[i*4+3]===0&&m.pos[i*3+2]<.085)foot.push(i);
 assert.ok(foot.length>50);
 for(let p=0;p<19;p++){const a=skinWanderer(old,2,p/(18*.173)),b=skinWanderer(m,2,p/(18*.173));
 assert.ok(b.every(Number.isFinite));for(const i of foot)for(let j=0;j<3;j++)assert.ok(Math.abs(a[i*6+j]-b[i*6+j])<.0001);}
 console.log('V5 eye-center sway range',range(old),range(m));
});
test('new material maps have power-of-two dimensions and packed RGBA',()=>{
 for(const [name,n] of [['wet-clay.png',512],['hair-film.png',256]]){const p=fs.readFileSync(new URL('../js/rendering/assets/'+name,import.meta.url));assert.equal(p.readUInt32BE(16),n);assert.equal(p.readUInt32BE(20),n);assert.equal(p[25],6);}
});
