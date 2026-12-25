import {STAIR,walls,openings,rooms} from "./interior-layout.js?v=20261225-v10";
// Architecture is independent of event state. All coordinates on floor 1 are in the
// pre-scale plan; floor 2 uses the x+20 scene. Materials 14+ are interior-only.
export const M=Object.freeze({floor:14,wall:15,tatami:16,wood:17,paper:18,tile:19,cloth:20,metal:21,glass:22,page:23,ceramic:24});
export const C=Object.freeze({
 timber:[.108,.066,.043],deep:[.052,.034,.023],edge:[.146,.088,.051],
 floor:[.199,.126,.079],wall:[.43,.395,.335],wall2:[.38,.365,.312],
 paper:[.47,.445,.367],tatami:[.325,.315,.222],black:[.034,.029,.023],
 metal:[.19,.181,.158],tile:[.35,.365,.333],cloth:[.26,.255,.22],
});
export function slabAroundOpening(cub,b,hole,y,t,color,k){
 // Four non-overlapping plates avoid the invisible floor and z-fighting.
 const rect=(x0,x1,z0,z1)=>{if(x1>x0&&z1>z0)cub((x0+x1)/2,y,(z0+z1)/2,x1-x0,t,z1-z0,color,k)};
 rect(b.x0,hole.x0,b.z0,b.z1);rect(hole.x1,b.x1,b.z0,b.z1);
 rect(hole.x0,hole.x1,b.z0,hole.z0);rect(hole.x0,hole.x1,hole.z1,b.z1);
}
export function buildArchitecture({cub}){
 const {timber,deep,edge,floor,wall,wall2,paper,tatami}=C;
 for(const f of [1,2]){
  const x=f===1?0:20,b={x0:x-7,x1:x+7,z0:-1,z1:10};
  const h={...STAIR,x0:x+2.76,x1:x+4.79};
  if(f===1){
   cub(x,-.19,4.5,14,.19,11,floor,M.floor);
   slabAroundOpening(cub,b,h,3.05,.16,deep,M.wood);
  }else{
   slabAroundOpening(cub,b,h,-.18,.18,floor,M.floor);
   cub(x,3.05,4.5,14,.17,11,deep,M.wood);
  }
  const boundaries=[[x-7,4.5,.17,11],[x+7,4.5,.17,11],[x,-1,14,.17],[x,10,14,.17]];
  for(const [a,z,w,d] of [...boundaries,...walls[f]]){
   cub(a,0,z,w,3.05,d,w>d?wall2:wall,M.wall);
   for(const [y,t,l,c] of [[.01,.16,.07,deep],[.17,.72,.018,timber],[.89,.105,.06,edge],[2.74,.22,.08,deep]])
    cub(a,y,z,w+(w<d?l:0),t,d+(w>d?l:0),c,M.wood);
   for(const side of [-1,1])cub(a+side*Math.max(0,w-.12)/2,0,z+side*Math.max(0,d-.12)/2,.185,3.05,.185,deep,M.wood);
  }
  for(const [a,z,w,d] of openings[f]){
   cub(a,2.21,z,w+.036,.18,d+.036,deep,M.wood);cub(a,2.39,z,w,.66,d,wall2,M.wall);
   cub(a,.004,z,w,.037,d,timber,M.wood);
   for(const s of [-1,1]){
    const px=a+(w>d?s*(w/2-.036):0),pz=z+(d>w?s*(d/2-.036):0);
    cub(px,.035,pz,w>d?.07:.14,2.16,d>w?.07:.14,paper,M.paper);
    cub(px,1,pz,w>d?.076:.15,.12,d>w?.076:.15,C.metal,M.metal);
   }
  }
  for(const z of [1.86,3.61,5.76,7.83,9.78])cub(x,2.77,z,13.86,.28,.18,deep,M.wood);
  for(const a of [-6.78,-2.4,-.35,2.55,4.98,6.79])cub(x+a,2.86,4.5,.19,.19,10.85,timber,M.wood);
  for(const a of [-5.36,-3.87,-.76,1.44,4.58,6.06]){
   for(const s of [-1,1]){
    if(s===-1&&a>-2)continue;
    const z=4.5+5.357*s;
    cub(x+a,.99,z,1.36,1.32,.06,paper,M.paper);
    for(let i=-2;i<=2;i++)cub(x+a+i*.34,.94,z-s*.05,.04,1.44,.065,timber,M.wood);
    for(let i=0;i<5;i++)cub(x+a,.95+i*.35,z-s*.05,1.44,.045,.071,timber,M.wood);
   }
  }
  // The flight rises west from the entrance-side landing on the east hall.
  const y=f===2?-h.depth:0,step=(h.x1-h.x0)/h.steps;
  for(let i=0;i<h.steps;i++){
   const top=h.depth*(i+1)/h.steps,u=h.x1-step*(i+.5);
   cub(u,y,.45,step,top,2.39,deep,M.wood);
   cub(u,y+top-.053,.45,step+.016,.054,2.39,edge,M.wood);
   for(const z of [-.67,1.57])cub(u,y+top,z,.066,.74,.066,timber,M.wood);
  }
  if(f===2){
   cub(23.77,-3.19,.45,2.08,.14,2.43,floor,M.floor);
   for(const z of [-.78,1.7])cub(23.77,-3.05,z,2.1,3.05,.07,wall,M.wall);
   cub(22.73,-3.05,.45,.07,3.05,2.48,wall2,M.wall);
   cub(24.79,0,.45,.11,.87,2.43,deep,M.wood);
  }
 }
 for(const [x,z,w,d] of rooms){
  const nx=Math.ceil(w/2.25),nz=Math.ceil(d/1.65);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const a=x-w/2+(i+.5)*w/nx,b=z-d/2+(j+.5)*d/nz;
   cub(a,.01,b,w/nx-.005,.055,d/nz-.005,deep,M.wood);
   cub(a,.065,b,w/nx-.067,.014,d/nz-.064,tatami,M.tatami);
  }
 }
 cub(-.79,.008,-.4,2.9,.025,1,C.tile,M.tile);cub(-.79,.02,.13,2.9,.08,.12,edge,M.wood);
 cub(-.79,0,-.84,2.63,2.43,.08,deep,M.wood);
 for(let i=-6;i<=6;i++)cub(-.79+i*.21,.02,-.774,.032,2.38,.052,timber,M.wood);
 cub(-.79,1.16,-.71,.24,.075,.05,C.metal,M.metal);
}
