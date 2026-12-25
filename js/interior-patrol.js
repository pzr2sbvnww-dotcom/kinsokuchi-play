// Two-floor navigation. Build a small walkable grid once from the actual
// collision plan; route through doors and around furnishings, never teleport.
import {blocked,moveInterior} from './interior-collision.js?v=20261225-v11';
const STEP=.25;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function navigation(floor){
const grid=[];
for(let xi=-27;xi<=27;xi++)for(let zi=-3;zi<=39;zi++){
 const x=xi*STEP+(floor===2?20:0),z=zi*STEP;if(!blocked(x,z,floor))grid.push({x,z,xi,zi,key:xi+','+zi});
}
const nodes=new Map(grid.map(p=>[p.key,p]));
function traversable(a,b){const n=Math.max(1,Math.ceil(distance(a,b)/.055));for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,floor))return false;return true}
// Walls and furniture are static. Reuse grid edges across all three pursuers.
function neighbors(n){
 if(n.edges)return n.edges;
 const edges=[];
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const m=nodes.get((n.xi+dx)+','+(n.zi+dz));
  if(m&&traversable(n,m))edges.push(m);
 }
 return n.edges=edges;
}
function nearest(p){let best=null,d=Infinity;for(const n of grid){const v=(p.x-n.x)**2+(p.z-n.z)**2;if(v<d&&traversable(p,n)){best=n;d=v}}return best}
function planPath(start,end){
 if(traversable(start,end))return [{...end}];
 const a=nearest(start),b=nearest(end);if(!a||!b)return [];
 const q=[a],via=new Map([[a.key,null]]);
 for(let i=0;i<q.length;i++){const n=q[i];if(n===b)break;
  for(const m of neighbors(n))if(!via.has(m.key)){via.set(m.key,n);q.push(m)}
 }
 if(!via.has(b.key))return [];
 const path=[end];for(let n=b;n;n=via.get(n.key))path.push({x:n.x,z:n.z});path.reverse();
 // String-pull across open space: avoid visibly grid-shaped movement.
 const smooth=[];let p=start;for(let i=0;i<path.length;){let j=path.length-1;while(j>i&&!traversable(p,path[j]))j--;smooth.push(path[j]);p=path[j];i=j+1}return smooth;
}
return planPath;
}
const routes=[];
export function planPath(start,end,floor=1){
 return (routes[floor]??=navigation(floor))(start,end);
}
export function pathLength(start,path){let d=0,p=start;for(const q of path){d+=distance(p,q);p=q}return d}
export function followPath(pos,path,metres,floor=1,doors){let moved=0;while(path.length&&metres>1e-8){const t=path[0],d=distance(pos,t);if(d<1e-6){path.shift();continue}const v=Math.min(metres,d),next=moveInterior(pos.x,pos.z,(t.x-pos.x)*v/d,(t.z-pos.z)*v/d,floor,doors),step=distance(pos,next);if(step<1e-8)break;pos=next;moved+=step;metres-=step;if(distance(pos,t)<1e-5)path.shift()}return {pos,moved}}
