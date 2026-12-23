import {RETURN_SPEED,RETURN_RUN_MULTIPLIER} from '../return-road.js?v=20261217-patrol20';
import {createProgress} from './progress.js';
import {ROUTES,JUNCTION} from './routes.js?v=20261223-horizon1';
import {createJourney,advanceJourney,pathCenter,FIELD_BRANCH,FIELD_TRAP,LOOP_SHED,beginPursuit,startPursuit,restartPursuit,chaseCaught,trapCompanion,activeRifts} from './journey.js?v=20261218-rift3';
export const dependencies=['dom','dialogue','player-state','story','audio-system'];
import {playCue} from './sound.js?v=20261217-yard13';
export function init(ctx){
 const $=ctx.dom.$,P=ctx['player-state'],audio=ctx['audio-system'],dialogue=ctx.dialogue;
 const ui=$('endingUI'), buttons=$('endingOptions'), title=$('endingTitle'), detail=$('endingDetail'), fx=$('endingFX');
 let storage;try{storage=globalThis.localStorage}catch{}
 const progress=createProgress(storage);
 const HOLD_LOG_SECONDS=3.5, WALK_LOG_SECONDS=3.5;
 let holdStarted=false;
 let shedKnocked=false,shedEvent=null,northStatic=false;let phase='idle',queue=[],at=0,current=null,elapsed=0,held=false,scene='road',effect='',moved=0,stepStartZ=0,journey=null,photo='',retrying=false;
 const staticCanvas=document.createElement('canvas');staticCanvas.id='endingStatic';staticCanvas.width=320;staticCanvas.height=540;const staticCtx=staticCanvas.getContext?.('2d');const staticPixels=staticCtx?.createImageData?.(320,540);let staticClock=0,staticSeed=881,memoryClock=0;
 const handImg=document.createElement('img');handImg.id='endingHandhold';handImg.src='images/endings/hand-hold.webp?v=20261218-bond2';handImg.alt='';
 const photoImg=document.createElement('img');photoImg.id='endingMemory';photoImg.alt='';
 // Ease the noise above its minimum without changing the journey or timing.
 function northNoise(){const raw=Math.max(.055,journey?.kind==='north'?journey.noise:.19);return .055+(raw-.055)*.85}
 function updateStatic(dt){
  const memory=effect==='memory'&&!!photo;memoryClock=memory?memoryClock+dt:0;
  const a=northStatic&&effect!=='black'&&effect!=='closed'?northNoise():0;const noise=memory ? .14 : a;fx.dataset.noise=a.toFixed(3);fx.dataset.memoryNoise=memory?'0.140':'0.000';staticCanvas.style.opacity=String(noise);
  if(journey){ui.dataset.mio=journey.mode;ui.dataset.sink=journey.sink.toFixed(3);ui.dataset.enemy=journey.enemy?.phase||'';ui.dataset.enemyDistance=journey.enemy?Math.hypot(journey.enemy.x-P.px,journey.enemy.z-P.pz).toFixed(2):'';ui.dataset.hand=journey.hand?'on':'off';ui.dataset.encroach=journey.encroach.toFixed(3);ui.dataset.handVisible=journey.handVisible?'on':'off';ui.dataset.rifts=String(activeRifts(journey,P).length);ui.dataset.trap=journey.trap?journey.trap.x.toFixed(2)+','+journey.trap.z.toFixed(2):''}
  if(!staticCtx||!staticPixels||noise<.001)return;staticClock+=dt;if(staticClock<.085)return;staticClock=0;
  const pixels=staticPixels.data,w=staticCanvas.width,h=staticCanvas.height;for(let y=0;y<h;y++){const band=memory?((y+Math.floor(memoryClock*90))%97<3?62:0):((y+Math.floor((journey?.time||0)*16))%133<2?30:0);for(let x=0;x<w;x++){staticSeed=(Math.imul(staticSeed,1664525)+1013904223)>>>0;const i=(y*w+x)*4,v=Math.min(255,(staticSeed>>>24)+band);pixels[i]=pixels[i+1]=pixels[i+2]=v;pixels[i+3]=255}}staticCtx.putImageData(staticPixels,0,0)
 }
 function setEffect(value){effect=value;fx.dataset.effect=value;
  fx.replaceChildren();if(value!=='memory'){memoryClock=0;fx.dataset.memoryNoise='0.000'}if(northStatic&&value!=='black'&&value!=='closed'){fx.appendChild(staticCanvas);const a=northNoise();staticCanvas.style.opacity=String(a);fx.dataset.noise=a.toFixed(3)}if(journey?.handVisible&&value!=='black'&&value!=='closed'){fx.appendChild(handImg)}if(value==='memory'&&photo){photoImg.src='images/endings/'+photo+'.webp?v=20261218-memory3';fx.appendChild(photoImg);fx.appendChild(staticCanvas);staticCanvas.style.opacity='.14';fx.dataset.memoryNoise='0.140'}if(value==='eyes'){
   const eyes=[[50,10,33,-8],[13,19,23,9],[85,23,29,-7],[30,35,14,12],[69,34,20,-11],[94,5,16,6],[6,3,12,0],[49,45,10,-4],[77,49,8,8]];
   for(let i=0;i<eyes.length;i++){const [x,y,w,r]=eyes[i],el=document.createElement('span');el.className='ending-eye';el.setAttribute?.('aria-hidden','true');Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'vw',transform:'translate(-50%,-50%) rotate('+r+'deg)',animationDelay:(i*.67)+'s',animationDuration:(5.2+i*.43)+'s'});fx.appendChild(el)}
  }
 }
 function clearUI(){delete ui.dataset.targetBearing;delete ui.dataset.focusReady;delete ui.dataset.grip;ui.style.display='none';buttons.replaceChildren();title.textContent='';detail.textContent=''}
 function panel(heading,description,options){clearUI();title.textContent=heading;detail.textContent=description;ui.style.display='flex';ui.style.pointerEvents='auto';
  for(const o of options){const b=document.createElement('button');b.type='button';b.dataset.endingChoice=o.id||'';b.textContent=o.label;b.disabled=!!o.disabled;if(o.description){const sub=document.createElement('small');sub.textContent=o.description;b.appendChild(sub)}
   if(o.hold){b.onpointerdown=e=>{e.preventDefault?.();if(!P.active)return;held=true;b.setPointerCapture?.(e.pointerId)};
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held=false;
    b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault?.();held=true}};b.onkeyup=()=>held=false;
   }else b.onclick=()=>{if(P.active&&!b.disabled)o.run?.()};buttons.appendChild(b)}
 }
 function lock(on){ctx.story.setDialogueLock(on)}
 function reset(){journey=null;photo='';retrying=false;northStatic=false;shedEvent=null;for(const k of ['journey','mio','sink','enemy','enemyDistance','hand','handVisible','encroach','rifts','trap','shedEvent'])delete ui.dataset[k];fx.dataset.noise='0';staticCanvas.style.opacity='0';shedKnocked=false;phase='idle';ui.dataset.step='idle';queue=[];current=null;held=false;clearUI();dialogue.clear();setEffect('');fx.style.display='none';fx.style.opacity='1';scene='road';elapsed=0;lock(false)}
 function open({preservePose=false}={}){reset();if(!preservePose){P.px=0;P.pz=0;P.yaw=0;P.pitch=0}scene=preservePose?'yard':'junction';phase='junction';ui.dataset.scene=scene;ui.dataset.step='junction';lock(true);fx.style.display='block';const routes=JUNCTION.map(([id,label,description])=>({id,label,description,disabled:!ROUTES[id],run:()=>start(id)}));
  routes.push({id:'06',label:progress.unlocked?'古民家に戻る。':'？？？？',description:progress.unlocked?'宗明の帰りを待つことにする。':'5種類のエンディングに到達すると解放されます。 '+progress.count+'/5',disabled:!progress.unlocked||!ROUTES['06'],run:()=>start('06')});
  panel('どの道を進む？',preservePose?'画面をドラッグして道を見渡す。':'',routes);
 }
 function introduce({preservePose=false}={}){reset();phase='introduction';scene=preservePose?'yard':'junction';lock(true);const thoughts=['…………。','……待てよ。','あの日記……。','ここから出ようとした人たちがいたんだ。','……何か、手掛かりになるかもしれない。','もう一度、思い出してみよう……。'];let i=0;function advance(){if(i>=thoughts.length){open({preservePose});return}dialogue.show(thoughts[i++],{name:'主人公',onAdvance:advance})}advance()}
 function start(id,{test=false,preservePose=false}={}){if(!ROUTES[id]||(id==='06'&&!test&&!progress.unlocked))return false;phase='route';if(id!=='01'&&!preservePose)northStatic=false;queue=[...ROUTES[id]];at=0;if(!preservePose){journey=null;P.yaw=0;P.pitch=0;P.px=0;P.pz=id==='03'?FIELD_BRANCH:0;}fx.style.display='block';next();return true}
 function next(preserveControls=false){dialogue.clear();clearUI();held=false;elapsed=0;holdStarted=false;moved=0;stepStartZ=P.pz;retrying=false;shedEvent=null;delete ui.dataset.shedEvent;current=queue[at++];if(!current){open();return}const step=current;ui.dataset.step=step.type;ui.dataset.scene=scene;preserveControls=preserveControls===true&&['scene','walk'].includes(step.type);if(!preserveControls)lock(true);
  switch(step.type){
   case 'scene':{
    scene=step.name;ui.dataset.scene=scene;photo=step.photo||'';if(photo)fx.dataset.photo=photo;else delete fx.dataset.photo;
    if(step.reset!==false){P.px=0;P.pz=0;P.yaw=step.yaw||0;P.pitch=step.pitch||0}
    if(step.journey){
     if(journey?.kind!==step.journey)journey=createJourney(step.journey);if(step.journey==='north')northStatic=true;
     if(step.mio&&step.mio!==journey.mode){journey.mode=step.mio;journey.pace=0;if(step.mio==='follow')journey.align=.85;
      if(step.mio==='rescue'){if(step.journey==='north')trapCompanion(journey,P);else{journey.z=FIELD_TRAP;journey.x=pathCenter(step.journey,FIELD_TRAP)+.05;journey.heading=Math.PI;journey.focus=1.0;journey.align=0;journey.hand=false;journey.handVisible=false}if(journey.enemy)journey.enemy.phase='rescue'}
      else if(step.mio==='rescued'){journey.heading=Math.PI;journey.focus=.8}
      else if(step.mio==='gone'){journey.hand=false;journey.handVisible=false;journey.focus=journey.focusEnemy=0;if(journey.enemy){journey.enemy.phase='left';journey.align=.65}}
     }
     if(step.hand!==undefined){journey.hand=step.hand;journey.handVisible=step.hand;}
     if(step.pursuit){beginPursuit(journey,P)}
     if(step.focus==='enemy'){journey.focus=0;journey.focusEnemy=1.0}
     if(step.focus==='mio'){journey.focusEnemy=0;journey.focus=1.0;journey.align=0}
     if(step.focus==='ahead'){journey.focus=journey.focusEnemy=0;journey.align=1.05;}
     if(scene==='mio-road'||scene==='field-mio')journey.focus=1.0;
     ui.dataset.journey=journey.kind;
    }else{journey=null;delete ui.dataset.journey;fx.dataset.noise='0';staticCanvas.style.opacity='0'}
    setEffect(step.effect);if(step.effect==='quake')playCue('rumble');next(preserveControls);break;
   }
   case 'line':if(journey?.mode==='follow'&&!journey.enemy&&!journey.handVisible){journey.align=0;journey.focus=1.05;journey.conversationFacing=true;}dialogue.show(step.text,{name:step.name,onAdvance:next});break;
   case 'walk':if(journey){
    const conversation=journey.conversationFacing||journey.focus>0||journey.focusEnemy>0;journey.conversationFacing=false;
    journey.focus=journey.focusEnemy=0;if(journey.handVisible){journey.handVisible=false;setEffect(effect)}
    if(step.chase){P.yaw=0;P.pitch=0;startPursuit(journey,P)}else if(conversation&&journey.mode==='follow'){P.yaw=0;P.pitch=0;journey.align=.3;}
   }
   if(!preserveControls)lock(false);for(const entry of step.lines||[])dialogue.show(entry.text,{name:entry.name,controlSeconds:WALK_LOG_SECONDS,autoSeconds:step.escape?WALK_LOG_SECONDS:0});panel('',step.hint,step.shed?[{label:'小屋の扉を調べる',run:()=>startShed()}]:[]);ui.style.pointerEvents=step.shed?'auto':'none';break;
   case 'wait':case 'auto':break;
   case 'cue':playCue(step.sound);next();break;
   case 'action':panel('',step.hint,[{label:step.label,run:next}]);break;
   case 'hold':panel('',step.feedback==='grip'?'長押しして手を離さない': '',[{label:step.label,hold:true}]);break;
   case 'explore':{const visited=new Set();function showItems(){panel('自室を調べる','',step.items.map(([label,text])=>({label,description:visited.has(label)?'調べた':'' ,run:()=>{visited.add(label);clearUI();dialogue.show(text,{name:'主人公',onAdvance:showItems})}})).concat({label:'休む',run:next}));}showItems();break}
   case 'choice':panel('どうする？','',step.options.map(([id,label,description])=>({id,label,description,disabled:!ROUTES[id],run:()=>start(id,{preservePose:id==='03'&&journey?.kind==='field'})})));break;
   case 'end':phase='finale';setEffect('black');queue=step.lines.map(text=>({type:'line',name:'',text}));queue.push({type:'result',id:step.id,title:step.title});at=0;next();break;
   case 'result':progress.record(step.id);phase='result';panel('ENDING '+step.id+' '+step.title,'到達 '+progress.count+'/5',[{label:'分岐からやり直す',run:open},{label:'タイトルに戻る',run:()=>globalThis.location?.reload()}]);break;
   default:throw Error('Unknown ending step '+step.type);
  }ui.style.pointerEvents=current?.type==='walk'&&!current.shed?'none':'auto';
 }
 function turnToward(yaw,pitch,dt){const k=1-Math.exp(-dt*8),delta=Math.atan2(Math.sin(yaw-P.yaw),Math.cos(yaw-P.yaw));P.yaw+=delta*k;P.pitch+=(pitch-P.pitch)*k}
 function startShed(){if(shedKnocked||shedEvent||!current?.shed)return;shedEvent={phase:'approach',time:0};ui.dataset.shedEvent='approach';panel('','……あの小屋……。',[]);ui.style.pointerEvents='none'}
 function updateShed(dt){
  const e=shedEvent;if(!e)return;
  if(e.phase==='approach'){
   const dx=LOOP_SHED.approachX-P.px,dz=LOOP_SHED.z-P.pz,d=Math.hypot(dx,dz),amount=Math.min(d,3.6*dt),before=P.pz;
   if(d>.001){P.px+=dx/d*amount;P.pz+=dz/d*amount;moved+=Math.max(0,P.pz-before)/RETURN_SPEED}
   const bearing=Math.atan2(LOOP_SHED.doorX-P.px,LOOP_SHED.z-P.pz);turnToward(bearing,0,dt);
   if(d<.06&&Math.abs(Math.atan2(Math.sin(bearing-P.yaw),Math.cos(bearing-P.yaw)))<.12){e.phase='knock';e.time=0;shedKnocked=true;ui.dataset.shedEvent='knock';playCue('doorbang');setEffect('quake');panel('', '……開かない。中から何かが叩いている。',[]);ui.style.pointerEvents='none'}
  }else if(e.phase==='knock'){turnToward(Math.atan2(LOOP_SHED.doorX-P.px,LOOP_SHED.z-P.pz),0,dt);e.time+=dt;if(e.time>.55&&effect==='quake')setEffect('');if(e.time>=2.2){e.phase='turn';ui.dataset.shedEvent='turn';e.time=0}}
  else {turnToward(0,0,dt);e.time+=dt;if(e.time>=.75){P.yaw=0;P.pitch=0;shedEvent=null;ui.dataset.shedEvent='done';panel('',current.hint,[]);ui.style.pointerEvents='none'}}
 }
 function update(dt){if(phase==='idle'||!P.active){held=false;return;}const step=current;if(!step){if(phase==='introduction')dialogue.update(dt);return;}
  let walking=false,fast=false,journeyAdvanced=false,walkInput=false;
  if(step.type==='walk'&&shedEvent){updateShed(dt)}
  else if(step.type==='walk'&&!retrying){
   const f=P.axes[1]+(P.keys.w?1:0)-(P.keys.s?1:0),side=P.axes[0]+(P.keys.d?1:0)-(P.keys.a?1:0);
   walkInput=Math.hypot(f,side)>.15||!!P.look;const norm=Math.max(1,Math.hypot(f,side)),forward=(Math.cos(P.yaw)*f-Math.sin(P.yaw)*side)/norm,strafe=(Math.sin(P.yaw)*f+Math.cos(P.yaw)*side)/norm;
   fast=!!(step.chase||P.run||P.keys.shift);const speed=RETURN_SPEED*(fast?RETURN_RUN_MULTIPLIER:1);
   // Count real progress along each path in walking-equivalent seconds, not elapsed input time.
   // Give the final segment enough room to finish even when it begins away from the origin.
   const beforeX=P.px,beforeZ=P.pz,width=scene.startsWith('field')?.38:1.2;
   const dz=Math.min(forward*dt*speed,Math.max(0,(step.seconds-moved)*RETURN_SPEED));
   if(Math.hypot(f,side)>.15){P.pz=Math.max(-2,P.pz+dz);const center=journey?pathCenter(journey.kind,P.pz):0;P.px=Math.max(center-width,Math.min(center+width,P.px+strafe*dt*speed));if(journey)moved=Math.max(0,P.pz-stepStartZ)/RETURN_SPEED;else moved+=Math.max(0,P.pz-beforeZ)/RETURN_SPEED}
   walking=Math.hypot(P.px-beforeX,P.pz-beforeZ)>1e-6;
   if(step.shed&&!shedKnocked&&(P.pz>=LOOP_SHED.z-2.5||moved>=step.seconds-1e-8)){startShed();walking=false}
   else if(moved>=step.seconds-1e-8&&!dialogue.pending){if(journey&&walking){advanceJourney(journey,P,dt,true);journeyAdvanced=true}next(true);walking=false}
  }else if(step.type==='auto'){P.pz+=dt*step.speed;elapsed+=dt;walking=true;if(elapsed>=step.seconds)next()}else if(step.type==='wait'){const remaining=step.seconds-elapsed;elapsed+=dt;if(elapsed>=step.seconds){if(journey){advanceJourney(journey,P,Math.min(dt,remaining),false);journeyAdvanced=true}next()}}
  else if(step.type==='hold'){
   const duration=Math.max(step.seconds,step.lines.length*HOLD_LOG_SECONDS);
   if(held){
    if(!holdStarted){
     holdStarted=true;setEffect(step.effect);
     for(const [name,text] of step.lines)dialogue.show(text,{name,autoSeconds:HOLD_LOG_SECONDS});
    }
    elapsed=Math.min(duration,elapsed+dt);
    dialogue.update(dt);
    if(elapsed>=duration-1e-8&&!dialogue.pending)next();
   }else if(elapsed>0&&step.feedback==='grip')elapsed=Math.max(0,elapsed-dt*.7);
   // Closed eyes remain closed after release, including while the user resumes
   // holding; timed lines pause with the hold and can never be skipped by tap.
   if(current===step&&step.feedback==='grip'){const pct=Math.round(elapsed/duration*100);ui.dataset.grip=String(pct);detail.textContent=(held?'手を握りしめる…':'手が滑っていく…')+'  '+pct+'%';}

  }
  if(journey&&!retrying&&!journeyAdvanced)advanceJourney(journey,P,dt,walking);
  if(step.chase&&journey&&current===step&&!retrying&&chaseCaught(journey,P)){
   retrying=true;lock(true);setEffect('black');panel('追いつかれた。','', [{label:'もう一度逃げる',run:()=>{retrying=false;restartPursuit(journey,P,stepStartZ);moved=0;lock(false);setEffect('');panel('',step.hint,[]);ui.style.pointerEvents='none'}}]);walking=false;
  }
  updateStatic(dt);
  if(current===step&&step.type!=='hold'&&!retrying)dialogue.update(dt,step.type==='walk'&&(walkInput||step.chase||moved>=step.seconds-1e-8));
  audio.ksTick({live:!['black','closed','eyes','silent','quake','submerged'].includes(effect)&&scene!=='black'&&!scene.startsWith('room'),moving:walking,fast:walking&&fast,chasing:!!(journey?.enemy&&['running','rescue'].includes(journey.enemy.phase)&&!retrying),inside:scene.startsWith('house'),modal:!walking,holding:false},dt);
 }
 return Object.freeze({open,introduce,start,reset,update,get active(){return phase!=='idle'},get phase(){return phase},get scene(){return scene},get journey(){return journey},get effect(){return effect},get step(){return current?.type||''},get count(){return progress.count},get unlocked(){return progress.unlocked}});
}
