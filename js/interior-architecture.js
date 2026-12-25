import {STAIR,walls,openings,rooms} from "./interior-layout.js?v=20261225-v11";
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
export function buildArchitecture({cub,quad}){
 const {timber,deep,edge,floor,wall,wall2,paper,tatami}=C;
 for(const f of [1,2]){
  const x=f===1?0:20,b={x0:x-7,x1:x+7,z0:-1,z1:10};
  const h={...STAIR,x0:x+STAIR.x0-20,x1:x+STAIR.x1-20};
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
  for(const z of [1.86,3.61,5.76,7.83,9.78])cub(x+(f===1&&z<3.8?-2.1:0),2.77,z,f===1&&z<3.8?9.66:13.86,.28,.18,deep,M.wood);
  for(const a of [-6.78,-2.4,-.35,2.55,4.98,6.79])cub(x+a,2.86,f===1&&a>2.7?6.84:4.5,.19,.19,f===1&&a>2.7?6.14:10.85,timber,M.wood);
  for(const a of [-5.36,-3.87,-.76,1.44,4.58,6.06]){
   for(const s of [-1,1]){
    if(s===-1&&a>-2)continue;
    const z=4.5+5.357*s;
    cub(x+a,.99,z,1.36,1.32,.06,paper,M.paper);
    for(let i=-2;i<=2;i++)cub(x+a+i*.34,.94,z-s*.05,.04,1.44,.065,timber,M.wood);
    for(let i=0;i<5;i++)cub(x+a,.95+i*.35,z-s*.05,1.44,.045,.071,timber,M.wood);
   }
  }
  // Same geometry on both floors, translated by one storey. No crossbeam
  // or balustrade across either entry. The east side rises to the landing.
  const base=f===2?-h.depth:0,mid=(h.x0+h.x1)/2,half=h.steps/2;
  const rise=h.depth/h.steps,run=(h.z1-h.turn)/half,landing=base+h.depth/2;
  cub(mid,landing-.16,(h.turn+h.z0)/2,4,.16,h.turn-h.z0,deep,M.wood);
  for(let i=0;i<7;i++)cub(mid,landing-.025,h.z0+(i+.5)*(h.turn-h.z0)/7,3.99,.025,(h.turn-h.z0)/7-.008,timber,M.wood);
  for(let i=0;i<h.steps;i++){
   const lower=i<half,dir=lower?-1:1,u=mid-dir;
   const z=lower?h.z1-(i+.5)*run:h.turn+(i-half+.5)*run;
   const top=base+(i+1)*rise;
   cub(u,top-rise-.06,z,1.99,rise+.01,run+.002,deep,M.wood);
   cub(u,top-.054,z,1.99,.054,run+.013,edge,M.wood);
   cub(u,top-.045,z-dir*run/2,1.99,.042,.035,[.223,.148,.082],M.wood);
   for(const side of [-1,1]){
    const post=u+side*.925;
    cub(post,top,z,.063,.86,.063,deep,M.wood);
    // A sloped timber handrail links the posts without a gap between risers.
    if(i%half===0){
     const end=j=>{
      const y=top+.85+rise*j,zz=z+dir*run*j;
      return [[-.054,-.05],[.054,-.05],[.054,.05],[-.054,.05]].map(([dx,dy])=>[post+dx,y+dy,zz]);
     };
     const a=end(-.45),b=end(half-.55);
     for(let j=0;j<4;j++){
      const k=(j+1)%4;
      quad(a[j],a[k],b[k],b[j],edge,M.wood);
     }
     quad(...a,edge,M.wood);quad(...b.reverse(),edge,M.wood);
    }
   }
  }
  if(f===2){
   cub(mid,base-.14,(h.z0+h.z1)/2,4,.14,h.z1-h.z0,floor,M.floor);
   for(const side of [-1,1])cub(mid+side*2,base,1.47,.09,h.depth,4.5,wall,M.wall);
   cub(mid,base,h.z0,4,h.depth,.08,wall2,M.wall);
   // Guard only the open drop above the lower flight.
   cub(mid+1,0,h.z1,2,.095,.10,deep,M.wood);
   for(let i=0;i<=8;i++)cub(mid+i*.25,0,h.z1,.066,.9,.066,timber,M.wood);
   cub(mid+1,.87,h.z1,2.04,.10,.11,edge,M.wood);
  }else{
   // The opening sees into the upper hall, never into the sky clear colour.
   cub(mid,6.1,1.47,4.16,.12,4.66,deep,M.wood);
   for(const side of [-1,1])cub(mid+side*2,3.05,1.47,.09,3.05,4.58,wall,M.wall);
   for(const z of [h.z0,h.z1]){
    cub(mid,3.05,z,4,3.05,.08,wall2,M.wall);
    cub(mid,3.05,z,4,.92,.14,timber,M.wood);
    cub(mid,4,z,4,.11,.19,deep,M.wood);
   }
   for(const z of [1.86,3.61])cub(mid,5.82,z,4,.28,.18,deep,M.wood);
   cub(mid-1,0,h.z1,2,3.05,.09,wall2,M.wall);
   cub(mid,0,(h.z1+h.turn)/2,.063,h.depth/2,h.z1-h.turn,deep,M.wood);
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
