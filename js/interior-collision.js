import {walls,INTERIOR_OBSTACLES_1,INTERIOR_OBSTACLES_2} from './interior-layout.js?v=20261225-v9';
const obstacles=[[],walls[1].concat(INTERIOR_OBSTACLES_1),walls[2].concat(INTERIOR_OBSTACLES_2)];
export function blocked(x,z,floor=1,r=.18){
 if(Math.abs(x-(floor===2?20:0))>4.32-r||z<-.79+r||z>6.80-r)return true;
 return obstacles[floor].some(([a,b,w,d])=>Math.abs(x-a)<w/2+r&&Math.abs(z-b)<d/2+r);
}
export function moveInterior(x,z,dx,dz,floor=1){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.06));
 for(let i=0;i<n;i++){if(!blocked(x+dx/n,z,floor))x+=dx/n;if(!blocked(x,z+dz/n,floor))z+=dz/n}
 return {x,z};
}
export function clearContact(x,z,px,pz,floor=1,r=0){
 const n=Math.max(1,Math.ceil(Math.hypot(px-x,pz-z)/.04));
 for(let i=1;i<n;i++)if(blocked(x+(px-x)*i/n,z+(pz-z)*i/n,floor,r))return false;
 return true;
}
