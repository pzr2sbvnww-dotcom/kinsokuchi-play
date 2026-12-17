// Shared dialogue display. Timed captions never intercept movement.
export const dependencies = ["dom"];
export function init(ctx){
 const box=ctx.dom.$('sub'),speaker=ctx.dom.$('dialogSpeaker'),line=ctx.dom.$('dialogText'),next=ctx.dom.$('dialogNext');
 let remaining=0,advance=null;
 // Keep the same DOM children even if an obsolete subtitle writer removes them.
 function ensureChildren(){if(speaker.parentNode!==box||line.parentNode!==box||next.parentNode!==box)box.replaceChildren(speaker,line,next)}
 function clear(){
  remaining=0;advance=null;box.style.display='none';box.style.pointerEvents='none';
  ensureChildren();speaker.textContent='';line.textContent='';next.style.display='none';box.onclick=null;box.classList.remove('interactive');
 }
 function show(text,{name='',duration=3,onAdvance=null}={}){
  clear();speaker.textContent=name;speaker.style.display=name?'block':'none';
  line.textContent=text;line.style.display='block';box.style.display='block';
  if(onAdvance){box.classList.add('interactive');advance=onAdvance;box.style.pointerEvents='auto';next.style.display='block';box.onclick=()=>{const fn=advance;clear();fn?.()}}
  else remaining=Math.max(.1,duration);
 }
 function update(dt){if(remaining>0&&(remaining-=dt)<=0)clear();else if(remaining>0||advance)ensureChildren()}
 clear();
 return Object.freeze({show,clear,update});
}
