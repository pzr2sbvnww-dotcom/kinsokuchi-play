// Farmhouse approach. The first encounter with the priest belongs to a later scene.
export const dependencies=['dialogue','farmhouse'];
export const DOOR_Z=14.6;
export function init(ctx){
 let phase='idle',age=0,first=false,second=false;
 function reset(){phase='idle';age=0;first=second=false}
 function update(dt,p,actions){
  if(!p.enabled){if(phase!=='idle')reset();return}
  if(phase==='idle')phase='approach';
  if(phase!=='approach')return;
  age+=dt;
  if(!first&&age>=4.1){first=true;ctx.dialogue.show('建物……？',{controlSeconds:2.8})}
  if(first&&!second&&age>=7&&p.z>=-5){second=true;ctx.dialogue.show('さっきまで無かったのに……',{controlSeconds:2.5})}
  if(!p.exiting&&p.z>=DOOR_Z-.15){
   phase='done';ctx.dialogue.clear();actions.lock(true);actions.finish();
  }
 }
 return Object.freeze({update,draw:p=>ctx.farmhouse.draw(p),reset,get phase(){return phase},get doorZ(){return DOOR_Z}});
}
