// Short original synthesized effects. No continuous soundtrack or speech.
let ac;
export function playCue(kind,seconds){
 try{
  const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return;ac??=new AC();if(!ac.createBuffer)return;ac.resume?.();
  const configs={rumble:[3.4,.36,45],crush:[.32,.42,140],door:[.65,.15,780],car:[2.2,.19,210],ring:[.6,.18,680],step:[.22,.14,240],splash:[.8,.27,500],static:[.85,.16,1100],doorbang:[1.05,.75,73]};
  const [defaultDuration,volume,hz]=configs[kind]||configs.step,duration=kind==='static'&&Number.isFinite(seconds)?seconds:defaultDuration, len=Math.floor(ac.sampleRate*duration),buf=ac.createBuffer(1,len,ac.sampleRate),data=buf.getChannelData(0);
  let filtered=0;for(let i=0;i<len;i++){const t=i/ac.sampleRate;filtered=.93*filtered+.07*(Math.random()*2-1);const env=kind==='static'&&seconds?Math.min(1,t/(duration*.54),(duration-t)/(duration*.46)):Math.min(1,t*24)*Math.pow(1-t/duration,kind==='rumble'?.6:1.8);const tone=Math.sin(t*Math.PI*2*(hz-(kind==='car'?t*18:0)));data[i]=env*volume*(kind==='static'?(Math.random()*2-1)*.85+tone*.12:kind==='ring'?tone*.65:filtered*2.2+tone*.23)}
  const src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);src.start();if(kind==='doorbang'){for(const delay of [.0,.19,.42,.67]){const hit=ac.createBufferSource(),gain=ac.createGain();hit.buffer=buf;gain.gain.value=delay===0?1:.8;hit.connect(gain).connect(ac.destination);hit.start(ac.currentTime+delay,0,.11)}}
 }catch{}
}
