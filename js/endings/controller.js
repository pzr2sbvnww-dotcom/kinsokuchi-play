import {RETURN_SPEED,RETURN_RUN_MULTIPLIER} from '../return-road.js?v=20261217-patrol20';
import {createProgress} from './progress.js';
import {ROUTES,JUNCTION} from './routes.js?v=20261218-art3';
export const dependencies=['dom','dialogue','player-state','story','audio-system'];
import {playCue} from './sound.js?v=20261217-yard13';
export function init(ctx){
 const $=ctx.dom.$,P=ctx['player-state'],audio=ctx['audio-system'],dialogue=ctx.dialogue;
 const ui=$('endingUI'), buttons=$('endingOptions'), title=$('endingTitle'), detail=$('endingDetail'), fx=$('endingFX');
 let storage;try{storage=globalThis.localStorage}catch{}
 const progress=createProgress(storage);
 let shedKnocked=false;let phase='idle',queue=[],at=0,current=null,elapsed=0,held=false,scene='road',effect='',lineAt=0,moved=0,surveyAt=0,surveyFocus=0,surveyYaw=0,surveyPitch=0;
 function setEffect(value){effect=value;fx.dataset.effect=value;
  fx.replaceChildren();if(value==='eyes'){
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
 function surveyPanel(step){
  const target=step.targets[surveyAt];surveyFocus=0;
  if(!target){P.yaw=surveyYaw;P.pitch=surveyPitch;next();return}
  const yaw=Math.atan2(target.x-P.px,target.z-P.pz);const description=target.hint;
  panel('',description,[{label:'確かめる',disabled:true,run:()=>{surveyAt++;surveyPanel(step)}}]);
  ui.dataset.targetBearing=String(yaw);ui.dataset.focusReady='false';
 }
 function lock(on){ctx.story.setDialogueLock(on)}
 function reset(){shedKnocked=false;phase='idle';ui.dataset.step='idle';queue=[];current=null;held=false;clearUI();dialogue.clear();setEffect('');fx.style.display='none';fx.style.opacity='1';scene='road';elapsed=0;lock(false)}
 function open({preservePose=false}={}){reset();if(!preservePose){P.px=0;P.pz=0;P.yaw=0;P.pitch=0}scene=preservePose?'yard':'junction';phase='junction';ui.dataset.scene=scene;ui.dataset.step='junction';lock(true);fx.style.display='block';const routes=JUNCTION.map(([id,label,description])=>({id,label,description,disabled:!ROUTES[id],run:()=>start(id)}));
  routes.push({id:'06',label:progress.unlocked?'古民家に戻る。':'？？？？',description:progress.unlocked?'宗明の帰りを待つことにする。':'5種類のエンディングに到達すると解放されます。 '+progress.count+'/5',disabled:!progress.unlocked||!ROUTES['06'],run:()=>start('06')});
  panel('どの道を進む？',preservePose?'画面をドラッグして道を見渡す。':'',routes);
 }
 function introduce({preservePose=false}={}){reset();phase='introduction';scene=preservePose?'yard':'junction';lock(true);const thoughts=['…………。','……待てよ。','あの日記……。','ここから出ようとした人たちがいたんだ。','……何か、手掛かりになるかもしれない。','もう一度、思い出してみよう……。'];let i=0;function advance(){if(i>=thoughts.length){open({preservePose});return}dialogue.show(thoughts[i++],{name:'主人公',onAdvance:advance})}advance()}
 function start(id,{test=false}={}){if(!ROUTES[id]||(id==='06'&&!test&&!progress.unlocked))return false;phase='route';queue=[...ROUTES[id]];at=0;P.yaw=0;P.pitch=0;P.px=0;P.pz=0;fx.style.display='block';next();return true}
 function next(){dialogue.clear();clearUI();held=false;elapsed=0;lineAt=0;moved=0;current=queue[at++];if(!current){open();return}const step=current;ui.dataset.step=step.type;ui.dataset.scene=scene;lock(true);
  switch(step.type){
   case 'scene':scene=step.name;ui.dataset.scene=scene;setEffect(step.effect);if(step.effect==='quake')playCue('rumble');if(step.reset!==false){P.px=0;P.pz=0;P.yaw=step.yaw||0;P.pitch=step.pitch||0}next();break;
   case 'line':dialogue.show(step.text,{name:step.name,onAdvance:next});break;
   case 'walk':lock(false);panel('',step.hint,step.shed?[{label:'小屋の扉を開ける',run:()=>{if(shedKnocked)return;shedKnocked=true;playCue('doorbang');setEffect('quake');setTimeout(()=>{if(current===step)setEffect('')},550);panel('', '……開かない。中から何かが叩いている。',[]);ui.style.pointerEvents='none'}}]:[]);ui.style.pointerEvents=step.shed?'auto':'none';break;
   case 'wait':case 'auto':break;
   case 'cue':playCue(step.sound);next();break;
   case 'action':panel('',step.hint,[{label:step.label,run:next}]);break;
   case 'hold':panel('',step.feedback==='grip'?'長押しして手を離さない': '',[{label:step.label,hold:true}]);break;
   case 'survey':lock(false);surveyAt=0;surveyYaw=P.yaw;surveyPitch=P.pitch;surveyPanel(step);break;
   case 'explore':{const visited=new Set();function showItems(){panel('自室を調べる','',step.items.map(([label,text])=>({label,description:visited.has(label)?'調べた':'' ,run:()=>{visited.add(label);clearUI();dialogue.show(text,{name:'主人公',onAdvance:showItems})}})).concat({label:'休む',run:next}));}showItems();break}
   case 'choice':panel('どうする？','',step.options.map(([id,label,description])=>({id,label,description,disabled:!ROUTES[id],run:()=>start(id)})));break;
   case 'end':phase='finale';setEffect('black');queue=step.lines.map(text=>({type:'line',name:'',text}));queue.push({type:'result',id:step.id,title:step.title});at=0;next();break;
   case 'result':progress.record(step.id);phase='result';panel('ENDING '+step.id+' '+step.title,'到達 '+progress.count+'/5',[{label:'分岐からやり直す',run:open},{label:'タイトルに戻る',run:()=>globalThis.location?.reload()}]);break;
   default:throw Error('Unknown ending step '+step.type);
  }ui.style.pointerEvents=current?.type==='walk'&&!current.shed?'none':'auto';
 }
 function update(dt){if(phase==='idle'||!P.active){held=false;return;}const step=current;if(!step){if(phase==='introduction')dialogue.update(dt);return;}
  let walking=false,fast=false;
  if(step.type==='walk'){
   const f=P.axes[1]+(P.keys.w?1:0)-(P.keys.s?1:0),side=P.axes[0]+(P.keys.d?1:0)-(P.keys.a?1:0);
   const norm=Math.max(1,Math.hypot(f,side)),forward=(Math.cos(P.yaw)*f-Math.sin(P.yaw)*side)/norm,strafe=(Math.sin(P.yaw)*f+Math.cos(P.yaw)*side)/norm;
   fast=!!(P.run||P.keys.shift);const speed=RETURN_SPEED*(fast?RETURN_RUN_MULTIPLIER:1);
   // Count real progress along each path in walking-equivalent seconds, not elapsed input time.
   // Give the final segment enough room to finish even when it begins away from the origin.
   const beforeX=P.px,beforeZ=P.pz,width=scene.startsWith('field')?.38:1.2;
   const dz=Math.min(forward*dt*speed,Math.max(0,(step.seconds-moved)*RETURN_SPEED));
   if(Math.hypot(f,side)>.15){P.px=Math.max(-width,Math.min(width,P.px+strafe*dt*speed));P.pz=Math.max(-2,P.pz+dz);moved+=Math.max(0,P.pz-beforeZ)/RETURN_SPEED}
   walking=Math.hypot(P.px-beforeX,P.pz-beforeZ)>1e-6;
   if(moved>=step.seconds-1e-8){next();walking=false}
  }else if(step.type==='auto'){P.pz+=dt*step.speed;elapsed+=dt;walking=true;if(elapsed>=step.seconds)next()}else if(step.type==='wait'){elapsed+=dt;if(elapsed>=step.seconds)next()}
  else if(step.type==='survey'){
   const target=step.targets[surveyAt],bearing=Math.atan2(target.x-P.px,target.z-P.pz);
   const delta=Math.atan2(Math.sin(P.yaw-bearing),Math.cos(P.yaw-bearing));
   surveyFocus=Math.abs(delta)<.44?Math.min(.55,surveyFocus+dt):0;
   const ready=surveyFocus>=.55;ui.dataset.focusReady=String(ready);if(buttons.children[0])buttons.children[0].disabled=!ready;
   detail.textContent=target.hint+(ready?'\n視認した。':Math.abs(delta)>.44?(delta<0?'\n右を向く':'\n左を向く'):'\nそのまま見つめる');
  }else if(step.type==='hold'){
   // The hold itself keeps its real-time duration. At completion the player
   // can release; any spoken lines still need their individual taps.
   if(elapsed>=step.seconds){if(!dialogue.pending)next()}
   else if(held){
    if(elapsed===0)setEffect(step.effect);elapsed=Math.min(step.seconds,elapsed+dt);
    while(lineAt<step.lines.length&&elapsed>=lineAt*step.seconds/Math.max(1,step.lines.length)){const [name,text]=step.lines[lineAt++];dialogue.show(text,{name})}
    if(elapsed>=step.seconds){if(!dialogue.pending)next();else clearUI();}
   }else if(elapsed>0){if(step.feedback==='grip')elapsed=Math.max(0,elapsed-dt*.7);else{elapsed=0;setEffect('')}}
   if(current===step&&step.feedback==='grip'){const pct=Math.round(elapsed/step.seconds*100);ui.dataset.grip=String(pct);detail.textContent=(held?'手を握りしめる…':'手が滑っていく…')+'  '+pct+'%';}
  }
  dialogue.update(dt);
  audio.ksTick({live:!['black','closed','eyes','silent','quake','submerged'].includes(effect)&&scene!=='black'&&!scene.startsWith('room'),moving:walking,fast:walking&&fast,chasing:false,inside:false,modal:!walking,holding:false},dt);
 }
 return Object.freeze({open,introduce,start,reset,update,get active(){return phase!=='idle'},get phase(){return phase},get scene(){return scene},get effect(){return effect},get step(){return current?.type||''},get count(){return progress.count},get unlocked(){return progress.unlocked}});
}
