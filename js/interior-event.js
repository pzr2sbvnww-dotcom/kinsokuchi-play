import {spawnTrio,advanceTrio,createTrioDraw} from './tatami-hunt.js';
import {createPatrol,planPath,pathLength,followPath,BOARD_APPROACH} from './interior-patrol.js';
import {groundX,CHASE,chaseSpeed,STAIRS_1,STAIRS_2,ARCHIVE_ITEMS,INSPECT_POINTS,BEDROOM_CUPBOARD,UPSTAIRS_CLOSET,CLOSET_WANDERER} from './interior-layout.js?v=20261217-yard13';
import {moveInterior,chaseTarget,clearContact} from './interior-collision.js?v=20261217-yard13';
// Farmhouse story and pursuit controller. Scene geometry stays independent.
import {INTERIOR_LINES} from './interior-dialogue.js';
import {DIARIES,WALLET} from './archive-data.js';
import {createDiaryReader} from './diary-reader.js';
import {createHidingView,PEEK_START,PEEK_END,HIDE_EXIT,PEEK_TURN_START} from './hiding-view.js?v=20261217-hide3';
import {EXIT_SECONDS,BOARD_PULL_START,BOARD_PULL_END,BOARD_KNOCKS,boardGap,exitLook} from './interior-timing.js?v=20261217-yard13';
export const dependencies=['renderer','dialogue','farmhouse-interior','story','dom','player-state','audio-system','wanderer'];
export function init(ctx){
 let pack,drawPack,retryPose;
 function releaseTrio(){
  phase='return-downstairs';clock=0;retryPose=rememberPose();pack=spawnTrio();clearAction();
  audio?.ksMetal?.();hint('背後で畳を引っかく音がする。階段へ逃げろ！');
 }
 let phase='idle',index=0,floor=1,clock=0,enemy={x:0,z:0},seen=false,escapeHintRemaining=0;
 const ESCAPE_HINT_SECONDS=3;
 const AUTO_HINT_PHASES=new Set(['hidden-upstairs','hidden-bedroom','practice-hide','practice-closet','escape','exit-hold','complete']);
 let lastHintPhase='',lastHintText='';
 const inspected=new Set();
 let music=0,stepAt=0;
 const audio=ctx['audio-system'],W=ctx.wanderer;
 function beginEncounter(){phase='encounter';clock=0;enemy={x:0,z:-.65};W.ex=enemy.x;W.ez=enemy.z;W.mode=1;W.phase=0;ctx.story.setDialogueLock(true);musicLevel(0);clearAction();hint('');P.yaw=Math.atan2(enemy.x-P.px,enemy.z-P.pz);P.pitch=0;P.lamp=true;const lamp=ctx.dom?.$('lamp');if(lamp)lamp.style.opacity='1';ctx.dialogue.show('いた。',{name:'徘徊者',onAdvance:()=>{if(phase!=='encounter')return;ctx.dialogue.clear();phase='first-floor-chase';clock=0;W.mode=2;ctx.story.setDialogueLock(false);musicLevel(.8);hint('寝室の押入れへ逃げろ！')}})}
 function musicLevel(v){music=v;audio?.ksInteriorMusic?.(v)}
 let archivePage=0,archiveItems=new Set();
 let exitPose=null,exitPointer=null,exitStartYaw=0,exitStartPitch=0,exitStartX=0,exitStartZ=0,exitEnemySpeed=0,exitTurnScale=1;
 let held=false,unheld=0,damage=0,impact=0,patrol=null,exitPath=[],boardPath=[],alertPath=[],alertTime=0,alertReplan=0,sightingTime=0,heading={x:0,z:-1};
 let closetOpen=false,returnPose=null,peeking=false,hidePose=null;
 const objects=[
 ['clock',...INSPECT_POINTS.clock,'時計','（時計だ。針は止まっている。）'],
 ['dishes',...INSPECT_POINTS.dishes,'食器棚','（食器が並べられている。食料は見当たらない。）'],
 ['tap',...INSPECT_POINTS.tap,'蛇口','（蛇口がある。捻っても水は出ない。）'],
 ['storage',...INSPECT_POINTS.storage,'生活用品','（古びた生活用品が置かれている。）']
 ];
 const P=ctx['player-state'],G=ctx['farmhouse-interior'];
 const action=document.createElement('button');action.id='houseAction';action.type='button';
 Object.assign(action.style,{position:'fixed',right:'17px',bottom:'160px',zIndex:'35',display:'none',padding:'13px 18px',borderRadius:'9px',background:'#27231f',color:'#fff',border:'1px solid #b7a18b',fontSize:'15px',touchAction:'none',userSelect:'none'});
 document.body.appendChild(action);
 const note=document.createElement('div');note.id='houseHint';
 Object.assign(note.style,{position:'fixed',top:'20%',left:'12%',width:'76%',zIndex:'34',textAlign:'center',color:'#f0e7da',textShadow:'0 2px 5px #000',fontSize:'17px',pointerEvents:'none'});
 document.body.appendChild(note);
 const view=createHidingView(),{crack,eye}=view;
 function hideView(open){peeking=open;view.showCloset(open)}
 function clearHide(){peeking=false;view.hideCloset();hidePose=null}
 function closetCamera(){Object.assign(P,{px:UPSTAIRS_CLOSET.cameraX,pz:UPSTAIRS_CLOSET.cameraZ,yaw:Math.PI,pitch:0})}
 function rememberPose(){return {px:P.px,pz:P.pz,yaw:P.yaw,pitch:P.pitch}}
 function knock(power,wood=false){impact=Math.max(impact,power);try{const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return;const ac=knock.ac||(knock.ac=new AC());ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(105,ac.currentTime);o.frequency.exponentialRampToValueAtTime(36,ac.currentTime+.16);g.gain.setValueAtTime(.45*power,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.23);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.24);
 if(wood){const now=ac.currentTime,src=ac.createBufferSource(),b=ac.createBuffer(1,Math.round(ac.sampleRate*.12),ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*.023));src.buffer=b;const f=ac.createBiquadFilter(),ng=ac.createGain();f.type='bandpass';f.frequency.value=680;f.Q.value=.85;ng.gain.value=.29*power;src.connect(f);f.connect(ng);ng.connect(ac.destination);src.start(now);const r=ac.createOscillator(),rg=ac.createGain();r.type='triangle';r.frequency.setValueAtTime(235,now);r.frequency.exponentialRampToValueAtTime(118,now+.08);rg.gain.setValueAtTime(.12*power,now);rg.gain.exponentialRampToValueAtTime(.001,now+.14);r.connect(rg);rg.connect(ac.destination);r.start(now);r.stop(now+.15)}
 }catch{}}
 function clearBoard(){view.hideBedroom();document.body.classList?.toggle('interior-exit-hold',false);exitPointer=null;held=false;action.onpointerdown=null;action.onpointerup=null;action.onpointercancel=null;action.onlostpointercapture=null}
 function holdBoard(){setAction('板戸を押さえる（長押し）',()=>{});action.onpointerdown=e=>{held=true;action.setPointerCapture?.(e.pointerId)};action.onpointerup=action.onpointercancel=action.onlostpointercapture=()=>{held=false}}
 const archiveMenu=document.createElement('div');archiveMenu.id='archiveChoiceMenu';Object.assign(archiveMenu.style,{position:'fixed',inset:'0',zIndex:'65',display:'none',alignItems:'center',justifyContent:'center',background:'rgba(0,0,0,.84)',padding:'22px',boxSizing:'border-box'});const archivePanel=document.createElement('div');Object.assign(archivePanel.style,{width:'min(440px,100%)',maxHeight:'85vh',overflowY:'auto',padding:'22px',background:'#151310',border:'1px solid #76695a',color:'#eee3d4',boxSizing:'border-box'});archiveMenu.appendChild(archivePanel);document.body.appendChild(archiveMenu);
 function closeArchiveMenu(){archiveMenu.style.display='none'}
 function showArchiveMenu(){if(phase!=='explore'||floor!==2)return;phase='archive-choice';ctx.story.setDialogueLock(true);clearAction();archivePanel.replaceChildren();const heading=document.createElement('h2');heading.textContent='残された記録';heading.style.margin='0 0 8px';archivePanel.appendChild(heading);const count=document.createElement('p');count.textContent='確認済み '+archiveItems.size+' / 5';count.style.color='#bcb0a0';archivePanel.appendChild(count);for(let i=0;i<5;i++){const b=document.createElement('button');b.type='button';b.textContent=(i===4?'財布':DIARIES[i][0]+'の日記')+(archiveItems.has(i)?'　✓':'');b.disabled=archiveItems.has(i);Object.assign(b.style,{display:'block',width:'100%',padding:'14px 12px',margin:'8px 0',textAlign:'left',background:'#29241e',color:'#eee3d4',border:'1px solid #675c50',opacity:b.disabled?'.45':'1',fontSize:'16px'});b.onclick=()=>{closeArchiveMenu();readArchive(i)};archivePanel.appendChild(b)}const back=document.createElement('button');back.textContent='探索に戻る';Object.assign(back.style,{width:'100%',padding:'12px',marginTop:'10px',background:'#151310',color:'#eee3d4',border:'1px solid #76695a'});back.onclick=()=>{closeArchiveMenu();phase='explore';ctx.story.setDialogueLock(false)};archivePanel.appendChild(back);archiveMenu.style.display='flex'}
 const diaryReader=createDiaryReader();
 const dist=(x,z)=>Math.hypot(P.px-x,P.pz-z);
 function say(s){ctx.dialogue.show(s,{autoSeconds:3})}
 function hint(s,seconds=AUTO_HINT_PHASES.has(phase)?3:0){
  // Repeated frame updates of the same cue don't restart its three seconds.
  if(s&&seconds>0&&phase===lastHintPhase&&s===lastHintText)return;
  lastHintPhase=phase;lastHintText=s;note.textContent=s;escapeHintRemaining=s?seconds:0;note.style.zIndex=seconds>0&&phase==='complete'?'41':'34';
 }
 function setAction(label,fn){action.textContent=label;action.style.display='block';action.onclick=fn}
 function clearAction(){action.style.display='none';action.onclick=null}
 function next(){if(phase!=='talk')return;
  if(index>=INTERIOR_LINES.length){ctx.dialogue.clear();phase='explore';ctx.story.setDialogueLock(false);hint('宗明は家を出ていった。家の中を調べてみよう。');return}
  const [name,text]=INTERIOR_LINES[index++];ctx.dialogue.show(text,{name,onAdvance:next});
 }
 function enter(){closeArchiveMenu();exitPose=null;clearBoard();damage=0;clearHide();music=0;audio?.ksInteriorMusic?.(null);diaryReader.close();inspected.clear();archiveItems.clear();archivePage=0;closetOpen=false;returnPose=null;phase='talk';floor=1;clock=0;index=0;seen=false;clearAction();hint('');next()}
 function trackEnemy(next){const dx=next.x-enemy.x,dz=next.z-enemy.z;if(Math.hypot(dx,dz)>1e-6)heading={x:dx,z:dz};enemy=next}
 function reset({keepEscapeHint=false,preserveDialogue=false}={}){closeArchiveMenu();exitPose=null;clearBoard();damage=0;clearHide();music=0;audio?.ksInteriorMusic?.(null);diaryReader.close();inspected.clear();archiveItems.clear();archivePage=0;closetOpen=false;returnPose=null;ctx.story.setDialogueLock(false);phase='idle';floor=1;clock=0;patrol=null;exitPath=[];boardPath=[];alertPath=[];alertTime=0;alertReplan=0;sightingTime=0;heading={x:0,z:-1};clearAction();if(!keepEscapeHint||escapeHintRemaining<=0)hint('');if(!preserveDialogue)ctx.dialogue.clear()}
 function teleport(up){floor=up?2:1;P.px=up?STAIRS_2.x:STAIRS_1.x;P.pz=up?STAIRS_2.z:STAIRS_1.z;P.yaw=up?Math.PI*.5:Math.PI;P.pitch=0;clearAction()}
 function beginIntrusion(){phase='intrusion';clock=0;stepAt=2;musicLevel(0);audio?.ksMetal?.();hint('……玄関が開く音がした。');ctx.dialogue.show('……？',{name:'主人公',autoSeconds:2})}
 function readArchive(i){phase='archive-read';clearAction();ctx.story.setDialogueLock(true);archivePage=0;function finish(){archiveItems.add(i);ctx.dialogue.clear();const reflections=['あの男も同じことを言っていた…もしかして。','農道の先に、元の世界が見えた……？','電波が繋がる場所……。ここなら、もしかしたら。','……ここに留まっても、助からない。'];if(i<4){const reflect=()=>ctx.dialogue.show(reflections[i],{name:'主人公',onAdvance:resume});if(i===0)ctx.dialogue.show('寂しい…。',{name:'主人公',onAdvance:reflect});else reflect();return}resume();function resume(){ctx.dialogue.clear();ctx.story.setDialogueLock(false);phase='explore';if(archiveItems.size===5)beginIntrusion();else showArchiveMenu()}}if(i!==4){ctx.dialogue.clear();diaryReader.open(i,DIARIES[i][0]+'の日記',DIARIES[i][1],finish);return}const pages=WALLET;function advance(){if(archivePage===pages.length){finish();return}const [name,t]=pages[archivePage++];ctx.dialogue.show(t,{name,onAdvance:advance})}advance()}
 const archivePositions=ARCHIVE_ITEMS.map(p=>[p.x,p.standZ]);
 function hiding2(){ctx.dialogue.clear();phase='hidden-upstairs';clock=0;hidePose=rememberPose();closetCamera();ctx.story.setDialogueLock(true);hideView(false);clearAction();hint('（クローゼットに身を隠した。）')}
 function hiding1(){ctx.dialogue.clear();phase='hidden-bedroom';clock=0;patrol=null;boardPath=planPath(enemy,BOARD_APPROACH);held=false;unheld=0;damage=0;impact=0;hidePose={px:P.px,pz:P.pz,yaw:P.yaw,pitch:P.pitch};Object.assign(P,{px:BEDROOM_CUPBOARD.cameraX,pz:BEDROOM_CUPBOARD.cameraZ,yaw:Math.PI,pitch:0});ctx.story.setDialogueLock(true);view.showBedroom();crack.style.opacity='0';eye.style.opacity='0';clearAction();holdBoard();hint('板戸を押さえろ！');}
 function inspect(text,done=()=>{}){phase='inspect';clearAction();ctx.story.setDialogueLock(true);ctx.dialogue.show(text,{onAdvance:()=>{phase='explore';ctx.story.setDialogueLock(false);done()}})}
 function openCloset(){inspect('（板戸がある。開けられそうだ。）',()=>{closetOpen=true;inspect('（押入れだ。中には何も入っていない。）',()=>inspect('（人ひとりが隠れられるほどの広さがある。）'))})}
 function practiceHide(){returnPose=rememberPose();phase='practice-hide';Object.assign(P,{px:BEDROOM_CUPBOARD.cameraX,pz:BEDROOM_CUPBOARD.cameraZ,yaw:Math.PI,pitch:0});ctx.story.setDialogueLock(true);view.showBedroom();crack.style.opacity='0';eye.style.opacity='0';clearAction();hint('（押入れの中に身を隠した。）')}
 function practiceCloset(){returnPose=rememberPose();phase='practice-closet';closetCamera();ctx.story.setDialogueLock(true);hideView(false);clearAction();hint('（クローゼットの中に身を隠した。）')}
 function leavePractice(){Object.assign(P,returnPose);returnPose=null;clearHide();clearBoard();phase='explore';closetOpen=false;ctx.story.setDialogueLock(false);clearAction();hint('')}
 function update(dt){
  if(escapeHintRemaining>0){escapeHintRemaining-=dt;if(escapeHintRemaining<=1e-8){escapeHintRemaining=0;note.textContent='';note.style.zIndex='34'}}
  diaryReader.update(dt);
  if(phase==='idle'||phase==='talk'||phase==='inspect'||phase==='archive-read'||phase==='archive-choice'){clearAction();return}
  clock+=dt;
  if(phase==='intrusion'||phase==='upstairs-hide'){musicLevel(Math.min(.8,music+dt*.045));if(clock>=stepAt){audio?.ksPlay?.(7);stepAt=clock+.75}}else if(phase==='hidden-upstairs'){musicLevel(Math.max(.035,music-dt*.9))}else if(phase==='caught'||phase==='complete'){musicLevel(0)}else if(phase==='first-floor-chase'){musicLevel(Math.min(.8,music+dt*.6))}else if(phase==='hidden-bedroom'){musicLevel(Math.min(.72,music+dt*.35))}else if(phase==='escape'){musicLevel(alertTime>0?Math.min(.8,music+dt*1.2):Math.max(0,music-dt*.6))}
  if(phase==='practice-hide'||phase==='practice-closet'){setAction('外に出る',leavePractice);return}
  if(phase==='explore'){if(floor===1&&dist(groundX(BEDROOM_CUPBOARD.x),BEDROOM_CUPBOARD.standZ)<1.5){setAction(closetOpen?'中に入る':'板戸を調べる',closetOpen?practiceHide:openCloset)}else if(floor===1&&dist(STAIRS_1.x,STAIRS_1.z)<1.5)setAction('2階へ上る',()=>{teleport(true);hint('2階は宗明の調査部屋になっている。')});else if(floor===2){const nearArchive=archivePositions.some(p=>dist(p[0],p[1])<2.1);if(nearArchive&&archiveItems.size<5)setAction('残された記録を調べる',showArchiveMenu);else if(dist(UPSTAIRS_CLOSET.x,UPSTAIRS_CLOSET.standZ)<2.0)setAction('クローゼットに入る',practiceCloset);else if(dist(STAIRS_2.x,STAIRS_2.z)<1.65)setAction('1階へ下りる',()=>teleport(false));else clearAction()}else if(floor===1){const item=objects.find(o=>!inspected.has(o[0])&&dist(o[1],o[2])<1.35);if(item)setAction(item[3]+'を調べる',()=>{inspected.add(item[0]);inspect(item[4])});else clearAction()}else clearAction()}
  if(phase==='intrusion'){clearAction();if(clock>=2&&clock-dt<2)ctx.dialogue.show('おーい……',{name:'？？？',autoSeconds:3});if(clock>=5&&clock-dt<5)ctx.dialogue.show('誰か……いないのか……',{name:'？？？',autoSeconds:3});if(clock>=8&&clock-dt<8)ctx.dialogue.show('……っ！？',{name:'主人公',autoSeconds:2});if(clock>=10&&clock-dt<10)ctx.dialogue.show('またあいつか……！？',{name:'主人公',autoSeconds:3});if(clock>=13&&clock-dt<13){hint('階段を上る足音がする。');ctx.dialogue.show('……寂しいよ……。',{name:'？？？',autoSeconds:3})}if(clock>=16&&!ctx.dialogue.pending){phase='upstairs-hide';clock=0;stepAt=0;ctx.dialogue.show('……どこかに隠れないと……！',{name:'主人公',autoSeconds:3});hint('徘徊者が来る前に身を隠せ')}}
  if(phase==='upstairs-hide'){
   if(floor===2&&dist(UPSTAIRS_CLOSET.x,UPSTAIRS_CLOSET.standZ)<2.0)setAction('クローゼットに隠れる',hiding2);else clearAction();
   if(clock>19){capture('upstairs');return}
  }
  if(phase==='hidden-upstairs'){
   closetCamera();
   if(clock<PEEK_START){clearAction();if(clock-dt<1&&clock>=1)audio?.ksPlay?.(7)}
   else if(clock<PEEK_END){setAction(peeking?'覗くのをやめる':'覗く',()=>hideView(!peeking));if(clock-dt<PEEK_START)hint('（足音が止まった。）');if(clock-dt<5&&clock>=5)ctx.dialogue.show('会いたい……。',{name:'徘徊者',autoSeconds:3});if(clock-dt<8&&clock>=8)ctx.dialogue.show('寂しいよ……。',{name:'徘徊者',autoSeconds:3})}
   else if(clock<HIDE_EXIT){clearAction();if(clock-dt<PEEK_END){hideView(false);ctx.dialogue.show('……まずい。',{name:'主人公',autoSeconds:3});hint('（徘徊者が動き始めた。）')}if(clock-dt<PEEK_END+2&&clock>=PEEK_END+2)audio?.ksPlay?.(7)}
   else {hint('（足音が階段を下りていった。）');setAction('外に出る',()=>{Object.assign(P,hidePose);clearHide();ctx.story.setDialogueLock(false);
    // Stumble out of the cupboard facing the scraping sound, clear of the spawn.
    Object.assign(P,{px:22.9,pz:4.25,yaw:.12,pitch:-.16});releaseTrio()})}
  }
  if(phase==='return-downstairs'){
   if(pack){
    musicLevel(.62);
    if(advanceTrio(pack,P,dt)){capture('tatami');return}
   }
   if(dist(STAIRS_2.x,STAIRS_2.z)<1.65)setAction('1階へ下りる',()=>{pack=null;musicLevel(0);teleport(false);phase='approach-corridor';clock=0;hint('')});else clearAction()}
  if(phase==='approach-corridor'){clearAction();if(Math.abs(P.px)<groundX(.9))beginEncounter()}
  if(phase==='encounter'){clearAction();P.yaw=Math.atan2(enemy.x-P.px,enemy.z-P.pz);P.pitch=0;return}
  if(phase==='first-floor-chase'){
   const t=chaseTarget(enemy.x,enemy.z,P.px,P.pz),dx=t.x-enemy.x,dz=t.z-enemy.z,d=Math.hypot(dx,dz),speed=chaseSpeed(clock),v=Math.min(d,speed*dt);
   if(d>.001){trackEnemy(moveInterior(enemy.x,enemy.z,dx/d*v,dz/d*v));W.ex=enemy.x;W.ez=enemy.z;W.phase+=speed*3.1*dt}
   if(dist(enemy.x,enemy.z)<CHASE.captureRadius&&clearContact(enemy.x,enemy.z,P.px,P.pz)){capture('corridor');return}
   if(dist(groundX(BEDROOM_CUPBOARD.x),BEDROOM_CUPBOARD.standZ)<CHASE.hideRadius)setAction('寝室の押入れに隠れる',hiding1);else clearAction();
   // No arbitrary 19-second loss: capture is based on physical contact only.
  }
  if(phase==='hidden-bedroom'){
   const crossed=t=>clock>=t&&clock-dt<t;
   if(clock<BOARD_PULL_END&&boardPath.length){const r=followPath(enemy,boardPath,dt*1.5);trackEnemy(r.pos);}
   if(clock<8){if(clock>=3&&clock<7.3)hint('（足音が近づいてくる。）');for(const t of [2,4,6])if(crossed(t))audio?.ksPlay?.(7)}
   if(clock>=BOARD_PULL_START&&clock<BOARD_PULL_END){unheld=held?0:unheld+dt;if(unheld>.85){capture('corridor');return}}
   impact=Math.max(0,impact-dt*3.5);
   for(const [t,power] of BOARD_KNOCKS)if(crossed(t)){damage=Math.min(1,damage+power*.10);knock(power,true);crack.style.opacity=String(damage);}
   if(clock>=7.3&&clock<8){hint('（板戸が叩かれている……！）');view.moveBoard(0,Math.sin(clock*93)*impact*6)}
   if(clock>=10.3&&clock<13.3)hint('板戸が横に引かれている……！');
   if(clock>=BOARD_PULL_START&&clock<BOARD_PULL_END){const gap=boardGap(clock,held,unheld);view.moveBoard(gap,Math.sin(clock*93)*impact*6);const aspect=Math.max(.42,Math.min(2.1,(globalThis.innerWidth||280)/(globalThis.innerHeight||500)));const port=Math.max(.065,Math.min(.24,(gap+4)/200));W.ex=P.px+Math.min(.85,(1-2*port)*.82*aspect/1.28);W.ez=P.pz-.82;W.mode=1;W.phase+=dt*2;}
   if(crossed(21)){hint('（……閉まった。もう行ったのか？）');impact=0}
   if(crossed(26)){hint('');ctx.dialogue.show('……そこにいるんだろ。',{name:'徘徊者',autoSeconds:3});}
   if(clock>=BOARD_PULL_END){if(!patrol)patrol=createPatrol(enemy);const r=patrol.step(dt*1.2);trackEnemy(r.pos);W.ex=enemy.x;W.ez=enemy.z;W.mode=0;W.phase+=r.moved*5;view.moveBoard(0);eye.style.opacity='0';hint('（足音が遠ざかっていく。）');if(crossed(31))audio?.ksPlay?.(7);if(clock>=34){view.moveBoard(0);if(held){action.textContent='板戸から手を離す';return}clearBoard();view.showBedroom();setAction('押入れから出る',()=>{Object.assign(P,hidePose);clearHide();clearBoard();ctx.story.setDialogueLock(false);phase='escape';clock=0;stepAt=0;alertTime=0;alertPath=[];alertReplan=0;sightingTime=0;exitPose={px:P.px,pz:P.pz,yaw:P.yaw,pitch:P.pitch};clearAction();hint('見つからないよう玄関へ。')})}}
  }
  if(phase==='escape'){
   // A lit flashlight gives away the player only when the enemy has a clear view.
   const d=dist(enemy.x,enemy.z),facing=((enemy.x-P.px)*Math.sin(P.yaw)+(enemy.z-P.pz)*Math.cos(P.yaw))/Math.max(.001,d);
   const visibleLight=!!P.lamp&&d<9&&facing>.70&&clearContact(enemy.x,enemy.z,P.px,P.pz);
   // A short recognition beat lets the player actually see his back in the
   // beam before he notices the light and turns to charge.
   sightingTime=visibleLight?sightingTime+dt:0;
   const spotted=visibleLight&&(alertTime>0||sightingTime>=.45);
   if(spotted){
    if(alertTime<=0){alertReplan=0;patrol=null;hint('気づかれた！玄関へ！');}
    alertTime=3;
   }else alertTime=Math.max(0,alertTime-dt);
   let moved=0;
   if(alertTime>0){
    // Follow the last visible position if the light goes out or a wall intervenes.
    // Delay re-planning so a phone does not run the collision search every frame.
    alertReplan-=dt;
    if(spotted&&(alertReplan<=0||!alertPath.length)){alertPath=planPath(enemy,{x:P.px,z:P.pz});alertReplan=.18;}
    const r=followPath(enemy,alertPath,dt*2.35);trackEnemy(r.pos);moved=r.moved;
   }else{if(!patrol){patrol=createPatrol(enemy);alertPath=[];hint('見つからないよう玄関へ。');}const r=patrol.step(dt*1.05);trackEnemy(r.pos);moved=r.moved;}
   W.ex=enemy.x;W.ez=enemy.z;W.mode=alertTime>0?2:0;W.phase+=moved*(alertTime>0?8:5);if(clock>=stepAt){audio?.ksPlay?.(7);stepAt=clock+(alertTime>0?.38:.85)}
   if(dist(enemy.x,enemy.z)<1.0&&clearContact(enemy.x,enemy.z,P.px,P.pz)){failExit();return}
   if(dist(0,-.8)<1.35){setAction('玄関を開ける（長押し）',()=>{});action.onpointerdown=beginExit}else {clearAction();action.onpointerdown=null}
  }
  if(phase==='exit-hold'){
   musicLevel(Math.min(1,music+dt*2));
   const approach=Math.min(1,clock/.18);P.px=exitStartX*(1-approach);P.pz=exitStartZ+(-.76-exitStartZ)*approach;
   const r=followPath(enemy,exitPath,exitEnemySpeed*dt);trackEnemy(r.pos);
   // Door hand-contact, then a smooth turn over the shoulder to track the approaching figure.
   P.yaw=exitLook(clock*exitTurnScale,exitStartYaw,Math.atan2(enemy.x-P.px,enemy.z-P.pz));P.pitch=exitStartPitch*(1-Math.min(1,clock/.8));
   action.textContent='玄関を開けている… '+Math.max(1,Math.ceil(EXIT_SECONDS-clock))+'秒';
   W.ex=enemy.x;W.ez=enemy.z;W.mode=2;W.phase+=r.moved*5;
   if(clock>=stepAt){audio?.ksPlay?.(7);stepAt=clock+.25}
   // The door gives way as soon as the pursuer can reach the player. It must
   // never keep a running pursuer frozen just behind the player until the timer expires.
   const contact=dist(enemy.x,enemy.z)<=1.05&&clearContact(enemy.x,enemy.z,P.px,P.pz);
   if(contact||clock>=EXIT_SECONDS-1e-8){W.mode=1;phase='complete';clearBoard();clearAction();musicLevel(0);ctx.story.setDialogueLock(false);hint('古民家から脱出した。',ESCAPE_HINT_SECONDS)}
   return;
  }
 }
 // Reuse the exact road capture effect (face, hands, audio and blackout).
 // Keep local checkpoints so a failed interior event does not send the player back to the road.
 function capture(where){
   if(phase==='caught'||phase==='exit-caught')return;
   clearBoard();clearHide();clearAction();ctx.dialogue.clear();musicLevel(0);ctx.story.setDialogueLock(true);hint('');
   const capturedPhase=where==='exit'?'exit-caught':'caught';phase=capturedPhase;clock=0;
   W.beginCapture(()=>{
    if(phase!==capturedPhase)return;
    clock=0;stepAt=0;ctx.story.setDialogueLock(false);
    if(where==='exit'&&exitPose){Object.assign(P,exitPose);patrol=createPatrol({x:0,z:5.5},1);enemy=patrol.pos;alertTime=0;alertPath=[];alertReplan=0;sightingTime=0;heading={x:0,z:-1};phase='escape';hint('もう一度、玄関へ向かおう。')}
    else if(where==='tatami'){Object.assign(P,retryPose);releaseTrio()}
    else if(where==='upstairs'){teleport(true);phase='upstairs-hide';hint('もう一度、隠れ場所を目指そう。')}
    else {teleport(false);phase='approach-corridor';hint('もう一度、寝室を目指そう。')}
   });
 }
 function failExit(){capture('exit')}
 function beginExit(e){if(phase!=='escape'||dist(0,-.8)>=1.35)return;e.preventDefault?.();exitPointer=e.pointerId;ctx.dialogue.clear();phase='exit-hold';clock=0;stepAt=0;document.body.classList?.toggle('interior-exit-hold',true);
 // The metal noise draws the pursuer into the hallway, behind the player's back.
 exitStartYaw=P.yaw;exitStartPitch=P.pitch;exitStartX=P.px;exitStartZ=P.pz;
 exitPath=planPath(enemy,{x:0,z:.15});const length=pathLength(enemy,exitPath);exitEnemySpeed=Math.max(2.35,length/4.65);exitTurnScale=Math.max(1,1.03/Math.max(.05,(length-.14)/exitEnemySpeed));
 W.ex=enemy.x;W.ez=enemy.z;W.mode=2;W.phase=0;
 ctx.story.setDialogueLock(true);action.setPointerCapture?.(e.pointerId);audio?.ksMetal?.();knock(.9);musicLevel(.8);ctx.dialogue.show('そこにいるのか！？',{name:'徘徊者',autoSeconds:3});hint('');const release=e=>{if(phase==='exit-hold'&&(e?.pointerId===undefined||e.pointerId===exitPointer))failExit()};action.onpointerup=action.onpointercancel=action.onlostpointercapture=release;action.onpointerdown=null}
 function draw(p){G.draw(floor);if(phase==='return-downstairs'&&pack){drawPack??=createTrioDraw(ctx.renderer);drawPack(pack)}if(phase==='talk')G.drawPriest(p);if(phase==='hidden-upstairs'&&peeking){if(clock>=PEEK_TURN_START&&clock<PEEK_END){W.ex=CLOSET_WANDERER.x;W.ez=CLOSET_WANDERER.z;W.mode=1;W.phase=0;W.drawEnemy(false,'closet')}else if(!W.drawVisitor?.({x:CLOSET_WANDERER.x,z:CLOSET_WANDERER.z,heading:Math.PI,pace:0,gait:0},P,1.65))G.drawRear(p);}if(phase==='hidden-bedroom'&&clock>=BOARD_PULL_START&&clock<BOARD_PULL_END)W.drawEnemy(true);if(phase==='encounter')W.drawEnemy(false,'encounter');else if(phase==='first-floor-chase'||phase==='escape'||phase==='exit-hold'||phase==='complete')W.drawEnemy(false,'normal',heading)}
 function testStart(id){reset();Object.assign(P,{px:0,pz:0,yaw:0,pitch:0});if(id==='crawlers'){floor=2;Object.assign(P,{px:22.9,pz:4.25,yaw:.12,pitch:-.16,lamp:true});releaseTrio();return}if(id==='talk'){enter();ctx.story.setDialogueLock(true);return}phase='explore';if(id==='explore')return;if(id==='living'){Object.assign(P,{px:groundX(-1.75),pz:4.42,yaw:-Math.PI/2,pitch:-.12});return}if(id==='kitchen'){Object.assign(P,{px:groundX(1.75),pz:4.42,yaw:Math.PI/2,pitch:-.08});return}if(id==='stairs'||id==='archivewall'){teleport(true);if(id==='stairs')Object.assign(P,{px:STAIRS_2.x,pz:STAIRS_2.z,yaw:-Math.PI/2,pitch:-.62});else Object.assign(P,{px:20.09,pz:3.8,yaw:Math.PI,pitch:-.18});return}if(id==='archive'||id==='intrusion'||id==='peek'){teleport(true);if(id==='archive')return;for(let i=0;i<5;i++)archiveItems.add(i);if(id==='intrusion'){beginIntrusion();return}Object.assign(P,{px:UPSTAIRS_CLOSET.x,pz:UPSTAIRS_CLOSET.standZ});hiding2();return}Object.assign(P,{px:groundX(BEDROOM_CUPBOARD.x),pz:BEDROOM_CUPBOARD.standZ,yaw:Math.PI});if(id==='bedroom'){enemy={...BOARD_APPROACH};hiding1();return}if(id==='chase'){Object.assign(P,{px:0,pz:7.35,yaw:Math.PI,pitch:0});beginEncounter();return}if(id==='patrol'){
 Object.assign(P,{px:0,pz:8.5,yaw:Math.PI,pitch:0,lamp:false});const lamp=ctx.dom?.$('lamp');if(lamp)lamp.style.opacity='.5';
 phase='escape';patrol=createPatrol({x:0,z:5.9},1);enemy=patrol.pos;W.ex=enemy.x;W.ez=enemy.z;W.mode=0;W.phase=0;exitPose={px:P.px,pz:P.pz,yaw:P.yaw,pitch:P.pitch};hint('見つからないよう玄関へ。');return;
 }if(id==='exit'||id==='exitdoor'){if(id==='exitdoor')Object.assign(P,{px:0,pz:-.76,yaw:Math.PI,pitch:0});phase='escape';patrol=createPatrol({x:0,z:5.5},1);enemy=patrol.pos;W.mode=0;W.phase=0;W.ex=enemy.x;W.ez=enemy.z;exitPose={px:P.px,pz:P.pz,yaw:P.yaw,pitch:P.pitch};hint('見つからないよう玄関へ。');return}throw Error('Unknown test checkpoint: '+id)}
 return Object.freeze({enter,reset,update,draw,testStart,get active(){return phase!=='idle'},get phase(){return phase},get floor(){return floor},entry:G.entry});
}
