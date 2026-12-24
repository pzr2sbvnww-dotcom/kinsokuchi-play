import {sheet,beam,TIMBER,TRIM} from "./rendering/shed-surfaces.js";
// Feature owns its private state. Only the API below is shared.
export const dependencies = ["audio-system","player-state","renderer","shed-event","story","terrain"];
export function init(ctx){
// Separate geometry for the impossible shed; only drawn after the chase begins.
ctx.renderer.arr=[];const shedZ=-22,shedX=3.45,r=ctx.renderer;
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
ctx.terrain.box(shedX,-.19,shedZ,3.8,.18,4.6,[.19,.17,.13]);
sheet(r,[5.25,0,shedZ-2.25],Z,Y,4.5,2.45,{seed:.2});
sheet(r,[1.65,0,shedZ-2.245],Z,Y,1.07,2.45,{seed:.5});
sheet(r,[1.65,0,shedZ+1.175],Z,Y,1.07,2.45,{seed:1.4});
sheet(r,[1.65,2.12,shedZ-1.175],Z,Y,2.35,.33,{seed:1.1});
for(const side of [-1,1]){
 const z=shedZ+side*2.25;
 sheet(r,[1.65,0,z],X,Y,3.6,2.45,{seed:side+2.1});
 sheet(r,[1.65,2.45,z],X,Y,3.6,.5,{seed:side+3.2,top:x=>.5*(1-Math.abs(x-1.8)/1.8)});
 // Structural posts and two horizontal rails behind the thin steel cladding.
 for(const x of [1.73,3.45,5.17])beam(r,[x,0,z-side*.07],Y,2.45,.135,.14,x+side);
 for(const y of [.25,1.38,2.34])beam(r,[1.73,y,z-side*.09],X,3.44,.105,.115,y+side);
}
const roofLen=Math.hypot(2,.5),vL=[2/roofLen,.5/roofLen,0],vR=[2/roofLen,-.5/roofLen,0];
sheet(r,[1.45,2.45,shedZ-2.5],Z,vL,5,roofLen,{seed:.87,depth:.024});
sheet(r,[3.45,2.95,shedZ-2.5],Z,vR,5,roofLen,{seed:1.68,depth:.024});
beam(r,[3.45,2.958,shedZ-2.5],Z,5,.12,.075,4,TRIM);
for(const x of [1.72,5.18]){
 for(const z of [shedZ-1.12,shedZ,shedZ+1.12])if(x>4)beam(r,[x,0,z],Y,2.42,.12,.12,z);
 for(const y of [.25,1.42,2.35])if(x>4)beam(r,[x,y,shedZ-2.16],Z,4.32,.11,.11,y+3);
}
for(const z of [shedZ-2.15,shedZ-.73,shedZ+.73,shedZ+2.15]){
 beam(r,[1.69,2.39,z],vL,1.82,.11,.10,z);
 beam(r,[3.45,2.83,z],vR,1.82,.11,.10,z+1);
}
for(let i=0;i<3;i++)ctx.terrain.box(4.65,.02,shedZ+1.25-i*.43,.55,.32,.38,[.31,.29,.20]);
ctx.terrain.box(4.75,0,shedZ-1.55,.36,.42,.36,[.24,.22,.18],7);
beam(r,[4.9,.10,shedZ-.8],Y,1.7,.045,.045,2);
const shedCount=ctx.renderer.arr.length/12,shedBuf=ctx.renderer.gl.createBuffer();ctx.renderer.gl.bindBuffer(ctx.renderer.gl.ARRAY_BUFFER,shedBuf);ctx.renderer.gl.bufferData(ctx.renderer.gl.ARRAY_BUFFER,new Float32Array(ctx.renderer.arr),ctx.renderer.gl.STATIC_DRAW);
ctx.renderer.arr=[];sheet(r,[1.61,0,shedZ-1.175],Z,Y,2.35,2.12,{seed:.76});
for(const z of [shedZ-1.16,shedZ+1.16])beam(r,[1.61,0,z],Y,2.12,.056,.05,z,TRIM);
for(const y of [.045,2.08])beam(r,[1.61,y,shedZ-1.175],Z,2.35,.06,.06,y,TRIM);
for(const x of [1.54,1.69])beam(r,[x,1.09,shedZ+.655],Z,.25,.075,.075,3,TRIM);
const doorCount=ctx.renderer.arr.length/12,doorBuf=ctx.renderer.gl.createBuffer(),doorData=new Float32Array(ctx.renderer.arr),doorWork=new Float32Array(ctx.renderer.arr);ctx.renderer.gl.bindBuffer(ctx.renderer.gl.ARRAY_BUFFER,doorBuf);ctx.renderer.gl.bufferData(ctx.renderer.gl.ARRAY_BUFFER,doorData,ctx.renderer.gl.DYNAMIC_DRAW);
ctx.renderer.arr=[];
for(const z of [shedZ-1.23,shedZ+1.23])beam(r,[1.57,0,z],Y,2.15,.14,.12,z);
beam(r,[1.57,2.16,shedZ-1.25],Z,3.85,.14,.12,1.2);
beam(r,[1.55,.035,shedZ-1.225],Z,3.85,.07,.04,2,TRIM);
const frameCount=ctx.renderer.arr.length/12,frameBuf=ctx.renderer.gl.createBuffer();ctx.renderer.gl.bindBuffer(ctx.renderer.gl.ARRAY_BUFFER,frameBuf);ctx.renderer.gl.bufferData(ctx.renderer.gl.ARRAY_BUFFER,new Float32Array(ctx.renderer.arr),ctx.renderer.gl.STATIC_DRAW);ctx.renderer.arr=null;
let doorShift=0,doorRattle=0,transition=0,transitionTime=0,fromX=0,fromZ=0,fromYaw=0,testMode=false;
let lastDoorShift=0,lastDoorRattle=0;
function drawDoor(){if(doorShift!==lastDoorShift||doorRattle!==lastDoorRattle){doorWork.set(doorData);for(let i=2;i<doorWork.length;i+=12){doorWork[i]+=doorShift;doorWork[i-2]+=doorRattle;}ctx.renderer.gl.bindBuffer(ctx.renderer.gl.ARRAY_BUFFER,doorBuf);ctx.renderer.gl.bufferSubData(ctx.renderer.gl.ARRAY_BUFFER,0,doorWork);lastDoorShift=doorShift;lastDoorRattle=doorRattle;}mesh(doorBuf,doorCount)}
function stepDoor(dt){if(!transition){if(ctx["shed-event"].inside&&ctx["shed-event"].hidePhase<3){let near=ctx["shed-event"].hidePhase===1?1.98:ctx["shed-event"].hidePhase===2?2.48:2.55;ctx["player-state"].px+=(near-ctx["player-state"].px)*Math.min(1,dt*7);let aimZ=ctx["shed-event"].hidePhase===1?shedZ-1.175+doorShift*.5:shedZ-.45;ctx["player-state"].pz+=(aimZ-ctx["player-state"].pz)*Math.min(1,dt*7);ctx["player-state"].yaw=-Math.PI/2;ctx["player-state"].pitch=-.07;}let target=ctx["shed-event"].inside&&ctx["shed-event"].hidePhase===1?(ctx["shed-event"].hideTime<2?.018:ctx["shed-event"].hideTime<4?.045:ctx["shed-event"].hideTime<6?.075:ctx["shed-event"].hideTime<8?.105:ctx["shed-event"].hideTime<9?.15:.15*Math.max(0,10-ctx["shed-event"].hideTime)):0;doorShift=Math.max(0,target*1.45+(ctx["shed-event"].inside&&ctx["shed-event"].hidePhase===1?Math.sin(ctx["shed-event"].hideTime*79)*.009+Math.sin(ctx["shed-event"].hideTime*23)*.007:0));doorRattle=ctx["shed-event"].inside&&ctx["shed-event"].hidePhase===1?Math.sin(ctx["shed-event"].hideTime*67)*.035:0;return}transitionTime+=dt;let t=transitionTime,opening=Math.min(1,t/.55),cross=Math.max(0,Math.min(1,(t-.55)/.7)),closing=Math.max(0,Math.min(1,(t-1.25)/.55));let travel=opening*(1-closing);doorShift=Math.max(0,2.05*travel+Math.sin(t*48)*.09*Math.sin(Math.PI*travel));doorRattle=Math.sin(t*65)*.025*Math.sin(Math.PI*travel);if(Math.floor(t*12)!==Math.floor((t-dt)*12)&&travel>0&&travel<1)ctx["shed-event"].soundHit(1100,.07);let ease=cross*cross*(3-2*cross);if(transition===1){ctx["player-state"].px=fromX+(2.55-fromX)*ease;ctx["player-state"].pz=fromZ+(shedZ-fromZ)*ease;let diff=Math.atan2(Math.sin(Math.PI/2-fromYaw),Math.cos(Math.PI/2-fromYaw));ctx["player-state"].yaw=fromYaw+diff*Math.min(1,t/.4);if(t>1.25)ctx["player-state"].yaw=Math.PI/2+Math.PI*closing;}else{let turn=Math.min(1,t/.45),diff=Math.atan2(Math.sin(-Math.PI/2-fromYaw),Math.cos(-Math.PI/2-fromYaw));ctx["player-state"].px=fromX*(1-ease);ctx["player-state"].pz=fromZ+(shedZ-fromZ)*ease;ctx["player-state"].yaw=fromYaw+diff*turn;ctx["player-state"].pitch=-.07*Math.sin(Math.PI*cross);ctx["audio-system"].ksBob=Math.sin(cross*Math.PI*6)*.035*Math.sin(Math.PI*cross);if(t>.55&&t<1.25){ctx["audio-system"].ksStepClock-=dt;if(ctx["audio-system"].ksStepClock<=0){ctx["audio-system"].ksStepClock=.32;ctx["audio-system"].ksStop(3);ctx["audio-system"].ksPlay(3)}}if(t>1.8){let q=Math.min(1,(t-1.8)/.65);ctx["player-state"].yaw=-Math.PI/2+Math.PI/2*q*q*(3-2*q);ctx["player-state"].pitch=0;ctx["audio-system"].ksBob=0}}if(t>=(transition===2?2.45:1.8)){let prev=transition;transition=0;doorShift=0;ctx["shed-event"].soundHit(550,.3);if(prev===1){ctx["player-state"].yaw=-Math.PI/2;ctx["shed-event"].hideUI();ctx.story.say('頼む、来るな……',2.5)}else{ctx["shed-event"].inside=false;ctx["shed-event"].escaped=true;ctx.story.stage=5;ctx["player-state"].yaw=0;ctx["shed-event"].hideUI();ctx.story.say('…なんだったんだ、あいつ……',4)}}}
// Small articulated hand meshes in world space, depth tested against the sliding door.
function handSegment(a,b,r,col){let d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d)||1;d=d.map(v=>v/len);let u=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];let q=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],ql=Math.hypot(...q)||1;q=q.map(v=>v/ql);u=[q[1]*d[2]-q[2]*d[1],q[2]*d[0]-q[0]*d[2],q[0]*d[1]-q[1]*d[0]];let ring=(p,i,k)=>p.map((v,j)=>v+r*k*(q[j]*Math.cos(i*Math.PI/4)+u[j]*Math.sin(i*Math.PI/4)));for(let i=0;i<8;i++)ctx.renderer.quad(ring(a,i,1),ring(a,i+1,1),ring(b,i+1,.8),ring(b,i,.8),col)}
const handBuf=ctx.renderer.gl.createBuffer();
function drawHands(){if(!ctx["shed-event"].inside||transition||ctx["shed-event"].hidePhase!==1)return;ctx.renderer.arr=[];let skin=[.49,.32,.23],sleeve=[.14,.17,.18],pale=[.43,.39,.32],edge=shedZ-1.175+doorShift;
if(ctx["shed-event"].holding){for(let side of [-1,1]){let z=shedZ+side*.38+doorShift*.65,y=1.28+side*.12;handSegment([3.52,.88,shedZ+side*.48],[2.25,y-.13,z],.083,sleeve);handSegment([2.25,y-.13,z],[1.79,y,z],.057,skin);ctx.terrain.box(1.78,y-.065,z,.12,.18,.19,skin);for(let f=0;f<4;f++){let zz=z+(f-1.5)*.046;handSegment([1.76,y+.07,zz],[1.70,y+.20-(f===0||f===3?.035:0),zz],.023,skin);handSegment([1.70,y+.20-(f===0||f===3?.035:0),zz],[1.67,y+.24-(f===0||f===3?.035:0),zz],.019,skin)}handSegment([1.80,y,z-side*.07],[1.70,y+.045,z-side*.16],.029,skin)}}
if(doorShift>.13){for(let j=0;j<4;j++){let y=1.18+j*.055;handSegment([1.40,y,edge-.09],[1.70,y,edge-.055],.026,pale);handSegment([1.70,y,edge-.055],[1.76,y,edge+.065],.022,pale)}handSegment([1.1,1.25,edge-.18],[1.55,1.25,edge-.10],.065,pale)}
if(ctx.renderer.arr.length){let n=ctx.renderer.arr.length/12;ctx.renderer.gl.bindBuffer(ctx.renderer.gl.ARRAY_BUFFER,handBuf);ctx.renderer.gl.bufferData(ctx.renderer.gl.ARRAY_BUFFER,new Float32Array(ctx.renderer.arr),ctx.renderer.gl.DYNAMIC_DRAW);mesh(handBuf,n)}ctx.renderer.arr=null}
function mesh(b,n){ctx.renderer.gl.bindBuffer(ctx.renderer.gl.ARRAY_BUFFER,b);for(let [name,size,offset] of [['p',3,0],['n',3,3],['col',3,6],['uv',2,9],['kind',1,11]]){let loc=ctx.renderer.gl.getAttribLocation(ctx.renderer.program,name);ctx.renderer.gl.vertexAttribPointer(loc,size,ctx.renderer.gl.FLOAT,false,48,offset*4)}ctx.renderer.gl.drawArrays(ctx.renderer.gl.TRIANGLES,0,n)}
return Object.freeze({
    get doorShift(){return doorShift;},
    set doorShift(value){doorShift=value;},
    get drawDoor(){return drawDoor;},
    get frameBuf(){return frameBuf;},
    get frameCount(){return frameCount;},
    get fromX(){return fromX;},
    set fromX(value){fromX=value;},
    get fromYaw(){return fromYaw;},
    set fromYaw(value){fromYaw=value;},
    get fromZ(){return fromZ;},
    set fromZ(value){fromZ=value;},
    get mesh(){return mesh;},
    get shedBuf(){return shedBuf;},
    get shedCount(){return shedCount;},
    get shedZ(){return shedZ;},
    get stepDoor(){return stepDoor;},
    get testMode(){return testMode;},
    set testMode(value){testMode=value;},
    get transition(){return transition;},
    set transition(value){transition=value;},
    get transitionTime(){return transitionTime;},
    set transitionTime(value){transitionTime=value;}
});
}
