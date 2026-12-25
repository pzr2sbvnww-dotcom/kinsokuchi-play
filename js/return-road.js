export const RETURN_SPEED=1.8,RETURN_RUN_MULTIPLIER=2.8,RETURN_SECONDS=20;
export const RETURN_METRES=RETURN_SPEED*RETURN_RUN_MULTIPLIER*RETURN_SECONDS;
const START=101,RECOGNIZE=3.8;
export const returnSpawn=()=>({x:0,z:START,yaw:0});
// Two local views of one continuous road. Both ends approach the same house.
// Reversing backs away from the building instead of accumulating a step counter.
export function yardView(P){
 const side=P.pz<START?-1:1,metres=Math.abs(P.pz-START);
 return {px:P.px*side,pz:RECOGNIZE+metres-RETURN_METRES,yaw:P.yaw+(side<0?Math.PI:0),
  pitch:P.pitch,lamp:P.lamp,side,reached:metres>=RETURN_METRES-1e-7};
}
export function roadView(P,side){
 return {px:P.px*side,pz:START+side*(P.pz-RECOGNIZE+RETURN_METRES),yaw:P.yaw-(side<0?Math.PI:0),pitch:P.pitch};
}
// Match the two meshes at the verge in front of the house.
export function drawApproach(ctx,P,atHouse,side,bob){
 const {gl,program}=ctx.renderer,{U}=ctx.terrain;
 const local=atHouse?P:yardView(P),road=atHouse?roadView(P,side):P;
 const sign=atHouse?side:local.side;
 function camera(v){
  gl.uniform3f(U.eye,v.px,1.65+bob,v.pz);gl.uniform1f(U.yaw,v.yaw);
  gl.uniform3f(U.forward,Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch));
 }
 camera(road);
 gl.uniform2f(U.roadJoin,sign,8-local.pz+sign*road.pz);
 ctx.terrain.draw(road.pz);
 gl.uniform2f(U.roadJoin,0,0);
 if(local.pz< -33)return;
 camera(local);
 gl.uniform2f(U.roadJoin,-1,-8);
 ctx['return-yard'].draw(local);
 gl.useProgram(program);gl.uniform2f(U.roadJoin,0,0);
 ctx.soumei.draw({x:local.px,z:local.pz,yaw:local.yaw,pitch:local.pitch,lamp:P.lamp,bob,enabled:true});
}
