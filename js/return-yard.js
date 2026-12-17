// Outdoor return only: separate geometry from the original rice road.
// North = +z; the house footprint includes its projecting foundation and porch.
export const HOUSE=Object.freeze({left:-5.35,right:5.35,front:14.0,back:23.8});
export const JUNCTION_Z=29.3;
export const PATHS=Object.freeze([
 {id:'01',a:[0,32],b:[0,105],width:2.8,color:[.28,.28,.27],kind:0},
 {id:'02',a:[1,32],b:[48,42],width:2.3,color:[.21,.18,.13],kind:6},
 {id:'left',a:[-1,32],b:[-48,42],width:1.0,color:[.25,.22,.16],kind:6},
 {id:'04',a:[-.7,32],b:[-30,62],width:1.7,color:[.22,.19,.14],kind:6}
]);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function yardBlocked(x,z,r=.24){
 return (z<10&&(x<-1.15||x>1.15)) || x<-4.6-r&&z<25 || x<-8.8||x>9.1||z<-2||z>JUNCTION_Z+.2||
  (x>HOUSE.left-r&&x<HOUSE.right+r&&z>HOUSE.front-r&&z<HOUSE.back+r);
}
export function moveYard(x,z,dx,dz){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.06));
 for(let i=0;i<n;i++){if(!yardBlocked(x+dx/n,z))x+=dx/n;if(!yardBlocked(x,z+dz/n))z+=dz/n}
 return {x,z};
}
export const reachedJunction=(x,z)=>z>=JUNCTION_Z&&Math.abs(x)<=1.8;
function distanceTo(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)}
export function isPath(x,z){
 if((z<14&&Math.abs(x)<1.5)||(x>=-4.8&&x<=9.3&&z>=10&&z<=33))return true;
 return PATHS.some(p=>distanceTo(x,z,p.a,p.b)<p.width/2+.23);
}
export function buildYard({quad,tri,box}){
 let seed=20261217;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const ground=(x0,z0,x1,z1,y,c,k)=>quad([x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],c,k);
 ground(-100,-50,100,120,-.20,[.16,.23,.26],5);
 ground(-1.4,-50,1.4,10,0,[.28,.28,.27],0);
 ground(-4.8,10,9.3,33,.002,[.22,.19,.15],6);
 // Four distinct paths remain visible beyond the yard; paddy leaves never fill their surfaces.
 for(const p of PATHS){const dx=p.b[0]-p.a[0],dz=p.b[1]-p.a[1],n=Math.hypot(dx,dz),x=dz/n*p.width/2,z=-dx/n*p.width/2;
 quad([p.a[0]-x,.012,p.a[1]-z],[p.b[0]-x,.012,p.b[1]-z],[p.b[0]+x,.012,p.b[1]+z],[p.a[0]+x,.012,p.a[1]+z],p.color,p.kind)}
 const grass=[.12,.23,.09],wood=[.14,.10,.07],cloth=[.23,.21,.15],straw=[.31,.25,.13];
 for(let x=-48;x<=48;x+=.64)for(let z=-6;z<=95;z+=.75){
  const xx=x+(rand()-.5)*.4,zz=z+(rand()-.5)*.4;if(isPath(xx,zz))continue;
  const tall=xx>3&&Math.abs(zz-(32+Math.max(0,xx-1)*10/47))<5,h=(tall?.85:.55)+rand()*(tall?.7:.3);
  for(let i=0;i<3;i++)tri([xx-.025,-.20,zz],[xx+.025,-.20,zz],[xx+(rand()-.5)*.58,h-.20,zz+(rand()-.5)*.56],grass.map(v=>v*(.75+rand()*.35)),1);
 }
 // Scarecrows along both shoulders of the right path, varied clothing and crossed arms.
 for(let i=0;i<24;i++){const x=5.5+i*1.65, z=32+(x-1)*10/47+(i%2?1:-1)*(1.5+rand()*1.2),h=1.35+rand()*.45;
  box(x,0,z,.075,h+.4,.075,wood,4);box(x,h*.72,z,1.12,.10,.12,wood,4);
  box(x,h*.37,z,.46,h*.5,.23,cloth.map(v=>v*(.65+rand()*.45)));
  box(x,h+.02,z,.29,.33,.26,straw);box(x,h+.32,z,.49,.07,.48,wood);
  box(x-.43,h*.66,z,.29,.19,.20,cloth);box(x+.43,h*.66,z,.29,.19,.20,cloth);
 }
 // Weathered torii oriented perpendicular to its diagonal approach.
 const a=PATHS[3].a,b=PATHS[3].b,dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz),cx=a[0]+dx/n*12,cz=a[1]+dz/n*12;
 const ux=dz/n,uz=-dx/n,vx=dx/n,vz=dz/n;
 function beam(x,y,z,w,h,d,c){
  const p=(u,v,yy)=>[x+ux*u+vx*v,yy,z+uz*u+vz*v];
  const A=p(-w/2,-d/2,y),B=p(w/2,-d/2,y),C=p(w/2,d/2,y),D=p(-w/2,d/2,y);
  const E=p(-w/2,-d/2,y+h),F=p(w/2,-d/2,y+h),G=p(w/2,d/2,y+h),H=p(-w/2,d/2,y+h);
  quad(A,B,F,E,c,4);quad(B,C,G,F,c,4);quad(C,D,H,G,c,4);quad(D,A,E,H,c,4);quad(E,F,G,H,c,4);
 }
 const red=[.27,.12,.075];
 for(const s of [-1,1]){beam(cx+s*ux*1.22,-.01,cz+s*uz*1.22,.24,3.1,.24,red);beam(cx+s*ux*1.22,-.01,cz+s*uz*1.22,.42,.35,.42,wood);}
 beam(cx,2.35,cz,3.25,.18,.23,red);beam(cx,3.02,cz,3.8,.24,.35,wood);beam(cx,3.24,cz,4.0,.12,.43,[.095,.09,.08]);beam(cx,2.53,cz,.32,.49,.13,red);
 // Distant silhouette behind the rice.
 for(let i=0;i<80;i++){let a=i*Math.PI*2/80,b=(i+1)*Math.PI*2/80;const h=t=>10+4*Math.sin(t*5)+2*Math.sin(t*13);quad([Math.sin(a)*110,-.2,Math.cos(a)*110],[Math.sin(b)*110,-.2,Math.cos(b)*110],[Math.sin(b)*110,h(b),Math.cos(b)*110],[Math.sin(a)*110,h(a),Math.cos(a)*110],[.045,.065,.074],3)}
}
export const dependencies=['renderer','terrain'];
export function init(ctx){
 const R=ctx.renderer,{gl,program}=R;R.arr=[];
 buildYard({quad:R.quad,tri:R.tri,box:ctx.terrain.box});
 const buffer=gl.createBuffer(),count=R.arr.length/12;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(R.arr),gl.STATIC_DRAW);R.arr=null;
 function draw(){gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(const [name,size,offset] of [['p',3,0],['n',3,3],['col',3,6],['uv',2,9],['kind',1,11]]){const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,48,offset*4)}gl.drawArrays(gl.TRIANGLES,0,count)}
 return Object.freeze({draw});
}
