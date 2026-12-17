// Low-profile, deterministic floor litter. Decorative only: never adds collision,
// covers the stairwell or changes the diary locations. Ground floor uses plan X.
import {blocked} from './interior-collision.js?v=20261217-yard13';
import {groundX} from './interior-layout.js?v=20261217-yard13';
import {M} from './interior-architecture.js?v=20261217-yard13';
export function buildDebris({tri,quad}){
 let seed=341998;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 // Distinct scattered clusters, including corridors, storage and kitchen.
 // [centre x,z, horizontal spread, depth spread, count, tatami height]
 const clusters=[[-.4,.65,.68,.8,11,0],[.42,2.65,.63,.9,14,0],[-.42,5.38,.60,.95,14,0],[.51,7.3,.51,.63,8,0],
  [-2.2,1.4,.8,.9,13,0],[-2.00,4.35,.28,.55,8,.084],[2.65,4.35,.7,1.0,16,0],[2.1,7.1,.34,.7,9,.084],[2.68,1.55,.56,.7,10,0],
  [17.2,1.65,.65,1.0,15,0],[19.5,2.8,.8,.95,17,0],[22.6,4.45,.85,1.0,16,0],[21.6,6.5,.75,.55,12,0],[23.2,2.1,.44,.7,12,0]];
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
