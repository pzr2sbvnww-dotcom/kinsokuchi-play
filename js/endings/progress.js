export const STORAGE_KEY='kinsokuchi.endings.v1';
export const NORMAL_IDS=['01','02','03','04','05'];
export function createProgress(storage){
 const read=()=>{try{const v=JSON.parse(storage?.getItem(STORAGE_KEY)||'[]');return Array.isArray(v)?[...new Set(v.filter(id=>[...NORMAL_IDS,'06'].includes(id)))]:[]}catch{return []}};
 let reached=read();
 return Object.freeze({
  record(id){if(![...NORMAL_IDS,'06'].includes(id))throw Error('Unknown ending '+id);reached=[...new Set([...reached,...read(),id])];try{storage?.setItem(STORAGE_KEY,JSON.stringify(reached))}catch{}},
  get reached(){return [...reached]},get count(){return NORMAL_IDS.filter(id=>reached.includes(id)).length},get unlocked(){return NORMAL_IDS.every(id=>reached.includes(id))}
 });
}
