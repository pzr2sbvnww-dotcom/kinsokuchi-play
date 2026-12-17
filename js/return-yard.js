import {createEndingSprites} from './endings/sprites.js';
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
// Continuous signed-distance union of the curved approaches. A single surface
// removes the overlapping rectangular plates and square, abrupt junctions.
const lanes=[
 {points:[[0,-51],[0,7],[0,10.5],[2.1,11.8],[5.8,12.6],[7.25,14.6],[7.4,22.8],[7.05,25.5],[5,27.8],[2.4,29.2],[0,30.5]],width:3.4},
 {points:[[-3.7,11.6],[0,11.6],[4.5,12.1]],width:4.2},
 {points:[[0,27.3],[0,31.2],[0,105]],width:2.8},
 {points:[[0,30.5],[3.2,32.5],[6.8,33.7],[15,35],[48,42]],width:2.3},
 {points:[[0,30.5],[-3.4,32.35],[-8.5,33.65],[-19,36],[-48,42]],width:1.0},
 {points:[[0,30.5],[-2.2,33.5],[-6.5,38],[-13,45],[-30,62]],width:1.7},
];
// Round the bends with Chaikin subdivision, keeping the far-away endpoints.
function round(points){for(let k=0;k<3;k++){const out=[points[0]];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];out.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}out.push(points.at(-1));points=out}return points}
const segments=lanes.flatMap(l=>{const p=round(l.points);return p.slice(1).map((b,i)=>{const a=p[i];return {a,b,r:l.width/2,minX:Math.min(a[0],b[0])-l.width/2-2,maxX:Math.max(a[0],b[0])+l.width/2+2,minZ:Math.min(a[1],b[1])-l.width/2-2,maxZ:Math.max(a[1],b[1])+l.width/2+2}})});
function smoothMin(a,b,k){const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
export function pathField(x,z){
 let d=12;
 // Softly rounded earth around the farmhouse foundation; not a square plate.
 const u=Math.abs(x-1.5)-5.7,v=Math.abs(z-19)-7.55;
 d=Math.min(d,Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(Math.max(u,v),0)-1.2);
 for(const {a,b,r,minX,maxX,minZ,maxZ} of segments){if(x<minX||x>maxX||z<minZ||z>maxZ)continue;d=Math.min(d,distanceTo(x,z,a,b)-r)}
 const j=Math.hypot(x,z-30.4)-2.5;d=smoothMin(d,j,1.35);
 return d+.095*Math.sin(x*2.7+z*1.6)+.07*Math.sin(x*5.3-z*3.4);
}
export function isPath(x,z){return pathField(x,z)<.25}
function meshPaths(tri){
 // Clip each sampled triangle to the continuous edge, yielding smooth irregular
 // contours without gaps or coplanar overlaps. Ground below remains the paddy.
 const size=.5,x0=-54,z0=-51,xCount=216,zCount=314,cols=xCount+1;
 const data=new Float32Array(cols*(zCount+1));
 for(let j=0;j<=zCount;j++)for(let i=0;i<=xCount;i++)data[j*cols+i]=pathField(x0+i*size,z0+j*size);
 const p=(i,j)=>[x0+i*size,z0+j*size,data[j*cols+i]];
 function clip(a,b,c){
  if(a[2]>0&&b[2]>0&&c[2]>0)return;
  const polygon=[],edge=[];const src=[a,b,c];
  for(let i=0;i<3;i++){const u=src[i],v=src[(i+1)%3];if(u[2]<=0)polygon.push(u);if((u[2]<=0)!==(v[2]<=0)){const t=u[2]/(u[2]-v[2]);const cut=[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t,0];polygon.push(cut);edge.push(cut)}}
  const world=v=>[v[0],0,v[1]];
  for(let i=1;i<polygon.length-1;i++)tri(world(polygon[0]),world(polygon[i]),world(polygon[i+1]),[.28,.26,.22],25);
  if(edge.length===2){
   const shoulder=p=>{const x=p[0],z=p[1],dx=pathField(x+.08,z)-pathField(x-.08,z),dz=pathField(x,z+.08)-pathField(x,z-.08),n=Math.max(.001,Math.hypot(dx,dz));return [x+.24*dx/n,-.20,z+.24*dz/n]};
   const [u,v]=edge,us=shoulder(u),vs=shoulder(v);
   tri(world(u),world(v),vs,[.22,.19,.15],6);tri(world(u),vs,us,[.22,.19,.15],6);
  }
 }
 for(let j=0;j<zCount;j++)for(let i=0;i<xCount;i++){const a=p(i,j),b=p(i,j+1),c=p(i+1,j+1),d=p(i+1,j);clip(a,b,c);clip(a,c,d)}
}
export function buildYard({quad,tri,box,actors=null}){
 let seed=20261217;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const ground=(x0,z0,x1,z1,y,c,k)=>quad([x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],c,k);
 ground(-100,-50,100,120,-.20,[.16,.23,.26],5);
 meshPaths(tri);
 const grass=[.12,.23,.09],wood=[.14,.10,.07],cloth=[.23,.21,.15],straw=[.31,.25,.13];
 for(let x=-48;x<=48;x+=.64)for(let z=-6;z<=95;z+=.75){
  const xx=x+(rand()-.5)*.4,zz=z+(rand()-.5)*.4;if(isPath(xx,zz))continue;
  const tall=xx>3&&Math.abs(zz-(32+Math.max(0,xx-1)*10/47))<5,h=(tall?.85:.55)+rand()*(tall?.7:.3);
  for(let i=0;i<3;i++)tri([xx-.025,-.20,zz],[xx+.025,-.20,zz],[xx+(rand()-.5)*.58,h-.20,zz+(rand()-.5)*.56],grass.map(v=>v*(.75+rand()*.35)),1);
 }
 // Scarecrows along both shoulders of the right path, varied clothing and crossed arms.
 for(let i=0;i<24;i++){const x=5.5+i*1.65, z=32+(x-1)*10/47+(i%2?1:-1)*(1.5+rand()*1.2),h=1.35+rand()*.45;
  const color=cloth.map(v=>v*(.65+rand()*.45));
  if(actors){actors.push({x,z,h:h+.15,type:'scarecrow',heading:i*1.7});continue}
  box(x-.115,0,z,.15,h*.44,.17,color,4);box(x+.115,0,z,.15,h*.44,.17,color,4);
  box(x,h*.41,z,.46,h*.45,.23,color,4);box(x,h*.67,z,1.12,.12,.18,color,4);
  box(x,h*.84,z,.29,.32,.26,straw,4);box(x,h*1.06,z,.53,.045,.49,straw,4);box(x,h*1.09,z,.27,.13,.24,straw,4);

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
 const R=ctx.renderer,{gl,program}=R,sprites=createEndingSprites(R);let mesh,withArt=false,actors=[];
 function build(useArt){const previous=R.arr;R.arr=[];actors=[];
  try{buildYard({quad:R.quad,tri:R.tri,box:ctx.terrain.box,actors:useArt?actors:null});const buffer=gl.createBuffer(),count=R.arr.length/12;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(R.arr),gl.STATIC_DRAW);if(mesh)gl.deleteBuffer(mesh.buffer);mesh={buffer,count};withArt=useArt}finally{R.arr=previous}
 }
 build(sprites.ready('scarecrow'));
 function draw(P){if(!withArt&&sprites.ready('scarecrow'))build(true);gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);for(const [name,size,offset] of [['p',3,0],['n',3,3],['col',3,6],['uv',2,9],['kind',1,11]]){const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,48,offset*4)}gl.drawArrays(gl.TRIANGLES,0,mesh.count);if(P)sprites.draw(actors,P);gl.useProgram(program)}

 return Object.freeze({draw});
}
