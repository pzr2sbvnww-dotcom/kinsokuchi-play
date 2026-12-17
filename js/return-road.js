// Post-escape road: an impossible loop. Only actual longitudinal travel counts.
// The farmhouse is revealed by a disruptive blackout, not by spawning in sight.
export const RETURN_SECONDS=25,RETURN_SPEED=1.8,RETURN_METRES=RETURN_SECONDS*RETURN_SPEED;
export const returnSpawn=shedZ=>({x:0,z:shedZ+64,yaw:Math.PI});
export function returnTravel(total,oldZ,newZ){
 const metres=total+Math.abs(newZ-oldZ);
 return {metres,reached:metres>=RETURN_METRES-1e-7};
}
export const WARP_STATIC=.85,WARP_SWAP=4.05,WARP_END=7.45;
export function returnFarmhousePose(doorZ){return {x:0,z:doorZ-10.8,yaw:0,pitch:.12}}
