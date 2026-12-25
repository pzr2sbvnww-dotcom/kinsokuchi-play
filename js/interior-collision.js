import {touchesDoor} from "./fusuma.js?v=20261225-v11";
import {walls,INTERIOR_OBSTACLES_1,INTERIOR_OBSTACLES_2} from './interior-layout.js?v=20261225-v11';
const obstacles=[[],walls[1].concat(INTERIOR_OBSTACLES_1),walls[2].concat(INTERIOR_OBSTACLES_2)];
export function blocked(x,z,floor=1,r=.18,doors){
 if(Math.abs(x-(floor===2?20:0))>6.82-r||z<-.79+r||z>9.80-r)return true;
 return !!doors?.some(d=>touchesDoor(d,x,z,r))||obstacles[floor].some(([a,b,w,d])=>Math.abs(x-a)<w/2+r&&Math.abs(z-b)<d/2+r);
}
export function moveInterior(x,z,dx,dz,floor=1,doors){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.06));
 for(let i=0;i<n;i++){if(!blocked(x+dx/n,z,floor,.18,doors))x+=dx/n;if(!blocked(x,z+dz/n,floor,.18,doors))z+=dz/n}
 return {x,z};
}
export function clearContact(x,z,px,pz,floor=1,r=0,doors){
 const n=Math.max(1,Math.ceil(Math.hypot(px-x,pz-z)/.04));
 for(let i=1;i<n;i++)if(blocked(x+(px-x)*i/n,z+(pz-z)*i/n,floor,r,doors))return false;
 return true;
}
