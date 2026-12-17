// DOM-only fade transition; caller decides which scene becomes active.
export const dependencies=["dom","story"];
export function init(ctx){
 const overlay=document.createElement('div');
 overlay.id='sceneFade';overlay.setAttribute('aria-hidden','true');
 Object.assign(overlay.style,{position:'fixed',inset:'0',background:'#000',opacity:'0',pointerEvents:'none',zIndex:'40',transition:'opacity .65s ease'});
 document.body.appendChild(overlay);
 let phase='idle',time=0,swap=null;
 function slideSound(){
  try{
   const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
   const ac=ctx.story?.ac||new C();ac.resume?.();
   const duration=.85,n=Math.floor(ac.sampleRate*duration),buf=ac.createBuffer(1,n,ac.sampleRate),a=buf.getChannelData(0);
   for(let i=0;i<n;i++){const t=i/ac.sampleRate;const env=Math.pow(Math.sin(Math.PI*t/duration),1.5);a[i]=(Math.random()*2-1)*env*(.38+.12*Math.sin(t*42))}
   const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
   source.buffer=buf;filter.type='lowpass';filter.frequency.value=620;gain.gain.value=.19;
   source.connect(filter);filter.connect(gain);gain.connect(ac.destination);source.start();
  }catch(e){/* visual transition remains available when audio is blocked */}
 }
 function begin(onBlack){if(phase!=='idle')return false;swap=onBlack;slideSound();phase='out';time=0;overlay.style.opacity='1';return true}
 function update(dt){if(phase==='idle')return;time+=dt;if(phase==='out'&&time>=.72){const cb=swap;swap=null;cb?.();phase='in';time=0;overlay.style.opacity='0'}else if(phase==='in'&&time>=.72){phase='idle';time=0}}
 function reset(){phase='idle';time=0;swap=null;overlay.style.opacity='0'}
 return Object.freeze({begin,update,reset,get active(){return phase!=='idle'}});
}
