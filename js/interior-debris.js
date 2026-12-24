// Low-profile, deterministic floor litter. Decorative only: never adds collision,
// covers the stairwell or changes the diary locations. Ground floor uses plan X.
import {blocked} from './interior-collision.js?v=20261225-v9';
import {groundX} from './interior-layout.js?v=20261225-v9';
import {M} from './interior-architecture.js?v=20261225-v9';
export function buildDebris({tri,quad}){
 let seed=341998;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 // Distinct scattered clusters, including corridors, storage and kitchen.
 // [centre x,z, horizontal spread, depth spread, count, tatami height]
 const clusters=[[-.15,.65,.48,.85,12,0],[.08,3.59,.46,1.35,17,0],[1.52,2,.55,.55,10,0],
 [-2.12,1.91,1.5,1.21,23,.08],[-2.72,5.43,1.25,1.24,19,.08],[2.48,5.44,1.43,1.12,22,0],
 [18.92,1.1,2.45,1.27,32,.08],[20.21,3.35,3.22,.41,21,0],[20.12,5.33,3.42,1.06,23,.08]];
 const counts={paper:0,wood:0,waste:0};
 for(const [cx,cz,rx,rz,n,height] of clusters){
  const floor=cx>10?2:1;
  for(let i=0;i<n;i++){
   const x=cx+(rand()*2-1)*rx,z=cz+(rand()*2-1)*rz;
   const wx=floor===1?groundX(x):x;if(blocked(wx,z,floor,.22))continue;
   const a=rand()*Math.PI*2,cs=Math.cos(a),sn=Math.sin(a),type=rand();
   const at=(u,v,h=0)=>[x+u*cs-v*sn,height+.008+h,z+u*sn+v*cs];
   if(type<.50){
    // Fibrous torn, creased paper, not another rectangular furniture element.
    counts.paper++;const w=.095+rand()*.14,d=.09+rand()*.13,c=[.35+rand()*.16,.315+rand()*.12,.235+rand()*.09];
    const p=[at(-w,-d,.005),at(w*.85,-d*.92,.017),at(w,d*.40,.01),at(w*.7,d,.026),at(-w*.78,d*.91,.003),at(-w*.87,d*.3,.014)];
    const mid=at(.01,0,.012+rand()*.018);
    for(let j=0;j<p.length;j++)tri(p[j],p[(j+1)%p.length],mid,c.map(v=>v*(.80+.18*(j%3))),M.page);
    // Two faded ink traces on a subset of larger pages.
    if(i%3===0){for(let j=0;j<2;j++){let zz=(j-.5)*d*.54;quad(at(-w*.42,zz,.037),at(w*.37,zz,.037),at(w*.30,zz+.006,.038),at(-w*.46,zz+.005,.037),[.17,.15,.12],M.page)}}
   }else if(type<.81){
    counts.wood++;const len=.18+rand()*.25,w=.026+rand()*.05,h=.021+rand()*.035,c=[.20+rand()*.1,.13+rand()*.06,.073+rand()*.045];
    const l=at(-len/2,-w),r=at(len/2,w*.15),t=at(len*.32,w),q=at(-len*.46,w*.8),lt=at(-len/2,-w,h),rt=at(len/2,w*.15,h*.25),tt=at(len*.32,w,h*.9),qt=at(-len*.46,w*.8,h);
    quad(lt,rt,tt,qt,c,M.wood);quad(l,r,rt,lt,c.map(v=>v*.72),M.wood);quad(q,qt,tt,t,c.map(v=>v*.8),M.wood);
   }else{
    counts.waste++;const r=.035+rand()*.06,c=[.13+rand()*.08,.12+rand()*.08,.09+rand()*.06],top=at(.02,.01,.024+rand()*.042);
    for(let j=0;j<5;j++){const a=j*Math.PI*2/5,b=(j+1)*Math.PI*2/5;tri(at(Math.cos(a)*r,Math.sin(a)*r),at(Math.cos(b)*r,Math.sin(b)*r),top,c.map(v=>v*(.8+.24*rand())),M.cloth)}
   }
  }
 }
 return counts;
}
