import {CORRIDOR_EDGE,DOOR_OFFSET,DOOR_SECTION_DEPTH,DOOR_OPENING,STAIR,REAR_WALL} from './interior-layout.js?v=20261217-yard13';
// Architecture is independent of event state. All coordinates on floor 1 are in the
// pre-scale plan; floor 2 uses the x+20 scene. Materials 14+ are interior-only.
export const M=Object.freeze({floor:14,wall:15,tatami:16,wood:17,paper:18,tile:19,cloth:20,metal:21,glass:22,page:23,ceramic:24});
export const C=Object.freeze({
 timber:[.165,.111,.074],deep:[.087,.061,.044],edge:[.216,.148,.094],
 floor:[.255,.173,.112],wall:[.43,.395,.335],wall2:[.38,.365,.312],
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
 const {timber,deep,edge,floor,wall,wall2,paper,tatami,black}=C;
 const b1={x0:-4.75,x1:4.75,z0:-1.25,z1:REAR_WALL},b2={x0:15.25,x1:24.75,z0:-1.25,z1:REAR_WALL};
 const hole1={...STAIR,x0:STAIR.x0-20,x1:STAIR.x1-20};
 cub(0,-.19,4.15,9.5,.19,10.8,floor,M.floor);
 slabAroundOpening(cub,b1,hole1,3.05,.16,deep,M.wood);
 slabAroundOpening(cub,b2,STAIR,-.18,.18,floor,M.floor);
 cub(20,3.05,4.15,9.5,.17,10.8,deep,M.wood);
 // Dark timber posts separate plaster infill. Keep the existing wide doorways.
 for(const x of [-4.72,4.72])cub(x,0,4.15,.19,3.15,10.8,wall,M.wall);
 for(const z of [-1.25,REAR_WALL])cub(0,0,z,9.5,3.15,.16,wall2,M.wall);
 for(const x of [15.28,24.72])cub(x,0,4.15,.18,3.15,10.8,wall2,M.wall);
 for(const z of [-1.25,REAR_WALL])cub(20,0,z,9.5,3.15,.18,wall,M.wall);
 for(const z of [2.92,5.88])for(const x of [-2.85,2.85]){
  cub(x,0,z,3.60,3.05,.13,wall2,M.wall);
  for(const side of [-1,1]){cub(x,.02,z+side*.078,3.6,.17,.055,deep,M.wood);cub(x,1.02,z+side*.078,3.6,.08,.065,timber,M.wood);cub(x,2.70,z+side*.08,3.6,.14,.07,timber,M.wood)}
 }
 for(const x of [-CORRIDOR_EDGE,CORRIDOR_EDGE])for(const z of [1.45,4.4,7.35]){
  for(const dz of [-DOOR_OFFSET,DOOR_OFFSET]){
   cub(x,0,z+dz,.13,3.05,DOOR_SECTION_DEPTH,wall,M.wall);
   for(const side of [-1,1]){
    const wx=x+side*.08;
    cub(wx,0,z+dz,.06,.15,DOOR_SECTION_DEPTH,deep,M.wood);
    cub(wx,.14,z+dz,.04,.84,DOOR_SECTION_DEPTH,timber,M.wood);
    cub(wx,.99,z+dz,.07,.105,DOOR_SECTION_DEPTH,edge,M.wood);
   }
  }
  // Door posts and deep lintel give an actual frame to the opening.
  for(const e of [-1,1])cub(x,0,z+e*(DOOR_OPENING/2+.06),.22,2.30,.10,deep,M.wood);
  cub(x,2.25,z,.22,.22,DOOR_OPENING+.18,timber,M.wood);
  cub(x,2.47,z,.13,.58,DOOR_OPENING,wall2,M.wall);
 }
 // Continue corridor partitions behind the existing back-room door frames.
 for(const x of [-CORRIDOR_EDGE,CORRIDOR_EDGE])cub(x,0,(8.395+REAR_WALL)/2,.13,3.05,REAR_WALL-8.395,wall,M.wall);
 // Heavy structural columns and skirting.
 for(const x of [-4.58,-1.17,1.17,4.58])for(const z of [-1.08,2.95,5.9,9.38])cub(x,0,z,.19,3.1,.18,deep,M.wood);
 for(const x of [15.45,24.55])for(const z of [-1.08,1.9,5.1,9.38])cub(x,0,z,.19,3.1,.19,deep,M.wood);
 for(const x of [-4.60,4.60,15.40,24.60]){
  cub(x,.012,4.15,.095,.17,10.5,deep,M.wood);
  cub(x,.96,4.15,.09,.13,10.5,deep,M.wood);
  // Lower wall is stained timber boarding rather than one uninterrupted pale rectangle.
  cub(x,.16,4.15,.06,.79,10.5,timber,M.wood);
 }
 for(const z of [-1.12,9.40])for(const x of [0,20]){
  cub(x,.015,z,9.22,.16,.08,deep,M.wood);
  cub(x,.17,z,9.22,.79,.05,timber,M.wood);
  cub(x,.96,z,9.22,.10,.085,deep,M.wood);
 }
 // Ceiling beams: no beam crosses or blocks the first-floor staircase opening.
 for(const z of [-1.0,1.5,4.4,7.60,8.10]){cub(0,2.76,z,9.20,.28,.19,deep,M.wood);cub(20,2.76,z,9.20,.28,.19,deep,M.wood)}
 for(const x of [-1.10,1.10,15.65,24.35])cub(x,2.85,4.15,.20,.20,10.35,timber,M.wood);
 for(const x of [-4.38,4.38,15.63,24.37])for(const z of [1.42,4.43]){
  // Stained shoji panels (the paper is set back from the timber frame).
  const sign=x<0||x>10&&x<20?1:-1;
  cub(x,.92,z,.058,1.42,1.62,paper,M.paper);
  for(const j of [-.85,-.42,0,.42,.85])cub(x+sign*.043,.89,z+j,.09,1.49,.038,timber,M.wood);
  for(const y of [.91,1.26,1.62,1.98,2.35])cub(x+sign*.047,y,z,.10,.039,1.72,timber,M.wood);
  for(const y of [.85,2.34])cub(x+sign*.055,y,z,.17,.10,1.86,deep,M.wood);
 }
 // Full bordered tatami in tea room and sleeping room, staggered weave directions.
 for(const [cx,cz] of [[-2.85,4.4],[2.85,7.35]])for(const dx of [-.875,.875])for(const dz of [-.68,.68]){
  cub(cx+dx,.015,cz+dz,1.74,.052,1.34,deep,M.wood);
  cub(cx+dx,.067,cz+dz,1.64,.012,1.24,tatami,M.tatami);
 }
 // Entrance threshold and shoe-removal area.
 cub(0,.003,-.65,2.19,.016,.85,[.23,.238,.215],M.tile);
 cub(0,.021,-.18,2.18,.105,.11,edge,M.wood);
 cub(0,.02,-1.08,1.52,2.50,.055,deep,M.wood);
 for(const x of [-.77,0,.77])cub(x,.018,-1.025,.075,2.52,.09,timber,M.wood);
 cub(.18,1.13,-.985,.21,.07,.045,C.metal,M.metal);
 // A restrained stairwell: solid risers, edge nosing, dark shaft below, landing and rails.
 function stair(hole,upper){
  const {x0,x1,z0,z1,depth,steps}=hole,w=(x1-x0)/steps,z=(z0+z1)/2;
  const bottom=upper?-depth:0,rise=depth/steps;
  if(upper){
   // Lower floor visible through the opening. The walls form a real dark stair shaft.
   cub((x0+x1)/2,bottom-.14,z,x1-x0+.5,.14,z1-z0+.30,deep,M.floor);
   for(const side of [z0-.065,z1+.065])cub((x0+x1)/2,bottom,side,x1-x0+.35,depth,.12,wall2,M.wall);
   cub(x0-.14,bottom,z,.14,depth,z1-z0+.25,wall2,M.wall);
   for(const zz of [z0,z1])cub((x0+x1)/2,-.19,zz,x1-x0+.13,.22,.095,edge,M.wood);
  }
  for(let i=0;i<steps;i++){
   const xx=x0+(i+.5)*w, top=bottom+rise*(i+1)-(upper?rise:0);
   const height=Math.max(.045,top-bottom);
   cub(xx,bottom,z,w+.004,height,z1-z0,deep,M.wood);
   cub(xx,top-.039,z,w+.035,.041,z1-z0+.035,timber,M.wood);
   cub(xx-w*.48,top-.059,z,.034,.059,z1-z0+.035,edge,M.wood);
  }
  // Continuous sloping handrail made of oriented quads; stairs do not float above ground.
  function slopeRail(zRail,y0,y1){
   const width=.065,thick=.074,a=[x0,y0,zRail-width],b=[x1,y1,zRail-width],c=[x1,y1,zRail+width],d=[x0,y0,zRail+width];
   const down=p=>[p[0],p[1]-thick,p[2]];
   quad(a,b,c,d,edge,M.wood);quad(down(a),down(b),b,a,timber,M.wood);quad(down(d),d,c,down(c),deep,M.wood);
   for(let i=0;i<=steps;i+=2){const xx=x0+i*w,y=bottom+i*rise-(upper?rise:0);cub(xx,Math.max(bottom,y),zRail,.077,.79,.077,deep,M.wood)}
  }
  const y0=bottom+.78-(upper?rise:0),y1=bottom+depth+.78-(upper?rise:0);
  slopeRail(z0+.055,y0,y1);
  if(!upper)slopeRail(z1-.055,y0,y1);
  if(upper){
   // Guard rails sit on the upper floor, along both sides, leaving only top access open.
   for(const zz of [z0-.045,z1+.045]){
    for(let i=0;i<=7;i++)cub(x0+i*(x1-x0)/7,0,zz,.075,.83,.075,deep,M.wood);
    cub((x0+x1)/2,.82,zz,x1-x0+.11,.085,.12,edge,M.wood);
   }
   cub(x0-.025,.82,z,.10,.085,z1-z0+.15,deep,M.wood);
   cub(x0-.025,0,z,.09,.82,.09,deep,M.wood);
  }else{
   // Upper landing visible from below, beyond the final step rather than an abrupt floating block.
   cub(x1+.24,3.01,z,.5,.055,z1-z0+.12,floor,M.floor);
   cub(x1+.42,3.05,z0-.07,.12,1.48,.15,deep,M.wood);
   cub(x1+.42,3.05,z1+.07,.12,1.48,.15,deep,M.wood);
  }
 }
 stair(hole1,false);stair(STAIR,true);
}
