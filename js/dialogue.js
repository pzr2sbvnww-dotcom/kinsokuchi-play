// Manual narrative, fixed timed cues, and control-aware travel captions share one queue.
// Control-aware captions count only operating time; explicit manual scenes stay manual.
export const dependencies = ["dom"];
export function init(ctx){
 const box=ctx.dom.$('sub'),speaker=ctx.dom.$('dialogSpeaker'),line=ctx.dom.$('dialogText'),next=ctx.dom.$('dialogNext');
 let current=null,queue=[],remaining=0,automatic=false;
 function ensureChildren(){if(speaker.parentNode!==box||line.parentNode!==box||next.parentNode!==box)box.replaceChildren(speaker,line,next)}
 function hide(){
  box.style.display='none';box.style.pointerEvents='none';ensureChildren();
  speaker.textContent='';line.textContent='';next.style.display='none';box.onclick=null;box.classList.remove('interactive');
 }
 function clear(){current=null;queue=[];remaining=0;automatic=false;hide()}
 function advance(){const entry=current;if(!entry)return;current=null;remaining=0;automatic=false;hide();entry.onAdvance?.();render()}
 function render(){
  if(current||!queue.length)return;
  current=queue.shift();remaining=current.autoSeconds||current.controlSeconds;ensureChildren();speaker.textContent=current.name;speaker.style.display=current.name?'block':'none';
  line.textContent=current.text;line.style.display='block';box.style.display='block';syncMode(current.autoSeconds>0);
  // Nonblocking logs keep movement and hold controls available.
  box.classList.toggle('interactive',!!current.onAdvance);
  // Callback-driven story scenes remain manual unless explicitly timed.
 }
 function syncMode(value){automatic=value;box.style.pointerEvents=value?'none':'auto';next.style.display=value?'none':'block';box.onclick=value?null:advance}
 function seconds(value){return Number.isFinite(value)&&value>0?value:0}
 function show(text,{name='',onAdvance=null,autoSeconds=0,controlSeconds=0}={}){
  queue.push({text,name,onAdvance,autoSeconds:seconds(autoSeconds),controlSeconds:seconds(controlSeconds)});render();
 }
 function update(dt=0,operating=false){if(!current)return;ensureChildren();const timed=current.autoSeconds>0||(current.controlSeconds>0&&operating);
  if(timed!==automatic)syncMode(timed);
  if(timed){remaining-=Math.max(0,dt);if(remaining<=1e-8)advance()}
 }
 clear();
 return Object.freeze({show,clear,update,get pending(){return !!current||queue.length>0}});
}
