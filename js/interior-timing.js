// Pure timing for hiding and exit events; seconds, percentages and angles.
export const EXIT_SECONDS=5;
export const BOARD_PULL_START=8, BOARD_PULL_END=30;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export function angleLerp(a,b,t){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*smooth(t)}
export function boardGap(time,held,unheld=0){
 if(time<BOARD_PULL_START||time>=BOARD_PULL_END)return 0;
 // One escalating struggle, one full closure and an unsettling quiet pause.
 // The final lunge is deliberately larger and abrupt.
 let opening=0;
 if(time<18){
  const steps=[8,10.2,12.4,14.7,16.7];
  for(let i=0;i<steps.length;i++)opening+=(2.0+i*.52)*smooth((time-steps[i])/.9);
 }else if(time<20.4)opening=13.6*(1-smooth((time-18)/2.4));
 else if(time<26)opening=0;
 else if(time<27.1)opening=20*smooth((time-26)/1.1);
 else if(time<29.2)opening=20;
 else opening=20*(1-smooth((time-29.2)/.8));
 const strain=opening>0?(Math.sin(time*39)+.4*Math.sin(time*81))*.72:0;
 return clamp(opening+strain+(held?0:Math.max(0,unheld)*8),0,23);
}
export function exitLook(time,startYaw,targetYaw){
 if(time<.18)return angleLerp(startYaw,Math.PI,time/.18);
 return angleLerp(Math.PI,targetYaw,(time-.18)/.85);
}
