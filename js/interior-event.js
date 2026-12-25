import {createDoors,nearDoor,stepDoors} from './fusuma.js?v=20261225-v11';
import {createHidingView} from './hiding-view.js';
import {spawnTrio,advanceTrio,createTrioDraw} from './tatami-hunt.js?v=20261225-v11';
import {STAIRS_1,STAIRS_2,ARCHIVE_ITEMS,INSPECT_POINTS,UPSTAIRS_CLOSET,CLOSETS,EXIT} from './interior-layout.js?v=20261225-v11';
import {clearContact,moveInterior} from './interior-collision.js?v=20261225-v11';
import {EXIT_SECONDS,exitLook} from './interior-timing.js';
import {DIARIES,WALLET} from './archive-data.js';
import {createDiaryReader} from './diary-reader.js';
export const dependencies=['renderer','dialogue','farmhouse-interior','story','player-state','audio-system'];
export function init(ctx){
 const audio=ctx['audio-system'],inspected=new Set();
 let phase='idle',floor=1,clock=0,escapeHintRemaining=0,lastHintPhase='',lastHintText='';
 let doors=createDoors(),hidden,view,grace=0;
 let pack,drawPack,hasMap=false,exitPointer=null,exitYaw=0;
 let archivePage=0,archiveItems=new Set();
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
 const archiveMenu=document.createElement('div');archiveMenu.id='archiveChoiceMenu';Object.assign(archiveMenu.style,{position:'fixed',inset:'0',zIndex:'65',display:'none',alignItems:'center',justifyContent:'center',background:'rgba(0,0,0,.84)',padding:'22px',boxSizing:'border-box'});const archivePanel=document.createElement('div');Object.assign(archivePanel.style,{width:'min(440px,100%)',maxHeight:'85vh',overflowY:'auto',padding:'22px',background:'#151310',border:'1px solid #76695a',color:'#eee3d4',boxSizing:'border-box'});archiveMenu.appendChild(archivePanel);document.body.appendChild(archiveMenu);
 function closeArchiveMenu(){archiveMenu.style.display='none'}
 function showArchiveMenu(){if(phase!=='explore'||floor!==2)return;phase='archive-choice';ctx.story.setDialogueLock(true);clearAction();archivePanel.replaceChildren();const heading=document.createElement('h2');heading.textContent='残された記録';heading.style.margin='0 0 8px';archivePanel.appendChild(heading);const count=document.createElement('p');count.textContent='確認済み '+archiveItems.size+' / 5';count.style.color='#bcb0a0';archivePanel.appendChild(count);for(let i=0;i<5;i++){const b=document.createElement('button');b.type='button';b.textContent=(i===4?'財布':DIARIES[i][0]+'の日記')+(archiveItems.has(i)?'　✓':'');b.disabled=archiveItems.has(i);Object.assign(b.style,{display:'block',width:'100%',padding:'14px 12px',margin:'8px 0',textAlign:'left',background:'#29241e',color:'#eee3d4',border:'1px solid #675c50',opacity:b.disabled?'.45':'1',fontSize:'16px'});b.onclick=()=>{closeArchiveMenu();readArchive(i)};archivePanel.appendChild(b)}const back=document.createElement('button');back.textContent='探索に戻る';Object.assign(back.style,{width:'100%',padding:'12px',marginTop:'10px',background:'#151310',color:'#eee3d4',border:'1px solid #76695a'});back.onclick=()=>{closeArchiveMenu();phase='explore';ctx.story.setDialogueLock(false)};archivePanel.appendChild(back);archiveMenu.style.display='flex'}
 const diaryReader=createDiaryReader();
 const dist=(x,z)=>Math.hypot(P.px-x,P.pz-z);
 
 function hint(s,seconds=0){
  // Repeated frame updates of the same cue don't restart its three seconds.
  if(s&&seconds>0&&phase===lastHintPhase&&s===lastHintText)return;
  lastHintPhase=phase;lastHintText=s;note.textContent=s;escapeHintRemaining=s?seconds:0;note.style.zIndex=seconds>0&&phase==='complete'?'41':'34';
 }
 function setAction(label,fn){action.textContent=label;action.style.display='block';action.onclick=fn}
 function clearAction(){action.style.display='none';action.onclick=null}
 function readArchive(i){phase='archive-read';clearAction();ctx.story.setDialogueLock(true);archivePage=0;function finish(){archiveItems.add(i);ctx.dialogue.clear();const reflections=['あの男も同じことを言っていた…もしかして。','農道の先に、元の世界が見えた……？','電波が繋がる場所……。ここなら、もしかしたら。','……ここに留まっても、助からない。'];if(i<4){const reflect=()=>ctx.dialogue.show(reflections[i],{name:'主人公',onAdvance:resume});if(i===0)ctx.dialogue.show('寂しい…。',{name:'主人公',onAdvance:reflect});else reflect();return}resume();function resume(){ctx.dialogue.clear();ctx.story.setDialogueLock(false);phase='explore';if(archiveItems.size===5)findMap();else showArchiveMenu()}}if(i!==4){ctx.dialogue.clear();diaryReader.open(i,DIARIES[i][0]+'の日記',DIARIES[i][1],finish);return}const pages=WALLET;function advance(){if(archivePage===pages.length){finish();return}const [name,t]=pages[archivePage++];ctx.dialogue.show(t,{name,onAdvance:advance})}advance()}
 const archivePositions=ARCHIVE_ITEMS.map(p=>[p.x,p.standZ]);
 function inspect(text,done=()=>{}){phase='inspect';clearAction();ctx.story.setDialogueLock(true);ctx.dialogue.show(text,{onAdvance:()=>{phase='explore';ctx.story.setDialogueLock(false);done()}})}

 function findMap(){
  inspect('（日記の下から、折り畳まれた地図が出てきた。）',()=>{
   hasMap=true;
   inspect('山の向こうに集落がある……。この洞窟を抜ければ行けそうだ。',()=>{
    audio?.ksMetal?.();hint('（押し入れから音がする。）');
   });
  });
 }
 function clearHold(){
  exitPointer=null;action.onpointerdown=action.onpointerup=action.onpointercancel=action.onlostpointercapture=null;
  document.body.classList?.toggle('interior-exit-hold',false);
 }
 function reset({keepEscapeHint=false,preserveDialogue=false}={}){
  if(hidden)leaveHide();doors=createDoors();grace=0;closeArchiveMenu();clearHold();diaryReader.close();inspected.clear();archiveItems.clear();
  pack=null;hasMap=false;floor=1;clock=archivePage=0;phase='idle';clearAction();
  audio?.ksInteriorMusic?.(null);ctx.story.setDialogueLock(false);
  if(!keepEscapeHint)hint('');if(!preserveDialogue)ctx.dialogue.clear();
 }
 function enter(){reset();phase='explore';place(G.entry.x,G.entry.z)}
 function place(x,z,yaw=0,pitch=0){Object.assign(P,{px:x,pz:z,yaw,pitch});clearAction()}
 function stairs(up){
  floor=up?2:1;
  if(up){place(STAIRS_2.x,STAIRS_2.z);hint('')}
  else{place(STAIRS_1.x,STAIRS_1.z,0);hint('')}
 }
 function chase(level){
  floor=level;clock=grace=0;phase=level===2?'return-downstairs':'escape';pack=spawnTrio(level);
  ctx.story.setDialogueLock(false);ctx.dialogue.clear();audio?.ksMetal?.();audio?.ksInteriorMusic?.(.64);
  if(level===2){
   place(18.45,1.49,-Math.PI/2,-.16);
   hint('階段へ逃げろ！');
  }else{stairs(false);hint('廊下を回って玄関へ！')}
 }
 function caught(){
  clearHold();clearAction();ctx.dialogue.clear();ctx.story.setDialogueLock(true);
  phase='caught';clock=0;
  const nearest=pack.reduce((a,b)=>dist(a.x,a.z)<dist(b.x,b.z)?a:b);
  P.yaw=Math.atan2(nearest.x-P.px,nearest.z-P.pz);P.pitch=-.78;audio?.ksInteriorMusic?.(0);audio?.ksHit?.(4);hint('……足を掴まれた。');
 }
 function beginExit(e){
  if(phase!=='escape'||dist(EXIT.x,EXIT.z)>1.08)return;
  e.preventDefault?.();exitPointer=e.pointerId;phase='exit-hold';clock=0;exitYaw=P.yaw;
  document.body.classList?.toggle('interior-exit-hold',true);ctx.story.setDialogueLock(true);
  action.setPointerCapture?.(e.pointerId);audio?.ksMetal?.();hint('指を離さずに押し続けろ！');
  ctx.dialogue.show('開け……開けよ！',{name:'主人公',autoSeconds:3});
  action.onpointerup=action.onpointercancel=action.onlostpointercapture=ev=>{
   if(phase==='exit-hold'&&exitPointer===ev.pointerId)caught();
  };
 }
 function near(x,z,d){return dist(x,z)<d&&clearContact(P.px,P.pz,x,z,floor,0,doors[floor])}
 function move(dx,dz){return moveInterior(P.px,P.pz,dx,dz,floor,doors[floor])}
 function leaveHide(){
  view.hideCloset();phase=hidden.phase;P.lamp=hidden.lamp;P.yaw=hidden.yaw;P.pitch=hidden.pitch;
  if(pack){grace=1.65;audio?.ksInteriorMusic?.(.64)}
  hidden=null;ctx.story.setDialogueLock(false);clearAction();hint('');
 }
 function hide(){
  hidden={phase,lamp:P.lamp,yaw:P.yaw,pitch:P.pitch};
  phase='hidden';clock=0;ctx.story.setDialogueLock(true);
  P.lamp=false;P.yaw=Math.PI/2;P.pitch=0;
  view??=createHidingView();view.showCloset(false);
  clearHold();setAction('押入れから出る',leaveHide);hint('（息を潜めた。）',2);
  audio?.ksInteriorMusic?.(.05);
 }
 function cupboardAction(){
  const c=CLOSETS.find(c=>c.floor===floor&&Math.abs(P.pz-c.z)<c.width/2+.06&&
    Math.abs(P.px-c.standX)<.83&&clearContact(P.px,P.pz,c.standX,P.pz,floor,0,doors[floor]));
  if(!c)return false;
  if(c===UPSTAIRS_CLOSET){
   if(hasMap&&!pack)setAction('押入れを調べる',()=>chase(2));
   else if(!pack)setAction('押入れを調べる',()=>inspect('（戸が動かない。内側から押さえられているようだ。）'));
   else clearAction();
  }
  else setAction('押入れに隠れる',hide);
  return true;
 }
 function slideAction(){
  const door=nearDoor(doors[floor],P.px,P.pz);
  if(!door)return false;
  if(door.open&&Math.abs(door.horizontal?P.pz-door.z:P.px-door.x)<.29)return false;
  setAction(door.open?'襖を閉める':'襖を開ける',()=>{door.open=!door.open;clearAction()});
  return true;
 }
 function explore(){
  if(cupboardAction())return;
  if(floor===1){
   if(near(STAIRS_1.x,STAIRS_1.z,.98))return setAction('2階へ上る',()=>stairs(true));
   const item=objects.find(o=>!inspected.has(o[0])&&near(o[1],o[2],1.06));
   if(item)return setAction(item[3]+'を調べる',()=>{inspected.add(item[0]);inspect(item[4])});
  }else{
   if(near(STAIRS_2.x,STAIRS_2.z,.96))return setAction('1階へ下りる',()=>stairs(false));
   if(!hasMap&&archivePositions.some(([x,z])=>near(x,z,1.35)))return setAction('残された記録を調べる',showArchiveMenu);
  }
  if(!slideAction())clearAction();
 }
 function update(dt){
  if(escapeHintRemaining>0&&(escapeHintRemaining-=dt)<=1e-8)hint('');
  diaryReader.update(dt);clock+=dt;
  if(phase==='idle')return;
  if(phase==='hidden'){
   // Break pursuit only after remaining concealed long enough to lose the pack.
   if(pack&&clock-dt<3&&clock>=3){pack=spawnTrio(floor);hint('（音が遠ざかった。）',2)}
   return;
  }
  if(pack&&phase!=='caught'){
   const d=nearDoor(doors[floor],P.px,P.pz,1.4);if(d)d.open=true;
  }
  stepDoors(doors[floor],dt,P,pack||[]);
  if(phase==='explore')return explore();
  if(phase==='caught'){
   if(clock>1.7){chase(floor)}
   return;
  }
  if(!pack)return;
  grace=Math.max(0,grace-dt);
  const hit=advanceTrio(pack,P,dt,doors[floor])&&grace===0;
  if(phase==='exit-hold'){
   P.yaw=exitLook(clock,exitYaw,Math.atan2(-1.33-P.px,2-P.pz));P.pitch=-.26;
   if(hit||clock>=EXIT_SECONDS-1e-8){
    pack=null;phase='complete';clearHold();clearAction();audio?.ksInteriorMusic?.(0);
    ctx.dialogue.clear();ctx.story.setDialogueLock(false);hint('古民家から脱出した。',3);
   }
   return;
  }
  if(hit)return caught();
  if(cupboardAction())return;
  if(floor===2&&near(STAIRS_2.x,STAIRS_2.z,1.03))setAction('1階へ下りる',()=>chase(1));
  else if(floor===1&&near(EXIT.x,EXIT.z,1.08)){
   setAction('玄関を開ける（長押し）',()=>{});action.onpointerdown=beginExit;
  }else{clearAction();action.onpointerdown=null}
 }
 function draw(p){
  G.draw(floor,doors[floor]);
  if(pack){drawPack??=createTrioDraw(ctx.renderer);drawPack(pack)}
 }
 function testStart(id){
  enter();
  if(id==='stairs'){stairs(true);P.yaw=Math.PI;P.pitch=-.62;return}
  if(id==='archive'||id==='archivewall'){floor=2;place(19.2,1.26,Math.PI,-.52);return}
  if(id==='guest')place(2.25,7.13,Math.PI,-.34);
  if(id==='living')place(-3.15,2.29,-2.25,-.27);
  if(id==='kitchen')place(-3.19,5.47,-.36,-.15);
  if(id==='toilet')place(1.39,.82,2.22,-.4);
  if(id==='backroom'){floor=2;place(20.9,6.47,.63,-.22)}
  if(id==='crawlers')chase(2);
  if(id==='exit'||id==='exitdoor'){chase(1);if(id==='exitdoor'){place(EXIT.x,EXIT.z,Math.PI);pack.forEach((a,i)=>{a.x=-1.21;a.z=3.41+i*1.18;a.age=2;a.angle=Math.PI})}}
 }
 return Object.freeze({enter,reset,update,move,draw,testStart,get active(){return phase!=='idle'},get phase(){return phase},get floor(){return floor},entry:G.entry});
}
