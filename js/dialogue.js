// Narrative lines default to manual taps. Cinematic/defence cues can explicitly
// opt into timed display; the timer starts when each queued line is visible.
export const dependencies = ["dom"];
export function init(ctx){
 const box=ctx.dom.$('sub'),speaker=ctx.dom.$('dialogSpeaker'),line=ctx.dom.$('dialogText'),next=ctx.dom.$('dialogNext');
 let current=null,queue=[],remaining=0;
 function ensureChildren(){if(speaker.parentNode!==box||line.parentNode!==box||next.parentNode!==box)box.replaceChildren(speaker,line,next)}
 function hide(){
  box.style.display='none';box.style.pointerEvents='none';ensureChildren();
  speaker.textContent='';line.textContent='';next.style.display='none';box.onclick=null;box.classList.remove('interactive');
 }
 function clear(){current=null;queue=[];remaining=0;hide()}
 function advance(){const entry=current;if(!entry)return;current=null;remaining=0;hide();entry.onAdvance?.();render()}
 function render(){
  if(current||!queue.length)return;
  current=queue.shift();remaining=current.autoSeconds;ensureChildren();speaker.textContent=current.name;speaker.style.display=current.name?'block':'none';
  line.textContent=current.text;line.style.display='block';box.style.display='block';box.style.pointerEvents=current.autoSeconds>0?'none':'auto';next.style.display=current.autoSeconds>0?'none':'block';
  // Nonblocking logs keep movement and hold controls available.
  box.classList.toggle('interactive',!!current.onAdvance);
  box.onclick=current.autoSeconds>0?null:advance;
 }
 function show(text,{name='',onAdvance=null,autoSeconds=0}={}){
  queue.push({text,name,onAdvance,autoSeconds:Number.isFinite(autoSeconds)&&autoSeconds>0?autoSeconds:0});render();
 }
 function update(dt=0){if(!current)return;ensureChildren();if(current.autoSeconds>0){remaining-=Math.max(0,dt);if(remaining<=1e-8)advance()}}
 clear();
 return Object.freeze({show,clear,update,get pending(){return !!current||queue.length>0}});
}
