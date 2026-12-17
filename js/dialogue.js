// Every narrative line waits for an explicit tap. Cues arriving during
// real-time movement/defence are queued, not allowed to replace unread text.
export const dependencies = ["dom"];
export function init(ctx){
 const box=ctx.dom.$('sub'),speaker=ctx.dom.$('dialogSpeaker'),line=ctx.dom.$('dialogText'),next=ctx.dom.$('dialogNext');
 let current=null,queue=[];
 function ensureChildren(){if(speaker.parentNode!==box||line.parentNode!==box||next.parentNode!==box)box.replaceChildren(speaker,line,next)}
 function hide(){
  box.style.display='none';box.style.pointerEvents='none';ensureChildren();
  speaker.textContent='';line.textContent='';next.style.display='none';box.onclick=null;box.classList.remove('interactive');
 }
 function clear(){current=null;queue=[];hide()}
 function render(){
  if(current||!queue.length)return;
  current=queue.shift();ensureChildren();speaker.textContent=current.name;speaker.style.display=current.name?'block':'none';
  line.textContent=current.text;line.style.display='block';box.style.display='block';box.style.pointerEvents='auto';next.style.display='block';
  // Nonblocking logs keep movement and hold controls available.
  box.classList.toggle('interactive',!!current.onAdvance);
  box.onclick=()=>{const entry=current;if(!entry)return;current=null;hide();entry.onAdvance?.();render()};
 }
 function show(text,{name='',onAdvance=null}={}){
  queue.push({text,name,onAdvance});render();
 }
 function update(){if(current)ensureChildren()}
 clear();
 return Object.freeze({show,clear,update,get pending(){return !!current||queue.length>0}});
}
