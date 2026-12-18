// Continuous world coordinates and route-specific motion. Distances are metres.
export const NORTH_MEET=17.4, NORTH_CHASE=230.4, CHASE_METRES=50.4, NORTH_TRAP=283.6, FIELD_BRANCH=16.2, FIELD_MEET=28, FIELD_TRAP=78.4;
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function pathCenter(kind,z){return kind==='north'?Math.sin((z-65)*.075)*.95*smooth(65,240,z):0}
export const landscapeFor=kind=>kind==='north'?'road-journey':'field-journey';
export const severity=(kind,z)=>kind==='north'?smooth(38,NORTH_TRAP-2.8,z):smooth(34,75.6,z);
export const journeyAnger=(kind,z)=>kind==='north'?.13+.61*severity(kind,z):.62+.035*severity(kind,z);
export function noiseStrength(z,time){
 const a=severity('north',z),pulse=.18+.82*Math.pow(.5+.5*Math.sin(time*1.25+.4*Math.sin(time*.43)),3);
 return Math.min(.24,a*(.025+.215*(a*.55+(1-a*.55)*pulse)));
}
export function createJourney(kind){
 return {kind,mode:'waiting',x:kind==='north'?1.12:.66,z:kind==='north'?NORTH_MEET:FIELD_MEET,heading:Math.PI,time:0,pace:0,peak:0,anger:journeyAnger(kind,0),noise:0,playerZ:null,focus:0,align:0,rescueBlend:0,hand:false,gait:0,sink:0,sinkTime:0,encroach:0,enemy:null,focusEnemy:0};
}
export function beginPursuit(j,P){
 j.enemy={x:pathCenter('north',P.pz-12.5),z:P.pz-12.5,phase:'warning',pace:0,heading:0,gait:0};
}
export function startPursuit(j,P){if(!j.enemy)beginPursuit(j,P);j.enemy.phase='running';j.align=.7;}
export function restartPursuit(j,P,z){P.px=pathCenter('north',z);P.pz=z;P.yaw=0;P.pitch=0;j.x=P.px+.4;j.z=z+2.8;j.playerZ=z;beginPursuit(j,P);startPursuit(j,P);}
export function chaseCaught(j,P){return j?.enemy?.phase==='running'&&Math.hypot(j.enemy.x-P.px,j.enemy.z-P.pz)<1.45}
export function advanceJourney(j,P,dt,walking){
 const playerDz=j.playerZ===null?0:P.pz-j.playerZ;j.playerZ=P.pz;
 j.rescueBlend+=(Number(j.mode==='rescue')-j.rescueBlend)*(1-Math.exp(-dt*4));
 j.time+=dt;j.peak=Math.max(j.peak,P.pz);j.anger=journeyAnger(j.kind,j.peak);
 j.noise=j.kind==='north'?noiseStrength(j.peak,j.time)*(1-.65*j.rescueBlend):0;
 if(j.enemy){
  const e=j.enemy,active=e.phase==='running'||e.phase==='rescue';
  if(active){const dx=P.px-e.x,dz=P.pz-e.z,dist=Math.hypot(dx,dz),speed=e.phase==='running'?5.43:1.95,amount=Math.min(speed*dt,Math.max(0,dist-(e.phase==='rescue'?1.2:0)));
   if(dist>.001){e.x+=dx/dist*amount;e.z+=dz/dist*amount;e.heading=Math.atan2(dx,dz)}
   e.pace=amount/Math.max(.001,dt);e.gait+=amount*2.5;
  }else e.pace=0;
 }
 if(j.mode==='rescue'&&j.kind==='north'){
  j.sinkTime+=dt;j.sink=.665*smooth(.4,10,j.sinkTime);j.encroach=smooth(.2,10,j.sinkTime);
 }else if(j.mode==='gone'&&j.kind==='north'){j.encroach=smooth(.2,10,j.sinkTime);}
 if(j.align>0){const target=Math.atan2(pathCenter(j.kind,P.pz+4)-P.px,4),delta=Math.atan2(Math.sin(target-P.yaw),Math.cos(target-P.yaw)),k=1-Math.exp(-dt*8);P.yaw+=delta*k;j.align=Math.max(0,j.align-dt)}
 if(j.focusEnemy>0&&j.enemy){const yaw=Math.atan2(j.enemy.x-P.px,j.enemy.z-P.pz),delta=Math.atan2(Math.sin(yaw-P.yaw),Math.cos(yaw-P.yaw)),k=1-Math.exp(-dt*7);P.yaw+=delta*k;P.pitch*=1-k;j.focusEnemy=Math.max(0,j.focusEnemy-dt)}
 if(j.focus>0){const yaw=Math.atan2(j.x-P.px,j.z-P.pz),delta=Math.atan2(Math.sin(yaw-P.yaw),Math.cos(yaw-P.yaw)),k=1-Math.exp(-dt*5);P.yaw+=delta*k;P.pitch+=(-.1-P.pitch)*k;j.focus=Math.max(0,j.focus-dt)}
 if(j.mode!=='follow'){j.pace=0;return}
 const ahead=j.hand?1.95:2.8,targetZ=P.pz+ahead,targetX=j.hand?clamp(P.px+.58,pathCenter(j.kind,targetZ)-1.03,pathCenter(j.kind,targetZ)+1.03):pathCenter(j.kind,targetZ)+(j.kind==='north'?.22:.05);
 const dz=targetZ-j.z-playerDz,dx=targetX-j.x,maxSpeed=walking?5.8:2.2,step=Math.min(1,dt*3),distance=Math.hypot(dx,dz),amount=Math.min(step,maxSpeed*dt/Math.max(.001,distance));
 const mx=dx*amount,mz=dz*amount+Math.max(-maxSpeed*dt,Math.min(maxSpeed*dt,playerDz));
 j.x+=mx;j.z+=mz;j.pace=Math.hypot(mx,mz)/Math.max(.001,dt);j.gait+=Math.hypot(mx,mz)*2.6;
 if(walking&&j.pace>.15)j.heading=Math.atan2(mx,mz);else if(!walking)j.heading=Math.atan2(P.px-j.x,P.pz-j.z);
}
