// Feature owns its private state. Only the API below is shared.
export const dependencies = [];
export function init(ctx){
const ksAudio=["schorsch1964-night-atmosphere-with-crickets-374652.mp3","dragon-studio-frog-croaking-sound-effect-322956.mp3","cyberwave-orchestra-creepy-suspense-horror-background-music-251989.mp3","freesound_community-wet-footsteps-60476.mp3","dragon-studio-scary-scream-401725.mp3","freesound_community-037837_metal-door-opening-amp-closing-horror-sound-1wav-64504.mp3","息遣い.mp3","freesound_community-footsteps-dirt-gravel-6823.mp3"].map((n,i)=>{let a=new Audio('./'+encodeURIComponent(n));a.loop=i<3||i===3||i===7||i===6;a.preload='auto';a.volume=[.32,.19,.24,.65,.85,.55,.45,.65][i];return a});let ksCtx,ksBuf=[],ksNodes={},ksInit=false,ksBob=0,ksPhase=0,ksBreath=0;
function ksUnlock(){try{ksCtx=ksCtx||new (window.AudioContext||window.webkitAudioContext)();ksCtx.resume();if(!ksInit){ksInit=true;ksAudio.forEach((a,i)=>fetch(a.src).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>ksCtx.decodeAudioData(b)).then(b=>ksBuf[i]=b).catch(console.warn))}}catch(e){}}
document.addEventListener('pointerdown',ksUnlock,true);document.addEventListener('touchend',ksUnlock,true);document.addEventListener('keydown',ksUnlock,true);
function ksNoise(d,vol,freq,breathing=false){if(!ksCtx||ksCtx.state!=='running')return;let b=ksCtx.createBuffer(1,Math.ceil(ksCtx.sampleRate*d),ksCtx.sampleRate),v=b.getChannelData(0),p=0;for(let j=0;j<v.length;j++){let q=j/v.length;p=.65*p+.35*(Math.random()*2-1);v[j]=p*(breathing?Math.sin(Math.PI*q):Math.exp(-q*5))}let n=ksCtx.createBufferSource(),f=ksCtx.createBiquadFilter(),g=ksCtx.createGain();n.buffer=b;f.type='bandpass';f.frequency.value=freq;f.Q.value=.7;g.gain.value=vol;n.connect(f).connect(g).connect(ksCtx.destination);n.start()}
let ksCuts={},ksStepClock=0;
function ksSegments(i){if(ksCuts[i])return ksCuts[i];let b=ksBuf[i];if(!b)return [];let x=b.getChannelData(0),sr=b.sampleRate,w=Math.floor(sr*.02),e=[];for(let p=0;p+w<x.length;p+=w){let v=0;for(let j=p;j<p+w;j+=4)v+=x[j]*x[j];e.push(Math.sqrt(v/(w/4)))}let peak=e.reduce((a,b)=>Math.max(a,b),0),out=[];for(let j=1;j<e.length;j++){if(e[j]>peak*.16&&e[j]>e[j-1]*1.2&&(out.length===0||j*.02-out[out.length-1]>.30))out.push(Math.max(0,j*.02-.025))}return ksCuts[i]=out.length?out:[0]}
let ksMusicLevel=0;
function ksPlay(i){if(ksNodes[i])return;let b=ksBuf[i],loop=i<3||i===6,vol=[.32,.19,.8,.85,.85,.7,.45,.85][i];if(!ksCtx||ksCtx.state!=='running'||!b){if(loop){let a=ksAudio[i];a.loop=true;a.volume=i===2?ksMusicLevel:vol;if(a.paused)a.play().catch(()=>{})}return}let a=ksAudio[i];if(!a.paused)a.pause();let n=ksCtx.createBufferSource(),g=ksCtx.createGain();n.buffer=b;n.loop=loop;let t=ksCtx.currentTime;g.gain.value=i===2?ksMusicLevel:vol;n.ksGain=g;n.connect(g).connect(ksCtx.destination);ksNodes[i]=n;n.onended=()=>{if(ksNodes[i]===n)delete ksNodes[i]};if(i===3||i===7||i===5){let cuts=ksSegments(i),off=i===5?cuts[0]:cuts[Math.floor(Math.random()*cuts.length)],rate=i===5?1:.92+Math.random()*.18,d=Math.min(i===5?.85:.25,b.duration-off);n.playbackRate.value=rate;g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+Math.max(0,d/rate-.045));g.gain.linearRampToValueAtTime(0,t+d/rate);n.start(0,off,d)}else n.start()}
function ksStop(i){let a=ksAudio[i];if(a&&!a.paused){a.pause();a.currentTime=0}let n=ksNodes[i];if(n){delete ksNodes[i];try{n.stop()}catch(e){}}}
const ksImpact=new Audio('audio/impact.mp3');ksImpact.preload='auto';let ksImpactBuffer=null,ksImpactLoading=null;async function ksLoadImpact(){if(!ksCtx||ksImpactBuffer)return;if(!ksImpactLoading)ksImpactLoading=fetch(ksImpact.src).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>ksCtx.decodeAudioData(b)).then(b=>{ksImpactBuffer=b}).catch(()=>{}).finally(()=>{ksImpactLoading=null});return ksImpactLoading}function ksSheet(first){if(ksCtx&&ksImpactBuffer){let n=ksCtx.createBufferSource(),g=ksCtx.createGain();n.buffer=ksImpactBuffer;g.gain.value=first?2.25:1.5;n.connect(g).connect(ksCtx.destination);n.start();return true}ksLoadImpact();ksImpact.currentTime=0;ksImpact.volume=1;ksImpact.play().catch(()=>{ksNoise(.42,.8,1600)});return true}
function ksMetal(heavy=false,first=false){ksUnlock();if(heavy&&ksSheet(first))return;let b=ksBuf[5];if(ksCtx&&ksCtx.state==='running'){let t=ksCtx.currentTime;if(b){let cuts=ksSegments(5),off=cuts[0]||0;if(heavy){let x=b.getChannelData(0),best=-1;for(let p of cuts){let sum=0,j0=Math.floor(p*b.sampleRate),end=Math.min(x.length,j0+Math.floor(.12*b.sampleRate));for(let j=j0;j<end;j+=4)sum+=x[j]*x[j];if(sum>best){best=sum;off=p}}}let n=ksCtx.createBufferSource(),g=ksCtx.createGain(),d=Math.min(heavy?.65:.85,b.duration-off);n.buffer=b;n.playbackRate.value=heavy?.87:1;g.gain.setValueAtTime(heavy?1.25:1,t);g.gain.setValueAtTime(heavy?1.25:1,t+Math.max(0,d/n.playbackRate.value-.09));g.gain.linearRampToValueAtTime(0,t+d/n.playbackRate.value);n.connect(g).connect(ksCtx.destination);if(d>0)n.start(0,off,d)}if(heavy||!b){ksNoise(heavy?.42:.28,heavy?.75:.35,heavy?1800:950);for(let f of [173,317,593,1129,2381]){let o=ksCtx.createOscillator(),g=ksCtx.createGain();o.frequency.value=f;g.gain.setValueAtTime((heavy?.18:.07),t);g.gain.exponentialRampToValueAtTime(.001,t+.38);o.connect(g).connect(ksCtx.destination);o.start(t);o.stop(t+.4)}}}else{let a=ksAudio[5].cloneNode();a.volume=heavy?1:.8;a.play().then(()=>setTimeout(()=>a.pause(),850)).catch(()=>{})}}
function ksHit(i){if(i===5){ksMetal();return}ksStop(i);ksPlay(i);if(i===4){ksNoise(.65,.9,1800);ksNoise(.3,.7,140)}else if(i===5&&!ksBuf[i])ksNoise(.35,.5,550)}
function ksWoodStep(fast=false){
 if(!ksCtx||ksCtx.state!=='running'){ksNoise(.17,.25,290);return}
 const t=ksCtx.currentTime,osc=ksCtx.createOscillator(),g=ksCtx.createGain();
 osc.type='triangle';osc.frequency.setValueAtTime(102,t);osc.frequency.exponentialRampToValueAtTime(48,t+.11);
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.19,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.15);
 osc.connect(g).connect(ksCtx.destination);osc.start(t);osc.stop(t+.16);
 const creak=ksCtx.createOscillator(),f=ksCtx.createBiquadFilter(),cg=ksCtx.createGain(),offset=.065;
 creak.type='sawtooth';creak.frequency.setValueAtTime(fast?285:245,t+offset);
 creak.frequency.linearRampToValueAtTime(fast?170:145,t+offset+.19);
 f.type='bandpass';f.frequency.value=620;f.Q.value=1.7;
 cg.gain.setValueAtTime(.001,t+offset);cg.gain.linearRampToValueAtTime(.055,t+offset+.055);
 cg.gain.exponentialRampToValueAtTime(.001,t+offset+.26);
 creak.connect(f).connect(cg).connect(ksCtx.destination);creak.start(t+offset);creak.stop(t+offset+.27);
 ksNoise(.085,.18,480);
}
let interiorMusic=null;
function ksInteriorMusic(level){interiorMusic=level}
function ksTick({live,moving,fast,chasing,inside,modal,holding},dt=0){for(let i=0;i<2;i++){if(live&&(i===0||!inside))ksPlay(i);else ksStop(i)}ksMusicLevel=interiorMusic!==null?Math.max(0,Math.min(.8,interiorMusic)):chasing?Math.min(.8,ksMusicLevel+dt*2):Math.max(0,ksMusicLevel-dt*.8/2.2);if(chasing||ksMusicLevel>0){ksPlay(2);if(ksNodes[2]?.ksGain)ksNodes[2].ksGain.gain.value=ksMusicLevel;ksAudio[2].volume=ksMusicLevel}else ksStop(2);if(moving){ksPhase+=dt*(fast?3.4:1.8);ksStepClock-=dt;if(ksStepClock<=0){ksStepClock=fast?.29:.55;let i=fast?7:3;if(!ksBuf[i]&&ksBuf[fast?3:7])i=fast?3:7;if(inside){ksStop(3);ksStop(7);ksWoodStep(fast)}else if(ksBuf[i]){ksStop(i);ksPlay(i)}else ksNoise(.16,.65,fast?420:260)}}else{ksStepClock=0;ksStop(3);ksStop(7)}ksBob+=((moving?Math.sin(ksPhase*Math.PI*2)*(fast?.065:.035):0)-ksBob)*Math.min(1,dt*14);if(live&&!modal&&!holding){ksPlay(6)}else ksStop(6)}
return Object.freeze({
    get ksBob(){return ksBob;},
    set ksBob(value){ksBob=value;},
    get ksHit(){return ksHit;},
    get ksImpact(){return ksImpact;},
    get ksLoadImpact(){return ksLoadImpact;},
    get ksMetal(){return ksMetal;},
    get ksInteriorMusic(){return ksInteriorMusic;},
    get ksPlay(){return ksPlay;},
    get ksStepClock(){return ksStepClock;},
    set ksStepClock(value){ksStepClock=value;},
    get ksStop(){return ksStop;},
    get ksTick(){return ksTick;},
    get ksUnlock(){return ksUnlock;}
});
}
