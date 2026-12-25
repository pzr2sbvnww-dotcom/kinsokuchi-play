import {crawlerMesh} from './rendering/tatami.js?v=20261225-v11';
import {clearContact} from './interior-collision.js?v=20261225-v11';
import {planPath,followPath} from './interior-patrol.js?v=20261225-v11';
import {UPSTAIRS_CLOSET as door} from './interior-layout.js?v=20261225-v11';
const clamp=x=>Math.max(0,Math.min(1,x));
export function spawnTrio(floor=2){
 return [0,1,2].map(id=>({
  id,floor,x:floor===2?door.standX:5.25+id*.52,z:floor===2?.19+id*.69:4.02+id*.28,
  y:0,angle:floor===2?Math.PI/2:0,roll:0,gait:id,age:-id*.23-(floor===1?1.6:0),path:[],next:0
 }));
}
export function advanceTrio(pack,P,dt,doors){
 let hit=false;
 for(const a of pack){
  const {id,floor}=a,t=a.age+=dt;
  if(t<0)continue;
  const dx=P.px-a.x,dz=P.pz-a.z,d=Math.hypot(dx,dz)||.001;
  const beam=(dx*Math.sin(P.yaw)+dz*Math.cos(P.yaw))/d<-.83;
  const speed=(1.24+.35*Number(!!P.lamp&&beam)+.22*Number(!!P.run)+.13*Number(beam))*(1+.17*Math.sin(t*4+id));
  const climb=floor===2?clamp(t/1.28)*clamp((4.35-t)/1.18):0;
  a.tilt=0;a.roll=0;a.y=0;
  if(id===1&&climb>0){
   // Front of the built-in cupboard, facing south along the wall.
   a.angle=Math.PI;a.roll=-Math.PI*.5*climb;a.y=1.53*climb;
   a.x=door.standX-.51*climb;a.z=1.44-.24*t;
   a.gait+=dt;continue;
  }
  if(id===2&&climb>0){
   a.y=2.75*climb;a.roll=Math.PI*climb;
   a.x=door.standX+Math.max(0,t-1.1)*.85;a.z=1.86;
   a.gait+=dt;continue;
  }
  if(t<(floor===2?1.35:.2)){a.gait+=dt*.42;continue}
  if(t>=a.next){
   a.path=planPath(a,{x:P.px,z:P.pz},floor);a.next=t+.23+.027*id;
  }
  const result=followPath({x:a.x,z:a.z},a.path,dt*speed,floor,doors),q=result.pos;
  if(result.moved>.001){
   const delta=Math.atan2(q.x-a.x,q.z-a.z)-a.angle;
   a.angle+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*8);
   a.gait+=result.moved*.72+dt*.13;a.x=q.x;a.z=q.z;
  }
  if(t>(floor===2?2.8:1.1)&&d<.78&&clearContact(a.x,a.z,P.px,P.pz,floor,0,doors))hit=true;
 }
 return hit;
}
// Stream all three in a single world-material pass, up to 30 poses/sec.
export function createTrioDraw(R){
 const {gl,program}=R,buf=gl.createBuffer();
 let frame,pack,count;
 // One preallocated interleaved buffer, no per-triangle GL calls.
 let data=new Float32Array(3*3950*36),cursor=0;
 return actors=>{
  const tick=Math.floor(actors[0].age*(R.quality?.level===0?20:30));
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  if(pack!==actors||tick!==frame){
   pack=actors;frame=tick;
   cursor=0;
   for(const a of pack){
    if(a.age<0)continue;
    const c=Math.cos(a.angle),s=Math.sin(a.angle),u=Math.cos(a.roll),v=Math.sin(a.roll);
    const ct=Math.cos(a.tilt||0),st=Math.sin(a.tilt||0);
    function vertex(p,n,col,tx,ty,k){
     for(let i=0;i<2;i++){
      const q=i?n:p,x=q[0],y=q[1]*ct+q[2]*st,z=q[2]*ct-q[1]*st;
      const lateral=x*u+y*v;
      data[cursor++]=(i?0:a.x)+c*lateral+s*z;
      data[cursor++]=(i?0:a.y+.025)+y*u-x*v;
      data[cursor++]=(i?0:a.z)+c*z-s*lateral;
     }
     data[cursor++]=col[0];data[cursor++]=col[1];data[cursor++]=col[2];
     data[cursor++]=tx;data[cursor++]=ty;data[cursor++]=k;
    }
    crawlerMesh(a.id,a.gait,(p,q,r,col,u0,v0,u1,v1,u2,v2,k,n0,n1,n2)=>{
     if(cursor+36>data.length){const next=new Float32Array(data.length*2);next.set(data);data=next}
     vertex(p,n0,col,u0,v0,k);vertex(q,n1,col,u1,v1,k);vertex(r,n2,col,u2,v2,k);
    });
   }
   count=cursor/12;gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,cursor),gl.DYNAMIC_DRAW);
  }
  for(const [name,size,offset] of [['p',3,0],['n',3,3],['col',3,6],['uv',2,9],['kind',1,11]]){
   const loc=gl.getAttribLocation(program,name);
   if(loc>=0){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,48,offset*4)}
  }
  gl.drawArrays(gl.TRIANGLES,0,count);
 };
}
