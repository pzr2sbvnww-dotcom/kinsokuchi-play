// Feature owns its private state. Only the API below is shared.
export const dependencies = ["audio-system","dom","player-state","shed-geometry","story","wanderer"];
export function init(ctx){
let shedVisible=false,inside=false,hidePhase=0,hideTime=0,holding=false,breath=0,pressure=0,lightTime=0,noiseClock=0,escaped=false,chaseTime=0;
function soundHit(freq=70,d=.16){try{if(!ctx.story.ac)return;let n=ctx.story.ac.createBuffer(1,Math.floor(ctx.story.ac.sampleRate*d),ctx.story.ac.sampleRate),a=n.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.exp(-i/a.length*6);let src=ctx.story.ac.createBufferSource(),f=ctx.story.ac.createBiquadFilter(),g=ctx.story.ac.createGain();src.buffer=n;f.type='lowpass';f.frequency.value=freq;g.gain.value=.5;src.connect(f);f.connect(g);g.connect(ctx.story.ac.destination);src.start()}catch(e){}}
function hideUI(){Object.assign(ctx.dom.$('hold').style,{left:'auto',right:'17px'});document.body.classList.toggle('hiding',inside);ctx.dom.$('hideControls').style.display=inside&&!ctx["shed-geometry"].transition?'block':'none';ctx.dom.$('shade').style.display=inside?'block':'none';ctx.dom.$('hold').style.display=hidePhase===1||hidePhase===2?'block':'none';ctx.dom.$('hold').innerHTML=hidePhase===2?'息を整える<br><small>長押し</small>':'ドアを押さえる<br><small>長押し</small>';ctx.dom.$('leaveShed').style.display=hidePhase===3?'block':'none';ctx.dom.$('darken').style.display=ctx["player-state"].lamp&&hidePhase<3?'block':'none';ctx.dom.$('darken').classList.toggle('secondary',hidePhase>0);ctx.dom.$('darken').textContent='光を消す'}
function enter(){if(!ctx["player-state"].active||!shedVisible||inside||escaped||Math.abs(ctx["player-state"].pz-ctx["shed-geometry"].shedZ)>3)return;inside=true;ctx["shed-geometry"].transition=1;ctx["shed-geometry"].transitionTime=0;ctx["shed-geometry"].fromX=ctx["player-state"].px;ctx["shed-geometry"].fromZ=ctx["player-state"].pz;ctx["shed-geometry"].fromYaw=ctx["player-state"].yaw;ctx["player-state"].run=false;ctx.dom.$('run').textContent='走る';ctx.story.stopInput();ctx["player-state"].pitch=0;hidePhase=0;hideTime=pressure=lightTime=noiseClock=breath=0;holding=false;ctx.dom.$('enterShed').style.display='none';hideUI();ctx.story.say('はぁ…はぁ…',1.8);ctx["audio-system"].ksHit(5);soundHit(550,.35)}
function leave(){if(hidePhase!==3||ctx["shed-geometry"].transition)return;ctx["shed-geometry"].transition=2;ctx["shed-geometry"].transitionTime=0;ctx["shed-geometry"].fromX=ctx["player-state"].px;ctx["shed-geometry"].fromZ=ctx["player-state"].pz;ctx["shed-geometry"].fromYaw=ctx["player-state"].yaw;ctx["audio-system"].ksStepClock=0;hideUI();ctx["audio-system"].ksMetal();soundHit(550,.35)}
let scareTime=-1;function failHide(){if(scareTime>=0)return;ctx["audio-system"].ksHit(4);ctx["shed-geometry"].transition=0;holding=false;scareTime=0;ctx["shed-geometry"].doorShift=0;ctx.dom.$('hideControls').style.display='none';ctx.story.clearDialogue();soundHit(1800,.4);soundHit(95,.5)}function stepScare(dt){scareTime+=dt;ctx["shed-geometry"].doorShift=Math.min(2.15,scareTime*14);ctx["player-state"].yaw=-Math.PI/2+Math.sin(scareTime*65)*.07;ctx["player-state"].pitch=Math.sin(scareTime*52)*.04;if(scareTime>.14){ctx.dom.$('scare').style.display='block';ctx.dom.$('scare').firstElementChild.style.transform='scale('+Math.min(3.4,1+Math.max(0,scareTime-.14)*6)+') translateX('+Math.sin(scareTime*71)*1.5+'%)'}if(scareTime>1.1){ctx.dom.$('scare').style.display='none';scareTime=-1;inside=false;hideUI();ctx.wanderer.endGame('GAME OVER — もうひとりじゃない。')}}
function updateHide(dt){if(ctx["shed-geometry"].transition)return;hideTime+=dt;noiseClock+=dt;if(ctx["player-state"].lamp&&hidePhase<3){lightTime+=dt;if(lightTime>1&&lightTime-dt<=1)ctx.story.say('……光だ',4);if(lightTime>5){failHide();return}}else lightTime=0;
if(hidePhase===0){if(hideTime<7&&noiseClock>.65){noiseClock=0;soundHit(90,.24)}if(hideTime>4&&hideTime-dt<=4)ctx.story.say('…どこだ～？',3);if(hideTime>11){hidePhase=1;hideTime=0;ctx["audio-system"].ksMetal(true,hidePhase===1&&hideTime<.1);hideUI();ctx.story.say('ここにいるのか～？',3)}}
else if(hidePhase===1){if([2.1,4.4,6.6,8.5].some(v=>hideTime>=v&&hideTime-dt<v))ctx["audio-system"].ksMetal(true,hidePhase===1&&hideTime<.1);if(noiseClock>.48){noiseClock=0;soundHit(1250,.22)}pressure=Math.max(0,pressure+dt*(holding?-3:1));if(pressure>.65){ctx["shed-geometry"].doorShift=2.05;failHide();return}if(hideTime>6&&hideTime-dt<=6)ctx.story.say('ここにいるんだろ～？',3);if(hideTime>10){hidePhase=2;hideTime=0;breath=0;holding=false;ctx.dom.$('hold').classList.remove('pressed');hideUI();ctx.story.say('はぁ……はぁ……',3)}}
else if(hidePhase===2){breath=Math.max(0,breath+dt*(holding?-1.7:1));if(breath>2&&breath-dt<=2)ctx.story.say('……何か聞こえるぞ。',2);if(breath>4.5){failHide();return}if(!holding&&noiseClock>.6&&hideTime<7){noiseClock=0;soundHit(250,.3)}if(hideTime>3&&hideTime-dt<=3)ctx.story.say('……寂しいよ……',3);if(hideTime>7&&noiseClock>.8){noiseClock=0;soundHit(70,Math.max(.06,.22-(hideTime-7)*.02))}if(hideTime>14){hidePhase=3;holding=false;ctx.dom.$('hold').classList.remove('pressed');hideUI();ctx.story.clearDialogue()}}
}
ctx.dom.$('enterShed').onclick=enter;ctx.dom.$('leaveShed').onclick=leave;ctx.dom.$('darken').onclick=()=>{ctx["player-state"].lamp=false;ctx.dom.$('lamp').style.opacity=ctx["player-state"].lamp?1:.5;hideUI()};ctx.dom.$('hold').onpointerdown=e=>{e.preventDefault();ctx.dom.$('hold').setPointerCapture(e.pointerId);holding=true;ctx.dom.$('hold').classList.add('pressed')};for(let n of ['pointerup','pointercancel','lostpointercapture'])ctx.dom.$('hold').addEventListener(n,()=>{holding=false;ctx.dom.$('hold').classList.remove('pressed')});
return Object.freeze({
    get chaseTime(){return chaseTime;},
    set chaseTime(value){chaseTime=value;},
    get escaped(){return escaped;},
    set escaped(value){escaped=value;},
    get hidePhase(){return hidePhase;},
    set hidePhase(value){hidePhase=value;},
    get hideTime(){return hideTime;},
    get hideUI(){return hideUI;},
    get holding(){return holding;},
    set holding(value){holding=value;},
    get inside(){return inside;},
    set inside(value){inside=value;},
    get scareTime(){return scareTime;},
    get shedVisible(){return shedVisible;},
    set shedVisible(value){shedVisible=value;},
    get soundHit(){return soundHit;},
    get stepScare(){return stepScare;},
    get updateHide(){return updateHide;}
});
}
