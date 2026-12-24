// Plan metres, +Z north. Both floors have the same origin, offset 20 in the scene.
export const GROUND_SCALE=1,groundX=x=>x,REAR_WALL=7,REAR_LIMIT=6.62;
export const STAIR={x0:22.9,x1:24.25,z0:1.38,z1:2.82,steps:11,depth:3.05};
export const STAIRS_1={x:2.23,z:1.98},STAIRS_2={x:23.59,z:3.31};
export const EXIT={x:1.02,z:-.54};
export const BEDROOM_CUPBOARD={x:-4.01,z:1.52,width:2.08,depth:.71};
export const UPSTAIRS_CLOSET={x:16,z:.87,width:2.65,depth:.72,standZ:.88,standX:17.04};
export const ARCHIVE_DESK={x:19.11,z:-.46,width:3.46,depth:.79,height:.74};
export const ARCHIVE_ITEMS=[17.81,18.46,19.11,19.76,20.41].map((x,i)=>({i,x,z:-.4,standZ:.52}));
export const INSPECT_POINTS={clock:[-1.5,2.17],storage:[-3.09,5.71],dishes:[3.38,5.39],tap:[3.33,.47]};
// Wall rectangles and openings are the single source of truth for drawing and collision.
export const walls=[[],[],[]],openings=[[],[],[]];
function partition(f,alongX,fixed,start,end,gaps=[]){
 const rect=(a,b)=>alongX?[(a+b)/2,fixed,b-a,.13]:[fixed,(a+b)/2,.13,b-a];
 for(const [a,b] of gaps){
  if(a>start)walls[f].push(rect(start,a));
  openings[f].push(rect(a,b));start=b;
 }
 if(start<end)walls[f].push(rect(start,end));
}
partition(1,false,-.56,-1,7,[[1.04,2.43],[4.54,5.86]]);
partition(1,true,3.45,-4.5,-.56,[[-3.37,-2.03]]);
partition(1,false,.81,1.26,7,[[1.48,2.68],[4.61,5.81]]);
partition(1,true,3.45,.81,4.5);
partition(1,true,1.26,.81,4.5);
partition(1,false,2.53,-1,1.26,[[-.06,.96]]);
partition(2,true,2.71,15.5,22.88,[[17.15,18.54],[20.51,21.96]]);
partition(2,true,3.98,15.5,24.5,[[17.15,18.54],[20.51,21.96]]);
partition(2,false,22.88,-1,2.71);
export const rooms=[[-2.53,1.22,3.82,4.29],[-2.53,5.22,3.82,3.38],[19.19,.85,7.18,3.52],[20,5.49,8.77,2.82]];
export const INTERIOR_OBSTACLES_1=[
 [-4.01,1.52,.71,2.08],[-2.23,.62,1.12,.9],[-1.38,3.14,1.38,.36],
 [-4.02,5.45,.66,2],[-2.25,5.05,1.18,.87],[2.61,6.47,2.54,.76],
 [2.56,4.66,1.35,.85],[4.04,5.18,.47,1.78],[3.96,-.34,.59,.83],[3.04,-.66,.61,.4],
 [3.58,2.1,1.36,1.44]
];
export const INTERIOR_OBSTACLES_2=[
 [16,.87,.72,2.65],[19.11,-.46,3.46,.79],[22.44,.43,.58,1.78],
 [15.99,5.49,.72,2.54],[23.97,5.38,.6,1.74],[23.58,1,1.39,3.66]
];
