// Floor-one navigation. Build a small walkable grid once from the actual
// collision plan; route through doors and around furnishings, never teleport.
import {blocked,moveInterior} from './interior-collision.js?v=20261217-yard13';
import {groundX,BEDROOM_CUPBOARD} from './interior-layout.js?v=20261217-yard13';
const STEP=.25;
const grid=[];
for(let xi=-21;xi<=21;xi++)for(let zi=-3;zi<=36;zi++){
 const x=xi*STEP,z=zi*STEP;if(!blocked(x,z))grid.push({x,z,xi,zi,key:xi+','+zi});
}
const nodes=new Map(grid.map(p=>[p.key,p]));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function traversable(a,b){const n=Math.max(1,Math.ceil(distance(a,b)/.055));for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true}
function nearest(p){let best=null,d=Infinity;for(const n of grid){const v=distance(p,n);if(v<d&&traversable(p,n)){best=n;d=v}}return best}
export function planPath(start,end){
 if(traversable(start,end))return [{...end}];
 const a=nearest(start),b=nearest(end);if(!a||!b)return [];
 const q=[a],via=new Map([[a.key,null]]);
 for(let i=0;i<q.length;i++){const n=q[i];if(n===b)break;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const m=nodes.get((n.xi+dx)+','+(n.zi+dz));if(m&&!via.has(m.key)&&traversable(n,m)){via.set(m.key,n);q.push(m)}}
 }
 if(!via.has(b.key))return [];
 const path=[end];for(let n=b;n;n=via.get(n.key))path.push({x:n.x,z:n.z});path.reverse();
 // String-pull across open space: avoid visibly grid-shaped movement.
 const smooth=[];let p=start;for(let i=0;i<path.length;){let j=path.length-1;while(j>i&&!traversable(p,path[j]))j--;smooth.push(path[j]);p=path[j];i=j+1}return smooth;
}
export function pathLength(start,path){let d=0,p=start;for(const q of path){d+=distance(p,q);p=q}return d}
export function followPath(pos,path,metres){let moved=0;while(path.length&&metres>1e-8){const t=path[0],d=distance(pos,t);if(d<1e-6){path.shift();continue}const v=Math.min(metres,d),next=moveInterior(pos.x,pos.z,(t.x-pos.x)*v/d,(t.z-pos.z)*v/d),step=distance(pos,next);if(step<1e-8)break;pos=next;moved+=step;metres-=step;if(distance(pos,t)<1e-5)path.shift()}return {pos,moved}}
export const PATROL_POINTS=Object.freeze([
 {x:0,z:7.35},{x:0,z:4.4},{x:groundX(-2.2),z:4.4},
 {x:0,z:4.4},{x:0,z:1.45},{x:groundX(-2.3),z:1.45},
 {x:0,z:1.45},{x:groundX(2.3),z:1.45},{x:0,z:1.45},
 {x:0,z:4.4},{x:groundX(2.25),z:4.4},{x:0,z:4.4},
 {x:0,z:7.35},{x:groundX(-2.45),z:7.85},{x:0,z:7.35},{x:groundX(2.3),z:7.35}
].map(Object.freeze));
export const BOARD_APPROACH=Object.freeze({x:BEDROOM_CUPBOARD.cameraX,z:BEDROOM_CUPBOARD.cameraZ-.82});
export function createPatrol(start=BOARD_APPROACH,startIndex=0){
 let pos={...start},index=startIndex,path=[];
 return {get pos(){return pos},step(metres){
  if(!path.length){path=planPath(pos,PATROL_POINTS[index]);index=(index+1)%PATROL_POINTS.length}
  const r=followPath(pos,path,metres);pos=r.pos;return r;
 }};
}
