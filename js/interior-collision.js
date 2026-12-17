import {groundX,GROUND_SCALE,DOOR_OFFSET,DOOR_SECTION_DEPTH,INTERIOR_OBSTACLES_1,INTERIOR_OBSTACLES_2,REAR_LIMIT,REAR_WALL} from "./interior-layout.js?v=20261217-yard13";
// Match the solid partitions in farmhouse-interior.js. Coordinates are metres.
const walls=[];
for(const z of [2.92,5.88])for(const x of [-2.85,2.85])walls.push([groundX(x),z,3.6*GROUND_SCALE,.13]);
for(const x of [-1.18,1.18])for(const z of [1.45,4.4,7.35])for(const dz of [-DOOR_OFFSET,DOOR_OFFSET])walls.push([groundX(x),z+dz,.13*GROUND_SCALE,DOOR_SECTION_DEPTH]);
for(const x of [-1.18,1.18])walls.push([groundX(x),(8.395+REAR_WALL)/2,.13*GROUND_SCALE,REAR_WALL-8.395]);
const groundObstacles=[...walls,...INTERIOR_OBSTACLES_1];
export function blocked(x,z,floor=1,r=.18){
 if(x<(floor===2?15.7:groundX(-4.45))||x>(floor===2?24.4:groundX(4.45))||z<-.9||z>REAR_LIMIT)return true;
 return (floor===1?groundObstacles:INTERIOR_OBSTACLES_2).some(([a,b,w,d])=>Math.abs(x-a)<w/2+r&&Math.abs(z-b)<d/2+r);
}
export function moveInterior(x,z,dx,dz,floor=1){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.06));
 for(let i=0;i<n;i++){if(!blocked(x+dx/n,z,floor))x+=dx/n;if(!blocked(x,z+dz/n,floor))z+=dz/n}
 return {x,z};
}
export function chaseTarget(x,z,px,pz){
 const side=v=>Math.abs(v)>groundX(1.42)?Math.sign(v):0;
 const door=v=>v<2.92?1.45:v<5.88?4.4:7.35;
 if(side(x)&& (side(x)!==side(px)||door(z)!==door(pz)))return Math.abs(z-door(z))>.12?{x,z:door(z)}:{x:0,z:door(z)};
 if(side(px)&&!side(x))return Math.abs(z-door(pz))>.12?{x:0,z:door(pz)}:{x:px,z:door(pz)};
 return {x:px,z:pz};
}

// No capture through solid partitions. Point samples suffice for the short contact distance.
export function clearContact(x,z,px,pz,floor=1){const n=Math.max(1,Math.ceil(Math.hypot(px-x,pz-z)/.04));for(let i=1;i<n;i++){if(blocked(x+(px-x)*i/n,z+(pz-z)*i/n,floor,0))return false}return true}
