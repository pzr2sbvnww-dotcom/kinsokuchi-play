// Shed-only surface IDs and mesh builders. Geometry is render-only;
// the shed event keeps its original movement bounds and door travel.
export const SHEET=26,TIMBER=27,TRIM=28;
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const add=(p,u,x,v,y,n,z=0)=>p.map((v0,i)=>v0+u[i]*x+v[i]*y+n[i]*z);
function quad(r,p,q,s,t,col,k,uv){r.tri(p,q,s,col,k,[uv[0],uv[1],uv[2]]);r.tri(p,s,t,col,k,[uv[0],uv[2],uv[3]])}
export function sheet(r,origin,U,V,width,height,{pitch=.145,depth=.022,seed=0,top=null}={}){
 const n=unit(cross(U,V)),columns=Math.ceil(width/pitch*8),shade=[.51,.50,.47];
 const point=(x,y)=>add(origin,U,x,V,y,n,depth*Math.cos(x/pitch*Math.PI*2)+.003*Math.sin(x*13+seed));
 for(let i=0;i<columns;i++){
  const x=width*i/columns,x1=width*(i+1)/columns,y=top?top(x):height,y1=top?top(x1):height;
  const uv=(u,v)=>[u+seed,v+seed*.397];
  quad(r,point(x,0),point(x1,0),point(x1,y1),point(x,y),shade,SHEET,[uv(x,0),uv(x1,0),uv(x1,y1),uv(x,y)]);
 }
}
// Eight-sided rectangular section gives real highlights along worn timber edges.
// UVs follow the length of the wood on all four long faces.
export function beam(r,origin,axis,length,width,depth,seed=0,k=TIMBER){
 const a=unit(axis),u=unit(cross(a,Math.abs(a[1])>.9?[0,0,1]:[0,1,0])),v=cross(a,u);
 const w=width/2,h=depth/2,b=Math.min(.012,w*.23,h*.23);
 const ring=[[-w+b,-h],[w-b,-h],[w,-h+b],[w,h-b],[w-b,h],[-w+b,h],[-w,h-b],[-w,-h+b]];
 const col=k===TIMBER?[.36,.28,.21]:[.43,.43,.40];
 for(let j=0;j<8;j++){
  const [x,y]=ring[j],[x1,y1]=ring[(j+1)%8],s=seed+j*.11,e=s+Math.hypot(x-x1,y-y1);
  quad(r,add(origin,u,x,v,y,a,0),add(origin,u,x1,v,y1,a,0),add(origin,u,x1,v,y1,a,length),add(origin,u,x,v,y,a,length),col,k,[[s,seed],[e,seed],[e,seed+length],[s,seed+length]]);
  for(const end of [0,length])r.tri(add(origin,u,0,v,0,a,end),add(origin,u,x,v,y,a,end),add(origin,u,x1,v,y1,a,end),col,k,[[seed,seed],[seed+x,seed+y],[seed+x1,seed+y1]]);
 }
}
