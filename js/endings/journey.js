// The two encounters share continuous world coordinates. All distances are metres.
export const NORTH_MEET=17.4, NORTH_TRAP=101.8, FIELD_BRANCH=16.2, FIELD_MEET=28.0, FIELD_TRAP=78.4;
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function pathCenter(kind,z){return kind==='north'?Math.sin((z-34)*.16)*.75*smooth(34,89,z):0}
export const landscapeFor=kind=>kind==='north'?'road-journey':'field-journey';
export const severity=(kind,z)=>kind==='north'?smooth(29,99,z):smooth(34,75.6,z);
export const journeyAnger=(kind,z)=>.62+(kind==='north'?.12:.035)*severity(kind,z);
export function noiseStrength(z,time){
 const a=severity('north',z);
 // Long, gentle interference pulses with increasing persistence, no hard flashes.
 const pulse=.18+.82*Math.pow(.5+.5*Math.sin(time*1.25+.4*Math.sin(time*.43)),3);
 return Math.min(.32,a*(.035+.285*(a*.55+(1-a*.55)*pulse)));
}
export function createJourney(kind){
 return {kind,mode:'waiting',x:kind==='north'?1.12:.66,z:kind==='north'?NORTH_MEET:FIELD_MEET,heading:Math.PI,time:0,pace:0,peak:0,anger:.62,noise:0,playerZ:null,focus:0,align:0,rescueBlend:0};
}
export function advanceJourney(j,P,dt,walking){
 const playerDz=j.playerZ===null?0:P.pz-j.playerZ;j.playerZ=P.pz;
 j.rescueBlend+=(Number(j.mode==='rescue')-j.rescueBlend)*(1-Math.exp(-dt*4));
 j.time+=dt;j.peak=Math.max(j.peak,P.pz);j.anger=journeyAnger(j.kind,j.peak);
 j.noise=j.kind==='north'?noiseStrength(j.peak,j.time)*(1-.65*j.rescueBlend):0;
 // Ease back to the direction of travel once the initial encounter ends.
 // After this brief camera transition the player has full control.
 if(j.align>0){const target=Math.atan2(pathCenter(j.kind,P.pz+4)-P.px,4),delta=Math.atan2(Math.sin(target-P.yaw),Math.cos(target-P.yaw));const k=1-Math.exp(-dt*8);P.yaw+=delta*k;j.align=Math.max(0,j.align-dt)}
 if(j.focus>0){const yaw=Math.atan2(j.x-P.px,j.z-P.pz),delta=Math.atan2(Math.sin(yaw-P.yaw),Math.cos(yaw-P.yaw));const k=1-Math.exp(-dt*5);P.yaw+=delta*k;P.pitch+=(0-P.pitch)*k;j.focus=Math.max(0,j.focus-dt)}
 if(j.mode!=='follow'){j.pace=0;return}
 const targetZ=P.pz+2.8,targetX=pathCenter(j.kind,targetZ)+(j.kind==='north'?.46:.05);
 // Retain the actual position when stopped, then move ahead with the player.
 // Capped speed prevents teleportation when reversing or sprinting.
 const dz=targetZ-j.z-playerDz,dx=targetX-j.x;
 const maxSpeed=walking?5.8:2.2,step=Math.min(1,dt*3),distance=Math.hypot(dx,dz),amount=Math.min(step,maxSpeed*dt/Math.max(.001,distance));
 const mx=dx*amount,mz=dz*amount+Math.max(-maxSpeed*dt,Math.min(maxSpeed*dt,playerDz));
 j.x+=mx;j.z+=mz;j.pace=Math.hypot(mx,mz)/Math.max(.001,dt);
 if(walking&&j.pace>.15)j.heading=Math.atan2(mx,mz);
 else if(!walking)j.heading=Math.atan2(P.px-j.x,P.pz-j.z);
}
