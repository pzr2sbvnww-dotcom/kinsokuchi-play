import {openings} from './interior-layout.js?v=20261225-v11';

// Each leaf recedes into its wall pocket. Use the current aperture for collisions.
export function createDoors(){
 return openings.map(row=>row.map(([x,z,w,d])=>({x,z,horizontal:w>d,width:Math.max(w,d),amount:0,open:false})));
}
function distances(door,x,z){
 const a=Math.abs(x-door.x),b=Math.abs(z-door.z);
 return door.horizontal?[a,b]:[b,a];
}
export function touchesDoor(door,x,z,r=.18){
 const [along,across]=distances(door,x,z);
 return across<.067+r&&along<door.width/2+r&&along+r>door.width*door.amount/2;
}
export function nearDoor(row,x,z,radius=1.25){
 let nearest,range=radius;
 for(const d of row){
  const [along,across]=distances(d,x,z),dist=Math.hypot(Math.max(0,along-d.width/2+.11),across);
  if(dist<range){range=dist;nearest=d}
 }
 return nearest;
}
export function stepDoors(row,dt,P,actors=[]){
 for(const d of row){
  const old=d.amount;
  if(actors.some(a=>a.age>0&&nearDoor([d],a.x,a.z,.94)))d.open=true;
  d.amount=Math.min(1,Math.max(0,old+(d.open?1:-1)*dt*2.8));
  if(d.amount<old&&touchesDoor(d,P.px,P.pz)){d.amount=old;d.open=true}
 }
}
export function panelGeometry(row,cub,M,C){
 for(const d of row)for(const sign of [-1,1]){
  const span=d.width*.5,travel=sign*span*(.5+d.amount);
  const box=(u,y,w,h,depth,c,k=M.wood)=>{
   const p=travel+u;
   if(d.horizontal)cub(d.x+p,y,d.z,w,h,depth,c,k);
   else cub(d.x,y,d.z+p,depth,h,w,c,k);
  };
  box(0,.043,span,.2,.082,C.deep);
  box(0,.23,span,1.94,.052,[.38,.35,.27],M.paper);
  for(const side of [-1,1])box(side*(span/2-.022),.04,.044,2.16,.097,C.timber);
  for(const y of [.23,2.155])box(0,y,span,.047,.098,C.deep);
  box(-sign*(span*.5-.14),1,.091,.145,.077,C.metal,M.metal);
  box(-sign*(span*.5-.14),1.018,.061,.109,.081,C.black,M.wood);
 }
}
