// A route is a pure data array. Visual/movement/interaction types are implemented centrally.
export const line=(name,text)=>({type:'line',name,text});
export const p=text=>line('主人公',text);
export const n=text=>line('',text);
export const s=text=>line('宗明',text);
export const mio=text=>line('美緒',text);
export const scene=(name,effect='',options={})=>({type:'scene',name,effect,...options});
export const walk=(seconds,hint='進む')=>({type:'walk',seconds,hint});
export const auto=(seconds,speed=1.2)=>({type:'auto',seconds,speed});
export const cue=(sound)=>({type:'cue',sound});
export const wait=seconds=>({type:'wait',seconds});
export const action=(label,hint='')=>({type:'action',label,hint});
export const hold=(label,seconds,lines=[],effect='closed',options={})=>({type:'hold',label,seconds,lines,effect,...options});
export const survey=(targets)=>({type:'survey',targets});
export const choice=options=>({type:'choice',options});
export const ending=(id,title,lines)=>({type:'end',id,title,lines});
