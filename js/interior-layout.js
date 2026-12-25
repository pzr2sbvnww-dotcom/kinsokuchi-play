// Plan metres. The sketch is oriented with the entrance at the south edge.
// Upper floor uses X+20. Keep geometry, navigation and interactions in this file.
export const GROUND_SCALE=1,groundX=x=>x,REAR_WALL=10,REAR_LIMIT=9.8;
// Two opposed nine-riser flights meet at a full-depth half landing.
export const STAIR={x0:22.8,x1:26.8,z0:-.78,z1:3.72,turn:1,steps:18,depth:3.05};
export const STAIRS_1={x:5.8,z:4.53},STAIRS_2={x:23.8,z:4.53};
const stairBox=offset=>[(STAIR.x0+STAIR.x1)/2-offset,(STAIR.z0+STAIR.z1)/2,STAIR.x1-STAIR.x0,STAIR.z1-STAIR.z0];
export const EXIT={x:-.79,z:-.48};
function cupboard(floor,x,z,width,depth=.82){
 return {floor,x,z,width,depth,standX:x+depth/2+.72,standZ:z};
}
export const BEDROOM_CUPBOARD=cupboard(1,-6.43,2.92,2.28);
export const UPSTAIRS_CLOSET=cupboard(2,13.57,1.37,3.54);
export const CLOSETS=[BEDROOM_CUPBOARD,cupboard(1,-6.43,7.08,4.92),UPSTAIRS_CLOSET,cupboard(2,13.57,7.82,3.62)];
export const ARCHIVE_DESK={x:19.11,z:-.46,width:3.46,depth:.79,height:.74};
export const ARCHIVE_ITEMS=[17.81,18.46,19.11,19.76,20.41].map((x,i)=>({i,x,z:-.4,standZ:.52}));
export const INSPECT_POINTS={clock:[-3.26,3.11],storage:[.92,5.58],dishes:[-3.36,8.14],tap:[1.74,.4]};
export const walls=[[],[],[]],openings=[[],[],[]];
function partition(f,alongX,fixed,start,end,gaps=[]){
 const rect=(a,b)=>alongX?[(a+b)/2,fixed,b-a,.13]:[fixed,(a+b)/2,.13,b-a];
 for(const [a,b] of gaps){
  if(a>start)walls[f].push(rect(start,a));
  openings[f].push(rect(a,b));start=b;
 }
 if(start<end)walls[f].push(rect(start,end));
}
partition(1,false,-2.4,-1,10,[[1.12,2.94],[5.96,7.86]]);
partition(1,true,4.25,-7,-2.4,[[-5.4,-3.67]]);
partition(1,true,7.8,-.35,4.8,[[1.04,3.32]]);
partition(1,false,-.35,1.8,7.8);
partition(1,false,4.8,3.8,7.8);
partition(1,true,3.8,2.74,4.8);
partition(1,false,2.74,1.8,3.8);
partition(1,true,1.8,-.35,2.74);
partition(1,false,.95,-1,1.8,[[.03,1.24]]);
partition(1,false,2.68,-1,1.8);
partition(2,true,3.65,13,22.74,[[16.03,18.12],[20.14,22.43]]);
partition(2,true,5.8,13,27,[[16.03,18.12],[20.14,22.43]]);
partition(2,false,22.74,-1,3.65);
export const rooms=[[-4.7,1.62,4.36,5.03],[2.22,5.8,4.99,3.84],[1.18,2.8,2.93,1.93],[17.83,1.33,9.42,4.44],[20,7.9,13.75,3.93]];
const closetBoxes=f=>CLOSETS.filter(c=>c.floor===f).map(c=>[c.x,c.z,c.depth,c.width]);
export const INTERIOR_OBSTACLES_1=[...closetBoxes(1),
 [-4.57,.97,1.12,.9],[-3.28,3.96,1.38,.36],[-4.53,9.46,2.54,.76],
 [-4.45,6.34,1.35,.85],[-2.76,8.56,.47,1.78],[2.16,-.34,.59,.83],[1.46,-.66,.61,.4],
 [.11,5.63,.66,2],[2.26,4.76,1.18,.87],stairBox(20)
];
export const INTERIOR_OBSTACLES_2=[...closetBoxes(2),
 [19.11,-.46,3.46,.79],[22.23,.48,.58,1.78],[26.49,7.77,.6,1.74],stairBox(0)
];
