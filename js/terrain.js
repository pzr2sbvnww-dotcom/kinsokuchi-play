// Feature owns its private state. Only the API below is shared.
export const dependencies = ["renderer"];
export function roadHeight(x,z){
 const ax=Math.abs(x),edge=Math.min(1,ax/1.43);
 const crown=.046*(1-edge*edge)-.016;
 // wheel tracks and irregular erosion; no traversal-blocking geometry.
 const wheel=Math.exp(-Math.pow((ax-.68)/.19,2));
 const ruts=wheel*(.029+.016*Math.sin(z*.83+x*3)+.009*Math.cos(z*2.6));
 const uneven=.021*Math.sin(z*1.18+x*2.6)*Math.sin(z*.58-x*4.1)+.009*Math.cos(z*6.1+x*8.0);
 return crown-ruts+uneven;
}
export function init(ctx){
const R=ctx.renderer,gl=R.gl;
const first=()=>R.arr.length/12;
// Fixed playable lane, but a genuinely sculpted surface. All heights are
// visual only: the centre stays close to the original collision plane.

const edge=(z)=>1.40+.027*Math.sin(z*.79)+.014*Math.sin(z*2.1);
const shoulder=(z)=>1.74+.055*Math.sin(z*.61)+.021*Math.sin(z*2.8);
const rows=[-1,-.86,-.65,-.43,-.21,0,.21,.43,.65,.86,1];
const roadChunks=[],rockChunks=[];
for(let z0=-100;z0<450;z0+=12){
 const start=first(),end=Math.min(450,z0+12);
 for(let z=z0;z<end;z+=.5){
 const z1=z+.5,w0=edge(z),w1=edge(z1);
 const lane=(t,z,w)=>[t*w,roadHeight(t*w,z),z];
 for(let i=0;i<rows.length-1;i++){
  const a=rows[i],b=rows[i+1];
  R.quad(lane(a,z,w0),lane(a,z1,w1),lane(b,z1,w1),lane(b,z,w0),[.30,.30,.30],0);
 }
 for(let side of [-1,1]){
  const x0=side*w0,x1=side*w1,b0=side*shoulder(z),b1=side*shoulder(z1);
  const bank=(x,z)=>-.07+.028*Math.sin(z*4.3+side*2)+.013*Math.cos(z*9.1);
  const a0=[x0,roadHeight(x0,z),z],a1=[x1,roadHeight(x1,z1),z1];
  const lip0=[b0,bank(b0,z),z],lip1=[b1,bank(b1,z1),z1];
  const ditch0=[b0+side*.19,-.235+.021*Math.sin(z*2.9),z],ditch1=[b1+side*.19,-.235+.021*Math.sin(z1*2.9),z1];
  R.quad(a0,a1,lip1,lip0,[.23,.19,.13],6);
  R.quad(lip0,lip1,ditch1,ditch0,[.19,.15,.11],6);
  R.quad([ditch0[0],-.20,z],[ditch1[0],-.20,z1],[side*160,-.20,z1],[side*160,-.20,z],[.17,.30,.38],5);
 }
}
 roadChunks.push({z:z0+6,start,count:first()-start});
}
// Small irregular stones actually protrude and receive/cast torch light.
// Deterministic and sparse enough for mobile; primarily on the shoulders.
let rockSeed=19171;
function rockRandom(){rockSeed=(Math.imul(rockSeed,1664525)+1013904223)>>>0;return rockSeed/4294967296}
for(let z0=-36;z0<240;z0+=12){
 const start=first();
 for(let z=z0;z<Math.min(240,z0+12);z+=.35){
 for(let side of [-1,1]){
  if(rockRandom()<.26)continue;
  let zz=z+(rockRandom()-.5)*.32,x=side*(.98+rockRandom()*.42);
  const y=roadHeight(x,zz),r=.018+Math.pow(rockRandom(),2)*.065,h=r*(.37+.38*rockRandom()),a=rockRandom()*Math.PI*2;
  const cv=.20+rockRandom()*.13,col=[cv,cv*.87,cv*.72];let base=[],top=[];
  for(let i=0;i<5;i++){const t=a+i*Math.PI*2/5,rr=r*(.72+.45*rockRandom());base.push([x+Math.cos(t)*rr,y-.012,zz+Math.sin(t)*rr]);top.push([x+Math.cos(t)*rr*.49,y+h*(.68+.32*rockRandom()),zz+Math.sin(t)*rr*.49]);}
  const peak=[x+r*.12,y+h,zz-r*.13];for(let i=0;i<5;i++){const j=(i+1)%5;R.quad(base[i],top[i],top[j],base[j],col,4);R.tri(top[i],peak,top[j],col,4);}
 }
}
 rockChunks.push({z:z0+6,start,count:first()-start});
}
const foregroundEnd=first();
function box(x,y,z,w,h,d,col,k=2){let a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],C=[c[0],y+h,c[2]],E=[e[0],y+h,e[2]];ctx.renderer.quad(a,b,B,A,col,k);ctx.renderer.quad(b,c,C,B,col,k);ctx.renderer.quad(c,e,E,C,col,k);ctx.renderer.quad(e,a,A,E,col,k);ctx.renderer.quad(A,B,C,E,col,k)}
// Fixed distant paddy canopy, houses and power poles.
for(let z=-90;z<440;z+=10)for(let side of [-1,1])ctx.renderer.quad([side*16.05,.37,z],[side*100,.37,z],[side*100,.37,z+10],[side*16.05,.37,z+10],[.12,.25,.10],1);
for(let i=0;i<7;i++){let x=(i%2?1:-1)*(34+ctx.renderer.rnd()*72),z=96+ctx.renderer.rnd()*170,w=6+ctx.renderer.rnd()*5,d=7+ctx.renderer.rnd()*5,h=4;box(x,0,z,w,h,d,[.23,.24,.23]);let a=[x-w*.59,h,z-d*.6],b=[x+w*.59,h,z-d*.6],cc=[x+w*.59,h,z+d*.6],e=[x-w*.59,h,z+d*.6],A=[x,h+2,z-d*.6],B=[x,h+2,z+d*.6];ctx.renderer.quad(a,A,B,e,[.09,.12,.14]);ctx.renderer.quad(A,b,cc,B,[.09,.12,.14]);ctx.renderer.tri(a,b,A,[.18,.19,.19]);ctx.renderer.tri(e,cc,B,[.18,.19,.19]);ctx.renderer.quad([x-1,1.8,z-d/2-.015],[x+.3,1.8,z-d/2-.015],[x+.3,2.6,z-d/2-.015],[x-1,2.6,z-d/2-.015],[.49,.35,.15],3)}
// Tapered concrete utility poles, steel crossarms, ceramic insulators and
// sagging power lines. Keep their established road locations/collision.
function cylinder(x,y,z,r0,r1,h,col,k,segments=12){
 for(let i=0;i<segments;i++){let a=i*Math.PI*2/segments,b=(i+1)*Math.PI*2/segments;
  const A=[x+r0*Math.cos(a),y,z+r0*Math.sin(a)],B=[x+r0*Math.cos(b),y,z+r0*Math.sin(b)];
  R.quad(A,B,[x+r1*Math.cos(b),y+h,z+r1*Math.sin(b)],[x+r1*Math.cos(a),y+h,z+r1*Math.sin(a)],col,k);
 }
}
for(let z=-30;z<400;z+=39){
 cylinder(1.22,0,z,.14,.095,9,[.37,.36,.34],48,20);
 cylinder(1.22,0,z,.16,.145,.27,[.23,.25,.23],48,20);
 cylinder(1.22,1.34,z,.142,.142,.08,[.16,.18,.17],49,20);
 for(const y of [1.33,2.28,3.1]){cylinder(1.22,y,z,.145,.145,.027,[.19,.18,.16],49,16);box(1.22+.145,y-.01,z,.04,.05,.04,[.19,.17,.15],49);}
 for(let i=0;i<4;i++)box(1.22+.145,1.9+i*.40,z-.035,.13,.026,.04,[.19,.19,.17],49);
 box(1.22,1.45,z-.142,.14,.24,.024,[.43,.42,.32],50);
 for(const y of [8.12,8.6]){
  box(1.22,y,z,1.22,.075,.095,[.24,.255,.25],49);
  for(const side of [-1,1]){let x=1.22+side*.49;
   cylinder(x,y+.055,z,.058,.043,.13,[.32,.35,.31],50,10);
   cylinder(x,y+.075,z,.075,.075,.035,[.35,.37,.32],50,10);
  }
 }
 for(let j=0;j<3;j++)for(let i=0;i<12;i++){
  const x=1.22+(j-1)*.49,z0=z+i*39/12,z1=z+(i+1)*39/12,y0=8.79-.65*Math.sin(i*Math.PI/12)-(j===1?.48:0),y1=8.79-.65*Math.sin((i+1)*Math.PI/12)-(j===1?.48:0);
  R.quad([x-.009,y0,z0],[x+.009,y0,z0],[x+.009,y1,z1],[x-.009,y1,z1],[.12,.15,.17]);
  R.quad([x,y0-.009,z0],[x,y0+.009,z0],[x,y1+.009,z1],[x,y1-.009,z1],[.12,.15,.17]);
 }
}
// All static structures occupy a continuous range. A separate detailed and
// distant mesh is generated per 12 m rice block; only one LOD is ever drawn.
const staticCount=first(),chunks=[];
let rng=23891;
function rand(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;}
function leaf(x,z,h,angle,w,lean,segments,color,base=-.20){
 const dx=Math.cos(angle),dz=Math.sin(angle);
 let prev=null;
 for(let i=0;i<=segments;i++){
  const t=i/segments,y=base+h*(1.52*t-.52*t*t),off=lean*t*t;
  const width=w*(i===segments?.035:Math.sin(Math.PI*(.22+.78*t)));
  const a=[x+dx*off-dz*width,y,z+dz*off+dx*width],b=[x+dx*off+dz*width,y,z+dz*off-dx*width];
  if(prev)R.quad(prev[0],prev[1],b,a,color,1);prev=[a,b];
 }
}
function rice(z0,z1,detailed){
 const start=first();
 let rows=detailed?24:13,step=detailed?.39:.73;
 for(let z=z0+.18;z<z1;z+=step)for(let side of [-1,1])for(let j=0;j<rows;j++){
  // Wider row spacing across the field; occasional irregular tuft.
  const lateral=detailed?(j<12?j*.50:6+(j-12)*.69):j*1.08;
  let x=side*(1.83+lateral+(rand()-.5)*.12),zz=z+(rand()-.5)*.15,h=.69+rand()*.23;
  const leafCount=detailed?(j<8?5:3):3;
  for(let k=0;k<leafCount;k++){
   const a=k*2.399+rand()*.75,sw=.012+rand()*.014,lean=.13+rand()*.27;
   leaf(x+(rand()-.5)*.09,zz+(rand()-.5)*.08,h*(.78+rand()*.22),a,sw,lean,detailed&&j<8?2:1,
        [.078+rand()*.068,.18+rand()*.095,.047+rand()*.052]);
  }
  if(detailed&&j<4&&rand()>.28){
   // A narrow bent seed head, actual geometry rather than an overlay.
   leaf(x,zz,h*.97,rand()*6.28,.013,.11,2,[.27,.28,.10]);
  }
 }
 if(detailed)for(let z=z0;z<z1;z+=.72)for(let side of [-1,1]){
  if(rand()<.4)continue;let x=side*(1.48+rand()*.13);
  for(let k=0;k<3;k++)leaf(x,z,.16+rand()*.20,rand()*6.28,.007,.14,2,[.12,.23,.075],roadHeight(x,z)-.045);
 }
 return {start,count:first()-start};
}
for(let z=-36;z<240;z+=12){
 const hi=rice(z,Math.min(z+12,240),true),lo=rice(z,Math.min(z+12,240),false);
 chunks.push({z:z+6,hi,lo});
}
const count=first(),buf=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(R.arr),gl.STATIC_DRAW);R.arr=null;
for(let [name,size,offset] of [['p',3,0],['n',3,3],['col',3,6],['uv',2,9],['kind',1,11]]){let loc=gl.getAttribLocation(R.program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,48,offset*4)}
let U={};for(let n of ['eye','yaw','pitch','aspect','forward','lamp','red','skyAnger','roadJoin'])U[n]=gl.getUniformLocation(R.program,n);
function visibleRange(list,z,distance){
 const nearby=list.filter(c=>Math.abs(c.z-z)<=distance+6);
 if(!nearby.length)return [];
 const a=nearby[0],b=nearby[nearby.length-1];
 return [{start:a.start,count:b.start+b.count-a.start}];
}
function ranges(z,quality){
 // Road mesh is continuous, so adjacent 12m chunks form one draw call.
 // Beyond the dark fog there is no visible terrain to submit. Other scenes
 // retain full geometry to avoid altering the existing return/ending staging.
 const result=R.roadNight?[...visibleRange(roadChunks,z,40),...visibleRange(rockChunks,z,30),{start:foregroundEnd,count:staticCount-foregroundEnd}]:[{start:0,count:staticCount}];
 // No need to submit high-detail rice hidden by the new darkness.
 const far=R.roadNight?Math.min(quality.far,34):quality.far;
 const near=R.roadNight?Math.min(quality.near,[19,22,28][quality.level]):quality.near;
 for(const chunk of chunks){const d=Math.abs(chunk.z-z);if(d>far+6)continue;result.push(d<=near?chunk.hi:chunk.lo);}
 return result;
}
function draw(z){
 const selected=ranges(z,R.quality);
 for(const r of selected)gl.drawArrays(gl.TRIANGLES,r.start,r.count);
}
function shadowCasters(z){
 // Static geometry includes road, poles and background structures.
 // Avoid vegetation as a caster: its dynamic bend is in the main shader.
 return [...visibleRange(roadChunks,z,29),...visibleRange(rockChunks,z,20),{start:foregroundEnd,count:staticCount-foregroundEnd}].map(r=>({...r,buf}));
}
return Object.freeze({
 get U(){return U;},get box(){return box;},get buf(){return buf;},get count(){return count;},
 get draw(){return draw;},get ranges(){return ranges;},get shadowCasters(){return shadowCasters;}
});
}
