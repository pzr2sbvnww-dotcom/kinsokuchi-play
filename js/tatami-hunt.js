import {crawlerMesh} from './rendering/tatami.js';
import {moveInterior,clearContact} from './interior-collision.js?v=20261217-yard13';
import {UPSTAIRS_CLOSET as door} from './interior-layout.js?v=20261217-yard13';
const clamp=x=>Math.max(0,Math.min(1,x));
export function spawnTrio(){
 return [0,1,2].map(id=>({id,x:door.x-.68+id*.53,z:door.standZ,y:0,angle:Math.PI,roll:0,gait:id,age:-id*.28}));
}
export function advanceTrio(pack,P,dt){
 let hit=false;
 for(const a of pack){
  const t=a.age+=dt;
  if(t<0)continue;
  const dx=P.px-a.x,dz=P.pz-a.z,d=Math.hypot(dx,dz)||.001;
  const beam=(dx*Math.sin(P.yaw)+dz*Math.cos(P.yaw))/d<-.83;
  const speed=(1.28+.44*Number(P.lamp&&beam)+.27*Number(!!P.run)+.16*Number(beam))*(1+.21*Math.sin(t*4+a.id));
  const climb=a.id===0?0:clamp((t-.22)/1.38)*clamp((4.4+a.id*.35-t)/1.35);
  // Cross the cupboard face before rotating onto the underside of the beams.
  a.roll=a.id===1?climb*Math.PI/2:0;
  a.tilt=0;
  if(a.id===2&&t<1.6){
   a.angle=0;
   a.tilt=Math.PI*.5*(clamp(climb*3)+clamp((climb-.68)/.32));
  }else if(a.id===2){
   if(a.tilted!==true){a.angle=Math.PI;a.tilted=true}
   a.roll=Math.PI*climb;
  }
  a.y=climb*(a.id===1?1.4:2.64);
  if(a.id===2&&t<1.6){
   a.z=door.standZ+.36*Math.sin(climb*Math.PI);
   a.gait+=dt;
  }else if(a.id===1&&climb>0){
   a.x+=(24.53-a.x)*Math.min(1,dt*5*climb);
   a.z=Math.max(5.65,a.z-speed*dt*.41);a.gait+=dt;
   if(climb<.5&&t>2)a.x=Math.min(a.x,24.08+climb*.9);
  }else if(t>1.65){
   const delta=Math.atan2(dx,dz)-a.angle;
   a.angle+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*6);
   const step=Math.min(d,speed*dt);
   const next=moveInterior(a.x,a.z,step*dx/d,step*dz/d,2);
   a.gait+=Math.hypot(next.x-a.x,next.z-a.z)*.81;
   Object.assign(a,next);
  }else a.gait+=dt*.45;
  if(t>2.8&&a.y<.85&&d<.89&&clearContact(a.x,a.z,P.px,P.pz,2))hit=true;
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
