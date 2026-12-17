// Shared first-floor plan: geometry, collision, interactions and guidance use the same coordinates.
// Keep the original room arrangement, widen the horizontal footprint and door openings.
export const GROUND_SCALE=1.24;
export const groundX=x=>x*GROUND_SCALE;
export const CORRIDOR_EDGE=1.18;
export const DOOR_OFFSET=1.045;
export const DOOR_SECTION_DEPTH=.79;
export const DOOR_OPENING=2*DOOR_OFFSET-DOOR_SECTION_DEPTH; // 1.30 m
export const CHASE=Object.freeze({speed:2.05,startSpeed:.65,rampSeconds:1.1,captureRadius:.65,hideRadius:2.35});
export function chaseSpeed(seconds){return CHASE.startSpeed+(CHASE.speed-CHASE.startSpeed)*Math.min(1,Math.max(0,seconds/CHASE.rampSeconds))}

// Upstairs x coordinates are offset by 20 from the ground-floor plan.
// The stairwell is a real rectangular opening in the upper floor, not a prop.
export const REAR_WALL=9.55,REAR_LIMIT=9.10;
const rearInside=REAR_WALL-.09;
function wallCloset(x,width,depth,cameraX){const z=rearInside-depth/2,front=rearInside-depth;return Object.freeze({x,z,width,depth,standZ:front-.62,cameraX,cameraZ:front-.22})}
export const BEDROOM_CUPBOARD=wallCloset(3.65,1.82,.74,groundX(3.65));
export const UPSTAIRS_CLOSET=wallCloset(23.40,2.15,1.38,22.7);
export const CLOSET_WANDERER=Object.freeze({x:UPSTAIRS_CLOSET.cameraX,z:UPSTAIRS_CLOSET.cameraZ-.8});
export const STAIR=Object.freeze({x0:15.72,x1:18.70,z0:6.12,z1:7.22,depth:3.05,steps:14});
export const STAIRS_1=Object.freeze({x:groundX(-2.8),z:8.15});
export const STAIRS_2=Object.freeze({x:19.05,z:6.67});
export const ARCHIVE_ITEMS=Object.freeze([17.35,18.72,20.09,21.46,22.83].map((x,i)=>Object.freeze({i,x,z:-.48,standZ:.65})));
export const ARCHIVE_DESK=Object.freeze({x:20.09,z:-.63,width:6.78,depth:.79,height:.74});
export const INSPECT_POINTS=Object.freeze({
 clock:[groundX(-2.48),5.04],dishes:[groundX(3.38),4.38],
 tap:[groundX(3.25),1.24],storage:[groundX(-3.35),1.60]
});
// Shared large furniture footprints. Small, low objects (cushions/futons) remain walkable.
// First-floor coordinates use the original room plan before horizontal scale.
const first=[
 [-4.25,1.45,.66,2.0], // storage chest
 [-3.55,4.42,1.15,.88], // low tea table
 [-3.53,5.57,1.38,.34], // tea cabinet
 [4.18,4.42,.73,2.54], // continuous kitchen cabinetry
 [4.13,1.05,.81,1.52], // bath
 [BEDROOM_CUPBOARD.x,BEDROOM_CUPBOARD.z,BEDROOM_CUPBOARD.width,BEDROOM_CUPBOARD.depth], // built-in bedroom cupboard
 [((STAIR.x0+STAIR.x1)/2)-20,(STAIR.z0+STAIR.z1)/2,STAIR.x1-STAIR.x0,STAIR.z1-STAIR.z0],
];
export const INTERIOR_OBSTACLES_1=Object.freeze(first.map(([x,z,w,d])=>Object.freeze([groundX(x),z,w*GROUND_SCALE,d])));
export const INTERIOR_OBSTACLES_2=Object.freeze([
 [(STAIR.x0+STAIR.x1)/2,(STAIR.z0+STAIR.z1)/2,STAIR.x1-STAIR.x0,STAIR.z1-STAIR.z0],
 [ARCHIVE_DESK.x,ARCHIVE_DESK.z,ARCHIVE_DESK.width,ARCHIVE_DESK.depth],
 [15.83,1.05,.61,1.72],[15.83,3.23,.61,1.72],[24.16,1.40,.62,2.18],[24.16,4.13,.62,1.6],
 [UPSTAIRS_CLOSET.x,UPSTAIRS_CLOSET.z,UPSTAIRS_CLOSET.width,UPSTAIRS_CLOSET.depth],
].map(Object.freeze));
