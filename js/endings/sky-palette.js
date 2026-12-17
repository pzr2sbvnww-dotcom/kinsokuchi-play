// The land god's anger is independent from moon colour. Every otherworld
// route retains the red moon; real return restores the natural sky.
export const SKY_ANGER=Object.freeze({ordinary:0,otherworld:.38,baseline:.62,northWarning:.66,northWrath:.70,northCollapse:.74,northLoop:.72,famine:.85,sacred:1});
export function endingSky(name){
 if(name==='real')return {red:0,anger:0,dawn:0};
 if(name.startsWith('forest')||name.startsWith('tree'))return {red:1,anger:SKY_ANGER.sacred,dawn:0};
 if(name.startsWith('village'))return {red:1,anger:SKY_ANGER.famine,dawn:1};
 const anger=name==='road-warning'?SKY_ANGER.northWarning:name==='road-wrath'?SKY_ANGER.northWrath:name==='road-collapse'||name==='road-rift'?SKY_ANGER.northCollapse:name.startsWith('road-loop')||name==='road-aftershock'?SKY_ANGER.northLoop:SKY_ANGER.baseline;
 return {red:1,anger,dawn:0};
}
