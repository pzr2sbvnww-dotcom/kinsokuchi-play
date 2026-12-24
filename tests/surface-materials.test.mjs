import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sheet,beam,SHEET,TIMBER,TRIM} from '../js/rendering/shed-surfaces.js';
import {MATERIALS} from '../js/rendering/materials.js';
test('shed panels have true corrugation and continuous UVs bounded within wall clearance',()=>{
 let tris=[];const r={tri:(a,b,c,col,k,uv)=>tris.push({a,b,c,k,uv})};
 sheet(r,[1.61,0,-23.175],[0,0,1],[0,1,0],2.35,2.12);
 const coords=tris.flatMap(t=>[t.a,t.b,t.c]),xs=coords.map(a=>a[0]);
 assert.ok(tris.length>200&&tris.length<400);
 assert.ok(Math.max(...xs)-Math.min(...xs)>.04);
 assert.ok(coords.every(([x,y,z])=>Math.abs(x-1.61)<.026&&y>=0&&y<=2.12&&z>=-23.175-1e-7&&z<=-20.825+1e-7));
 assert.ok(tris.every(t=>t.k===SHEET&&t.uv.flat().every(Number.isFinite)));
 beam(r,[1,0,1],[0,1,0],2,.14,.12);
 assert.ok(tris.some(t=>t.k===TIMBER));assert.equal(new Set([SHEET,TIMBER,TRIM]).size,3);
 assert.equal(MATERIALS.shedGalvanized.kind,SHEET);assert.equal(MATERIALS.shedTimber.kind,TIMBER);
});
test('all original packed maps are power-of-two and RGBA',()=>{
 for(const [name,w,h] of [['skin-detail.png',256,256],['shed-surfaces.png',512,256],['shed-normal.png',512,256]]){
  const p=readFileSync(new URL('../js/rendering/assets/'+name,import.meta.url));
  assert.equal(p.readUInt32BE(16),w);assert.equal(p.readUInt32BE(20),h);assert.equal(p[25],6);
  assert.ok(p.length<250000);
 }
});
