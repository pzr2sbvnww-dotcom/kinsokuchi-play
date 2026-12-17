// Post-escape road: count actual longitudinal travel, not elapsed time.
export const RETURN_SPEED=1.8,RETURN_RUN_MULTIPLIER=2.8,RETURN_SECONDS=20;
export const RETURN_METRES=RETURN_SPEED*RETURN_RUN_MULTIPLIER*RETURN_SECONDS;
// Give the full distance in either direction inside the road/vegetation bounds.
export const returnSpawn=shedZ=>({x:0,z:101,yaw:Math.PI});
export function returnTravel(total,oldZ,newZ){
 const metres=total+Math.abs(newZ-oldZ);
 return {metres,reached:metres>=RETURN_METRES-1e-7};
}
export const WARP_STATIC=.85,WARP_SWAP=4.05,WARP_END=7.45;
export function returnFarmhousePose(doorZ){return {x:0,z:doorZ-10.8,yaw:0,pitch:.12}}
