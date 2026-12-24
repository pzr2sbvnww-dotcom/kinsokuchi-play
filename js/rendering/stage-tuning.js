// Rendering-only overrides. Live in the developer version, isolated from save/progression.
export const TUNING_FIELDS=Object.freeze([
 ['brightness','ライトの明るさ',0,2.5,.05,1],['reach','ライトの到達距離',.35,2.5,.05,1],
 ['relief','地面の凹凸',0,2.5,.05,1],['reflection','地面の反射',0,3,.05,1],
 ['color','地面の色（暖色 ↔ 寒色）',-1,1,.05,0],['sway','徘徊者のしなり',0,2,.05,1],
]);
export const DEFAULT_TUNING=Object.freeze(Object.fromEntries(TUNING_FIELDS.map(([k,,,,,d])=>[k,d])));
const STORE='ks-developer-stage-tuning-v1';
export const STAGES=Object.freeze({
 'road-0':'農道・開始','road-1':'農道・歩行','road-2':'農道・GPS','road-3':'農道・怪異の声','road-4':'農道・追跡',
 'shed-approach':'小屋・外','shed-interior':'小屋・中','farmhouse-exterior':'古民家・外観','farmhouse-1f':'古民家・1階','farmhouse-2f':'古民家・2階',
 'return-road':'帰還・農道','return-yard':'古民家の裏','ending:junction':'分岐','ending:yard':'分岐・古民家裏',
 ...Object.fromEntries(['black','field','field-companion','field-mio-grab','field-underwater','forest','house','house-empty','memory','mio-road','real','road','road-aftershock','road-collapse','road-companion','road-loop','road-loop-dense','road-lost','road-pursuit','road-rift','road-stranger','road-threat','road-warning','road-wrath','room','room-hall','room-open','scarecrows','shrine','shrine-statue','streetlight','tree','tree-blood','village'].map(s=>['ending:'+s,'分岐：'+s]))
});
export function sanitizeTuning(raw){let o={...DEFAULT_TUNING};for(const [k,,min,max] of TUNING_FIELDS){const v=raw?.[k];if(typeof v==='number'&&Number.isFinite(v))o[k]=Math.max(min,Math.min(max,v));}return o;}
export function stageKey({stage=0,insideShed=false,shedVisible=false,floor=1,returnAtFarmhouse=false,endingScene=null}={}){
 if(endingScene)return 'ending:'+endingScene;
 if(stage===6)return floor===2?'farmhouse-2f':'farmhouse-1f';
 if(stage===7)return returnAtFarmhouse?'return-yard':'return-road';
 if(stage===5)return 'farmhouse-exterior';
 if(insideShed)return 'shed-interior';if(shedVisible)return 'shed-approach';return 'road-'+Math.max(0,Math.min(4,stage));
}
let enabled=false,active='road-0',values={},notify=()=>{};
export function initTuning(dev,storage=globalThis.localStorage){enabled=!!dev;active='road-0';values={};notify=()=>{};if(enabled)try{const saved=JSON.parse(storage?.getItem(STORE)||'{}');for(const [k,v] of Object.entries(saved))if(Object.hasOwn(STAGES,k))values[k]=sanitizeTuning(v);}catch{}}
export function activeStage(){return active}
export function getTuning(key=active){return enabled?values[key]||DEFAULT_TUNING:DEFAULT_TUNING}
export function setActiveStage(key){if(key!==active){active=key;notify();}}
function persist(){try{globalThis.localStorage?.setItem(STORE,JSON.stringify(values))}catch{}}
export function setTuning(key,field,value){if(!enabled||!Object.hasOwn(STAGES,key)||!TUNING_FIELDS.some(x=>x[0]===field))return;values[key]=sanitizeTuning({...getTuning(key),[field]:value});persist();notify();}
export function resetTuning(key){if(enabled){delete values[key];persist();notify();}}
export function tuningJSON(){return JSON.stringify(values,null,2)}
export function bindTuning(gl,locs){const t=getTuning();gl.uniform1f(locs.ksBrightness,t.brightness);gl.uniform1f(locs.ksReach,t.reach);gl.uniform1f(locs.ksRelief,t.relief);gl.uniform1f(locs.ksReflection,t.reflection);gl.uniform1f(locs.ksGroundColor,t.color);}
export const TUNING_UNIFORMS=['ksBrightness','ksReach','ksRelief','ksReflection','ksGroundColor'];
export const tuningGLSL=`uniform float ksBrightness,ksReach,ksRelief,ksReflection,ksGroundColor;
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
 const reset=el('button','このステージを初期値に戻す');reset.type='button';reset.id='devTuneReset';reset.onclick=()=>resetTuning(selected());panel.appendChild(reset);
 const copy=el('button','調整値を表示・コピー');copy.type='button';const data=el('textarea');data.hidden=true;data.readOnly=true;data.setAttribute('aria-label','調整値JSON');copy.onclick=()=>{data.hidden=false;data.value=tuningJSON();data.select?.();navigator.clipboard?.writeText(data.value)?.catch(()=>{});};panel.appendChild(copy);panel.appendChild(data);
 const info=el('small','現在の場所の値が即時反映されます。端末のブラウザに個別保存されます。怪異や地面がない場面では対応項目は変化しません。');panel.appendChild(info);
 const refresh=()=>{current.textContent='現在：'+(STAGES[active]||active)+(selected()!==active?'（別ステージを編集中）':'');refreshers.forEach(f=>f());if(!data.hidden)data.value=tuningJSON();};notify=refresh;select.onchange=refresh;button.onclick=()=>{panel.hidden=!panel.hidden;button.textContent=panel.hidden?'描画調整':'閉じる';refresh();};
 for(const type of ['pointerdown','pointermove','pointerup','touchstart','touchmove','touchend','wheel','keydown'])wrap.addEventListener(type,e=>e.stopPropagation(),{passive:true});
 wrap.appendChild(button);wrap.appendChild(panel);document.body.appendChild(wrap);refresh();
}
