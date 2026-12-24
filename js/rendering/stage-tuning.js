// Rendering-only overrides. Live in the developer version, isolated from save/progression.
export const TUNING_FIELDS=Object.freeze([
 ['brightness','ライトの明るさ',0,2.5,.05,1],['reach','ライトの到達距離',.35,2.5,.05,1],
 ['width','ライトの照射幅',.3,1.65,.05,.8],
 ['relief','地面の凹凸',0,2.5,.05,1],['reflection','地面の反射',0,3,.05,1],
 ['color','地面の色（暖色 ↔ 寒色）',-1,1,.05,0],['sway','徘徊者のしなり',0,2,.05,1],
]);
export const DEFAULT_TUNING=Object.freeze(Object.fromEntries(TUNING_FIELDS.map(([k,,,,,d])=>[k,d])));
export function sanitizeTuning(raw){let o={...DEFAULT_TUNING};for(const [k,,min,max] of TUNING_FIELDS){const v=raw?.[k];if(typeof v==='number'&&Number.isFinite(v))o[k]=Math.max(min,Math.min(max,v));}return o;}
const STORE='ks-developer-stage-tuning-v2';
const LEGACY='ks-developer-stage-tuning-v1';
export const STAGES=Object.freeze({
 road:'農道',house:'古民家',north:'北の農道',field:'あぜ道',shrine:'神社',village:'飢土',forest:'神域',room:'自室'
});
export function stageKey({stage=0,returnAtFarmhouse=false,endingScene='',journeyKind=''}={}){
 if(endingScene){
  if(journeyKind==='north'||endingScene.startsWith('road')||endingScene==='mio-road')return 'north';
  if(journeyKind==='field'||/^(field|scarecrows)/.test(endingScene))return 'field';
  if(/^(house|yard|junction)/.test(endingScene))return 'house';
  if(endingScene.startsWith('shrine'))return 'shrine';
  if(endingScene.startsWith('village'))return 'village';
  if(/^(forest|tree|memory)/.test(endingScene))return 'forest';
  if(endingScene.startsWith('room'))return 'room';
 }
 return stage===5||stage===6||(stage===7&&returnAtFarmhouse)?'house':'road';
}
// Keep the old snapshot intact. Merge non-default fields, preferring the
// entrance of each stage when the same control was tuned in several scenes.
export function migrateTuning(saved){
 const result={};
 const priority=['road-0','farmhouse-exterior','ending:road','ending:field','farmhouse-1f','farmhouse-2f','road-1','road-2','road-3','road-4'];
 for(const id of new Set([...priority,...Object.keys(saved||{}).sort()])){
  if(!Object.hasOwn(saved||{},id))continue;
  let key;
  if(id.startsWith('ending:'))key=stageKey({endingScene:id.slice(7)});
  else if(id.startsWith('farmhouse-')||id==='return-yard')key='house';
  else if(/^(road-[0-4]|shed-approach|shed-interior|return-road)$/.test(id))key='road';
  else continue;
  const from=sanitizeTuning(saved[id]),to=result[key]??={...DEFAULT_TUNING};
  for(const field of Object.keys(DEFAULT_TUNING))if(to[field]===DEFAULT_TUNING[field])to[field]=from[field];
 }
 return result;
}
let saved=false;
let enabled=false,active='road',values={},notify=()=>{},storage;
export function initTuning(dev,backend){
 saved=false;enabled=!!dev;active='road';values={};notify=()=>{};storage=null;
 if(!enabled)return;
 try{
  storage=backend??globalThis.localStorage;
  const current=storage?.getItem(STORE);
  if(current==null){values=migrateTuning(JSON.parse(storage?.getItem(LEGACY)||'{}'));if(Object.keys(values).length)persist();}
  else {values=decodeSettings(current);saved=true}
 }catch{} // Storage denied or corrupt: default rendering still works.
}
export function activeStage(){return active}
export function getTuning(key=active){return enabled?values[key]||DEFAULT_TUNING:DEFAULT_TUNING}
export function setActiveStage(key){if(Object.hasOwn(STAGES,key)&&key!==active){active=key;notify();}}
function decodeSettings(raw){
 const data=JSON.parse(raw),out={};
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('settings');
 for(const [key,item] of Object.entries(data)){
  if(!Object.hasOwn(STAGES,key)||!item||!TUNING_FIELDS.some(([field])=>Number.isFinite(item[field])))throw Error('stage');
  out[key]=sanitizeTuning(item);
 }
 return out;
}
export function restoreSettings(raw){
 if(!enabled)return false;
 try{const next=decodeSettings(raw);if(!Object.keys(next).length)return false;
  values={...values,...next};persist();notify();return true;
 }catch{return false}
}
function persist(){
 saved=false;if(!enabled||!storage)return false;
 try{
  const raw=JSON.stringify(values);storage.setItem(STORE,raw);saved=storage.getItem(STORE)===raw;
 }catch{}
 return saved;
}
export function saveSettings(){const ok=persist();notify();return ok}
export function setTuning(key,field,value){if(!enabled||!Object.hasOwn(STAGES,key)||!TUNING_FIELDS.some(x=>x[0]===field))return;values[key]=sanitizeTuning({...getTuning(key),[field]:value});persist();notify();}
export function resetTuning(key){if(enabled){delete values[key];persist();notify();}}
export function tuningJSON(){return JSON.stringify(values,null,2)}
export function bindTuning(gl,locs){const t=getTuning();gl.uniform1f(locs.ksWidth,t.width);gl.uniform1f(locs.ksBrightness,t.brightness);gl.uniform1f(locs.ksReach,t.reach);gl.uniform1f(locs.ksRelief,t.relief);gl.uniform1f(locs.ksReflection,t.reflection);gl.uniform1f(locs.ksGroundColor,t.color);}
export const TUNING_UNIFORMS=['ksWidth','ksBrightness','ksReach','ksRelief','ksReflection','ksGroundColor'];
export const tuningGLSL=`uniform float ksBrightness,ksReach,ksRelief,ksReflection,ksGroundColor,ksWidth;
float ksFacing(float f){return min(f*12.+1.,1.-(1.-f)/max(.09,ksWidth*ksWidth));}
float ksReachDistance(float d){return d/max(.35,ksReach);}
vec3 ksGroundTint(vec3 c){return c*mix(vec3(1.),ksGroundColor>0.?vec3(.76,.95,1.23):vec3(1.18,.88,.69),abs(ksGroundColor));}
`;
export function installTuningPanel(){
 if(!enabled)return;const el=(tag,txt)=>{let e=document.createElement(tag);if(txt)e.textContent=txt;return e};
 const wrap=el('div');wrap.id='devTuning';const button=el('button','描画調整');button.id='devTuningToggle';button.type='button';
 const panel=el('section');panel.id='devTuningPanel';panel.hidden=true;
 const heading=el('div','ステージ別・描画調整');heading.className='ks-tuning-heading';
 const current=el('div');current.id='devTuningCurrent';
 const select=el('select');select.id='devTuningStage';let auto=el('option','現在のステージに追従');auto.value='auto';select.appendChild(auto);
 for(const [key,label] of Object.entries(STAGES)){let o=el('option',label);o.value=key;select.appendChild(o);}select.value='auto';
 const selected=()=>select.value==='auto'?active:select.value;
 const refreshers=[];
 panel.appendChild(heading);panel.appendChild(current);panel.appendChild(select);
 for(const [k,label,min,max,step] of TUNING_FIELDS){const row=el('label');row.className='ks-tuning-row';const caption=el('span',label),num=el('output'),input=el('input');input.type='range';input.min=String(min);input.max=String(max);input.step=String(step);input.id='devTune-'+k;input.setAttribute('aria-label',label);row.appendChild(caption);row.appendChild(num);row.appendChild(input);panel.appendChild(row);input.oninput=()=>setTuning(selected(),k,Number(input.value));refreshers.push(()=>{const v=getTuning(selected())[k];input.value=String(v);num.textContent=v.toFixed(2);});}
 const status=el('small');status.id='devTuneStatus';status.setAttribute('role','status');
 const save=el('button','全ステージの調整を保存');save.id='devTuneSave';save.type='button';save.onclick=()=>saveSettings();
 panel.appendChild(save);panel.appendChild(status);
 const reset=el('button','このステージを初期値に戻す');reset.type='button';reset.id='devTuneReset';reset.onclick=()=>resetTuning(selected());panel.appendChild(reset);
 const copy=el('button','調整値を表示・コピー');copy.type='button';const data=el('textarea');data.hidden=true;data.readOnly=false;data.setAttribute('aria-label','調整値JSON');copy.onclick=()=>{data.hidden=false;data.value=tuningJSON();data.select?.();navigator.clipboard?.writeText(data.value)?.catch(()=>{});};panel.appendChild(copy);panel.appendChild(data);
 const restore=el('button','コピーした調整値を読み込む');restore.type='button';restore.id='devTuneRestore';
 restore.onclick=()=>{
  if(data.hidden){data.hidden=false;data.value='';data.placeholder='保存した調整値を貼り付け';data.focus?.();restore.textContent='貼り付けた値を反映';return}
  if(restoreSettings(data.value)){data.hidden=true;restore.textContent='コピーした調整値を読み込む'}
  else status.textContent='読み込めません。コピーした調整値を確認してください。';
 };
 panel.appendChild(restore);
 const info=el('small','変更はこのブラウザの開発者版に自動保存。別端末・別URLではコピーした値を読み込めます。照射幅 1.00 が従来の広さです。');panel.appendChild(info);
 const refresh=()=>{status.textContent=saved?'保存済み ・ 次回も自動で復元':Object.keys(values).length?'保存できません。調整値をコピーしてください。':'初期設定';current.textContent='現在：'+(STAGES[active]||active)+(selected()!==active?'（別ステージを編集中）':'');refreshers.forEach(f=>f());if(!data.hidden)data.value=tuningJSON();};notify=refresh;select.onchange=refresh;button.onclick=()=>{panel.hidden=!panel.hidden;button.textContent=panel.hidden?'描画調整':'閉じる';refresh();};
 for(const type of ['pointerdown','pointermove','pointerup','touchstart','touchmove','touchend','wheel','keydown'])wrap.addEventListener(type,e=>e.stopPropagation(),{passive:true});
 wrap.appendChild(button);wrap.appendChild(panel);document.body.appendChild(wrap);refresh();
}
