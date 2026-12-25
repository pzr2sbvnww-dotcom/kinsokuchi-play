import {crawlerMesh} from './rendering/tatami.js';
import {clearContact} from './interior-collision.js?v=20261225-v10';
import {planPath,followPath} from './interior-patrol.js?v=20261225-v10';
import {UPSTAIRS_CLOSET as door} from './interior-layout.js?v=20261225-v10';
const clamp=x=>Math.max(0,Math.min(1,x));
export function spawnTrio(floor=2){
 return [0,1,2].map(id=>({
  id,floor,x:floor===2?door.standX:5.22+id*.52,z:floor===2?.19+id*.69:.25+id*.36,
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
   a.gait+=result.moved*.81;a.x=q.x;a.z=q.z;
  }
  if(t>(floor===2?2.8:1.1)&&d<.78&&clearContact(a.x,a.z,P.px,P.pz,floor,0,doors))hit=true;
 }
 return hit;
}
// Stream all three in a single world-material pass, capped at 20 poses/sec.
export function createTrioDraw(R){
 const {gl,program}=R,buf=gl.createBuffer();
 let frame,pack,count;
 // One preallocated interleaved buffer, no per-triangle GL calls.
 let data=new Float32Array(3*3950*36),cursor=0;
 function triangle(a,b,c,color,...uv){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],ex=c[0]-a[0],ey=c[1]-a[1],ez=c[2]-a[2];
  const nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex,l=Math.hypot(nx,ny,nz)||1;
  if(cursor+36>data.length){const next=new Float32Array(data.length*2);next.set(data);data=next}
  let k=0;for(const p of [a,b,c]){
   data[cursor++]=p[0];data[cursor++]=p[1];data[cursor++]=p[2];
   data[cursor++]=nx/l;data[cursor++]=ny/l;data[cursor++]=nz/l;
   data[cursor++]=color[0];data[cursor++]=color[1];data[cursor++]=color[2];
   data[cursor++]=uv[k++];data[cursor++]=uv[k++];data[cursor++]=51;
  }
 }
 return actors=>{
  const tick=Math.floor(actors[0].age*20);
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  if(pack!==actors||tick!==frame){
   pack=actors;frame=tick;
   cursor=0;
   for(const a of pack){
    if(a.age<0)continue;
    const c=Math.cos(a.angle),s=Math.sin(a.angle),u=Math.cos(a.roll),v=Math.sin(a.roll);
    const ct=Math.cos(a.tilt||0),st=Math.sin(a.tilt||0);
    function world([x,h,f]){
     const y=h*ct+f*st,z=f*ct-h*st;
     const lateral=x*u+y*v;
     return [a.x+c*lateral+s*z,a.y+y*u-x*v+.025,a.z+c*z-s*lateral];
    }
    crawlerMesh(a.id,a.gait,(p,q,r,color,...uv)=>triangle(world(p),world(q),world(r),color,...uv));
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
