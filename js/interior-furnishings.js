import {ARCHIVE_DESK,ARCHIVE_ITEMS,BEDROOM_CUPBOARD,UPSTAIRS_CLOSET} from './interior-layout.js?v=20261225-v9';
import {C,M} from './interior-architecture.js?v=20261225-v9';
// Furniture is modeled as lightweight solid components, not textured billboards.
// Quarter-turn local frames keep joinery and fronts oriented toward each room.
export function buildFurnishings({cub,quad,tri}){
 const {timber,deep,edge,black,paper,metal,tile,cloth}=C;
 const finish=[.235,.158,.097],ceramic=[.37,.36,.30],bronze=[.205,.185,.135],white=[.49,.46,.38];
 const colors=[[.24,.13,.085],[.18,.205,.165],[.25,.21,.13],[.19,.17,.145],[.245,.205,.165]];
 function frame(x,z,turn=0){
  const t=((turn%4)+4)%4,cos=[1,0,-1,0][t],sin=[0,1,0,-1][t];
  const point=p=>[x+p[0]*cos+p[2]*sin,p[1],z-p[0]*sin+p[2]*cos];
  const B=(a,y,b,w,h,d,c,k=M.wood)=>{const p=point([a,y,b]);cub(...p,t%2?d:w,h,t%2?w:d,c,k)};
  const Q=(a,b,c,d,col,k)=>quad(point(a),point(b),point(c),point(d),col,k);
  const T=(a,b,c,col,k)=>tri(point(a),point(b),point(c),col,k);
  return {B,Q,T};
 }
 function lathe(F,x,y,z,profile,col,k=M.paper,n=10,sx=1,sz=1){
  const at=(p,i)=>[x+Math.cos(i*Math.PI*2/n)*p[0]*sx,y+p[1],z+Math.sin(i*Math.PI*2/n)*p[0]*sz];
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++) F.Q(at(profile[j],i),at(profile[j],i+1),at(profile[j+1],i+1),at(profile[j+1],i),col,k);
 }
 function disc(F,x,y,z,r,h,c,k=M.paper,n=12,sx=1,sz=1){lathe(F,x,y,z,[[r,0],[r,h],[0,h]],c,k,n,sx,sz)}
 function handle(F,x,y,z,w=.14){
  const B=F.B;B(x-w*.42,y,z,.027,.058,.035,bronze,M.metal);B(x+w*.42,y,z,.027,.058,.035,bronze,M.metal);
  B(x,y+.018,z-.025,w,.021,.024,metal,M.metal);
 }
 function drawer(F,x,y,z,w,h,c=finish){
  const B=F.B; B(x,y,z,w,h,.052,c,M.wood);
  B(x,y+.022,z-.032,w-.062,.021,.016,edge,M.wood);B(x,y+h-.043,z-.032,w-.062,.017,.016,deep,M.wood);
  handle(F,x,y+h*.44,z-.05,Math.min(.19,w*.35));
 }
 function cabinet(F,w,d,h,rows=3){
  const B=F.B;
  for(const x of [-w*.43,w*.43])for(const z of [-d*.34,d*.34])B(x,.012,z,.12,.10,.12,deep);
  B(0,.10,0,w,h-.10,d,deep);
  B(0,h-.025,0,w+.045,.07,d+.05,edge);
  const rh=(h-.22)/rows;
  for(let i=0;i<rows;i++)drawer(F,0,.14+i*rh,-d*.50-.017,w-.10,rh-.022,i%2?timber:finish);
  for(const x of [-w/2+.035,w/2-.035])B(x,.1,-d*.53,.07,h-.10,.038,deep);
 }
 function cup(F,x,y,z,col=ceramic){
  lathe(F,x,y,z,[[.027,0],[.045,.013],[.055,.086],[.049,.086],[.043,.022],[0,.022]],col,M.ceramic,10);
 }
 function bowl(F,x,y,z,col=white,r=.10){
  lathe(F,x,y,z,[[r*.36,0],[r*.76,.023],[r,.073],[r*.93,.073],[r*.70,.032],[0,.023]],col,M.ceramic,12);
 }
 function vase(F,x,y,z,c=[.26,.25,.20],scale=1){
  lathe(F,x,y,z,[[.056*scale,0],[.09*scale,.05*scale],[.088*scale,.15*scale],[.048*scale,.22*scale],[.061*scale,.25*scale],[.041*scale,.25*scale],[.035*scale,.20*scale]],c,M.ceramic,12);
 }
 function kettle(F,x,y,z,c=[.20,.208,.19]){
  lathe(F,x,y,z,[[.07,0],[.115,.035],[.118,.105],[.075,.145],[.05,.15],[0,.15]],c,M.metal,12);
  F.B(x,y+.15,z,.042,.037,.042,deep,M.wood);
  F.B(x+.124,y+.055,z,.12,.048,.053,metal,M.metal);F.B(x+.17,y+.095,z,.04,.07,.045,metal,M.metal);
  for(const a of [-.072,.072])F.B(x+a,y+.12,z,.024,.10,.022,deep,M.metal);
  F.B(x,y+.207,z,.165,.021,.024,deep,M.metal);
 }
 function book(F,x,y,z,w,d,h,c,side=1){
  // Cover lips, page block, dark spine and longitudinal page seams.
  const B=F.B;B(x,y,z,w,.016,d,c,M.wood);
  B(x,y+.016,z,w-.028,h,d-.025,[.47,.43,.34],M.page);
  B(x,y+h+.016,z,w,.013,d,c,M.wood);
  B(x+side*(w/2-.016),y+.010,z,.035,h+.025,d+.003,c,M.wood);
  for(let j=1;j<=2;j++)B(x-side*(w/2-.015),y+.014+h*j/3,z,.009,.005,d-.03,paper,M.page);
 }
 function cushion(F,x,z,w=.53,d=.48,c=[.29,.24,.19]){
  F.B(x,.081,z,w*.92,.045,d*.92,deep,M.cloth);
  F.B(x,.123,z,w,.038,d,c,M.cloth);
  F.B(x,.161,z,w*.89,.025,d*.88,c,M.cloth);
  for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1]])F.B(x+dx*w*.46,.14,z+dz*d*.46,.038,.018,.035,edge,M.cloth);
 }
 // Storage room: an aged tansu against the wall, bundled household articles and covered boxes.
 {
  const F=frame(-4.02,5.45,-1);cabinet(F,2.0,.66,1.32,4);
  for(const [x,w,h,c] of [[-.63,.44,.24,[.26,.20,.135]],[.04,.42,.17,[.27,.24,.18]],[.57,.34,.28,[.19,.165,.13]]]){
   F.B(x,1.38,0,w,h,.37,c,M.wood);F.B(x,1.38+h,0,w+.025,.04,.397,edge,M.wood);
  }
  const E=frame(-2.72,-.6,2);E.B(0,0,0,1.32,.30,.38,deep);E.B(0,.27,0,1.38,.06,.43,finish);
  for(let j=0;j<3;j++)E.B(-.31+j*.30,.33,0,.22,.09,.25,cloth,M.cloth);
 }
 // Tea room: low round chabudai, a tea service and two worn zabuton, wall-side cabinetry.
 {
  const F=frame(-2.23,.62);
  for(const x of [-.33,.33])for(const z of [-.25,.25]){
   F.B(x,.082,z,.085,.28,.085,deep);F.B(x,.29,z,.12,.045,.12,timber);
  }
  disc(F,0,.34,0,.565,.062,finish,M.wood,18,1,.78);
  lathe(F,0,.33,0,[[.535,0],[.565,.014],[.565,.057]],edge,M.wood,18,1,.78);
  kettle(F,-.12,.404,-.08,[.23,.225,.175]);cup(F,.22,.405,.08);cup(F,-.30,.405,.12,[.28,.30,.26]);
  const E=frame(-2.23,.62);cushion(E,.25,-.72,.53,.46,[.23,.25,.20]);cushion(E,-.15,.68,.55,.46,[.29,.23,.20]);
  const T=frame(-1.38,3.14);cabinet(T,1.38,.34,.75,2);
  // Top returns with a narrow open shelf of displayed bowls.
  T.B(0,.81,.125,1.38,.63,.075,deep);T.B(-.65,.81,0,.07,.63,.33,timber);T.B(.65,.81,0,.07,.63,.33,timber);
  for(const y of [.85,1.15,1.43])T.B(0,y,0,1.38,.042,.36,finish);
  for(let i=0;i<3;i++){bowl(T,-.45+i*.34,.90,-.015,white,.09);cup(T,-.45+i*.34,1.19,.01,[.31,.32,.27])}
  // Old wall clock: octagonal case, face, hands and exposed pendulum.
  const K=frame(-1.5,3.31);K.B(0,1.41,0,.36,.66,.085,deep);
  K.B(0,1.49,-.055,.26,.24,.025,[.075,.078,.069],M.glass);
  K.B(0,1.515,-.078,.022,.16,.016,metal,M.metal);
  for(let i=0;i<16;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8;K.T([0,1.94,-.065],[Math.cos(a)*.18,1.94+Math.sin(a)*.18,-.065],[Math.cos(b)*.18,1.94+Math.sin(b)*.18,-.065],white,M.page)}
  K.B(0,1.93,-.076,.017,.115,.013,deep,M.metal);K.B(.059,1.925,-.079,.118,.016,.012,deep,M.metal);
  for(const [x,y] of [[0,2.09],[0,1.78],[-.15,1.94],[.15,1.94]])K.B(x,y,-.075,.017,.020,.011,deep,M.metal);
 }
 // Kitchen, fitted against the outer wall. Carved wood drawers, an actual sink recess,
 // ceramic crockery, kettle, stove and a cloth hanging from the counter.
 {
  const F=frame(2.61,6.47),B=F.B;
  B(0,.05,0,2.54,.84,.73,deep);
  for(const x of [-.82,0,.82]){drawer(F,x,.13,-.38,.75,.42,timber);drawer(F,x,.57,-.38,.75,.28,finish)}
  for(const x of [-1.20,1.20])B(x,.05,-.38,.075,.86,.045,deep);
  // Counter separated around the sunk-in washing basin.
  B(-.70,.89,0,1.10,.065,.77,edge);B(.89,.89,0,.76,.065,.77,edge);
  B(.19,.89,-.315,.68,.065,.14,metal,M.metal);B(.19,.89,.315,.68,.065,.14,metal,M.metal);
  B(.19,.77,0,.66,.026,.48,[.23,.245,.238],M.metal);
  for(const x of [-.15,.53])B(x,.79,0,.032,.17,.52,metal,M.metal);
  for(const z of [-.237,.237])B(.19,.79,z,.68,.17,.034,metal,M.metal);
  B(.19,.955,.29,.075,.19,.06,metal,M.metal);B(.19,1.12,.17,.068,.043,.29,metal,M.metal);B(.19,1.065,.04,.06,.09,.06,metal,M.metal);
  // Stove and kettle; dark burner rings on cast metal.
  B(-.73,.955,0,.65,.10,.56,[.16,.16,.15],M.metal);disc(F,-.74,1.056,0,.19,.035,black,M.metal);kettle(F,-.74,1.10,0);
  B(.91,.956,.01,.44,.042,.28,[.43,.28,.16],M.wood);
  // Wall-mounted dish shelf, visible plates, bowls and glass doors.
  B(0,1.32,.31,2.43,.91,.08,deep);
  for(const y of [1.31,1.75,2.22]) B(0,y,.07,2.43,.055,.44,finish);
  for(const x of [-1.19,0,1.19])B(x,1.32,.07,.075,.94,.45,deep);
  for(let i=0;i<5;i++){bowl(F,-1.02+i*.21,1.37,.025,ceramic,.083);cup(F,.20+i*.19,1.81,.04,[.35,.33,.27])}
  for(let i=0;i<3;i++)disc(F,.64,1.38+i*.022,.01,.145,.016,white,M.ceramic);
  // One section has dark translucent-looking old glass inset within a wood frame.
  B(-.61,1.39,-.16,1.07,.83,.033,[.17,.20,.185],M.glass);
  for(const x of [-1.16,-.61,-.055])B(x,1.37,-.185,.045,.85,.04,timber);
  for(const y of [1.38,1.80,2.20])B(-.61,y,-.185,1.14,.035,.04,timber);
  B(.99,.60,-.43,.22,.035,.06,metal,M.metal);B(.99,.33,-.46,.20,.286,.036,[.28,.29,.26],M.cloth);
 }
 // Small toilet with cistern, ceramic bowl and hand basin.
 {
  const F=frame(3.96,-.34,2);
  F.B(0,.23,.35,.5,.56,.19,ceramic,M.ceramic);
  F.B(0,.79,.35,.54,.045,.22,white,M.ceramic);
  lathe(F,0,0,0,[[.16,0],[.13,.21],[.24,.36],[.24,.42],[.185,.42],[.15,.27]],ceramic,M.ceramic,14,1,1.27);
  disc(F,0,.268,0,.152,.008,black,M.glass,14,1,1.27);
  const T=frame(3.04,-.66,2);
  T.B(0,0,0,.14,.72,.12,metal,M.metal);T.B(0,.72,0,.59,.13,.41,white,M.ceramic);
  T.B(0,.85,.12,.04,.21,.04,metal,M.metal);T.B(0,1.04,.04,.04,.04,.18,metal,M.metal);
 }
 // Guest tea set and north kitchen dining table.
 for(const [x,z,h,w] of [[-2.25,5.05,.33,1.18],[2.56,4.66,.72,1.35]]){
  const F=frame(x,z);F.B(0,h,0,w,.06,.84,finish);
  for(const a of [-1,1]){
   for(const b of [-1,1])F.B(a*w*.41,.04,b*.33,.08,h,.08,deep);
   if(x<0)cushion(F,a*.89,0);else{F.B(a*.42,.33,-.61,.4,.06,.36,timber);F.B(a*.42,0,-.77,.4,.75,.06,deep)}
   cup(F,a*.26,h+.06,0);
  }
 }
 cabinet(frame(4.04,5.18,1),1.78,.47,1.62);
 // Bedroom: low bedding on tatami and built-in sliding cupboard, space to dash to it.
 function closet(F,w,d,h){
  const B=F.B;B(0,0,0,w,h,d,deep);
  B(0,0,-d/2-.018,w,.095,.095,edge);B(0,h-.12,-d/2-.018,w,.12,.095,edge);
  for(const x of [-w/2+.035,0,w/2-.035])B(x,.095,-d/2-.035,.075,h-.215,.085,deep);
  for(const s of [-1,1]){
   const x=s*w*.25;B(x,.105,-d/2-.032,w*.45,h-.23,.049,timber);
   for(const y of [.19,h-.24])B(x,y,-d/2-.065,w*.43,.05,.02,edge);
   B(x-s*w*.16,1.07,-d/2-.078,.11,.17,.022,black,M.metal);
   B(x-s*w*.16,1.11,-d/2-.09,.065,.095,.012,bronze,M.metal);
  }
 }
 closet(frame(BEDROOM_CUPBOARD.x,BEDROOM_CUPBOARD.z,-1),BEDROOM_CUPBOARD.width,BEDROOM_CUPBOARD.depth,2.58);
 {
  const F=frame(21.79,5.71);
  F.B(0,.085,0,1.53,.064,1.01,[.32,.30,.225],M.cloth);
  F.B(0,.149,0,1.45,.11,.95,[.38,.35,.29],M.cloth);
  F.B(0,.255,.12,1.38,.065,.62,[.27,.255,.24],M.cloth);
  F.B(0,.259,-.315,.65,.115,.27,[.41,.39,.32],M.cloth);
  for(const x of [-.65,.65])F.B(x,.325,.12,.024,.013,.56,edge,M.cloth);
 }
 // Upstairs: old wooden desk / drawers continuously along the opposite wall.
 // Each of the four diaries and the wallet has a matching shared interaction position.
 {
  const {x,z,width,depth,height}=ARCHIVE_DESK,F=frame(x,z,2),B=F.B;
  B(0,.12,.31,width,.56,.09,deep);
  B(0,height-.07,0,width,.073,depth,finish);
  B(0,height-.085,-depth*.48,width+.06,.085,.06,edge);
  for(let i=0;i<6;i++){
   const xx=-width/2+i*width/5;B(xx,.05,0,.09,height-.09,depth*.92,deep);
  }
  for(const p of ARCHIVE_ITEMS){
   const xx=x-p.x;
   drawer(F,xx,.15,-.37,.58,.38,timber);drawer(F,xx,.55,-.37,.58,.10,finish);
   const D=frame(p.x,p.z);
   if(p.i<4){
    book(D,0,height+.012,0,.44,.34,.067,colors[p.i],p.i%2?1:-1);
    D.B(.022,height+.096,.02,.20,.006,.16,[.48,.43,.31],M.page);
    D.B(.19,height+.083,.08,.018,.009,.18,[.36,.23,.15],M.cloth);
   }else{
    D.B(0,height+.013,0,.25,.055,.15,[.115,.075,.05],M.cloth);D.B(0,height+.068,-.009,.25,.014,.12,finish,M.cloth);
    D.B(.08,height+.083,-.009,.035,.012,.045,metal,M.metal);
   }
   // A few loose sheets and an ink vessel, not a random scatter of oversized blocks.
   if(p.i%2===0){D.B(-.42,height+.004,-.08,.25,.011,.24,paper,M.page);D.B(-.39,height+.016,-.04,.18,.008,.16,[.42,.38,.30],M.page)}
   else vase(D,-.42,height+.002,-.17,[.17,.19,.15],.65);
  }
 }
 function bookshelf(F,w,h=2.25,d=.58){
  const B=F.B; B(0,.06,d/2-.04,w,h,.08,deep);
  for(const x of [-w/2+.045,w/2-.045])B(x,.04,0,.09,h+.04,d,timber);
  for(const y of [.09,.64,1.18,1.72,2.25]){
   B(0,y,0,w,.055,d+.03,finish);
   if(y>2.20)continue;
   for(let j=0;j<8;j++){
    const x=-w*.42+j*w*.116,hh=.26+(j%4)*.043,c=colors[(j+Math.round(y*10))%colors.length];
    B(x,y+.056,-.02,w*.09,hh,d*.64,c,M.wood);
    B(x,y+.115,-d*.36,w*.072,.026,.011,paper,M.page);
    B(x,y+.056+hh-.038,-d*.362,w*.066,.013,.013,edge,M.wood);
   }
  }
 }
 bookshelf(frame(22.44,.43,1),1.78);
 bookshelf(frame(23.97,5.38,1),1.74);
 closet(frame(15.99,5.49,-1),2.54,.72,2.59);
 // Folded route map in the gap beside the journals.
 const map=frame(20.63,-.28);
 map.B(0,.839,0,.45,.008,.33,paper,M.page);
 for(let i=0;i<9;i++)map.B(-.16+i*.04,.848,.049*Math.sin(i),.043,.004,.012,[.19,.04,.025],M.page);
 closet(frame(UPSTAIRS_CLOSET.x,UPSTAIRS_CLOSET.z,-1),UPSTAIRS_CLOSET.width,UPSTAIRS_CLOSET.depth,2.65);
 // Unlit ceiling fixtures and pull-cords, small cues of past ordinary use.
 for(const [x,z] of [[0,1.55],[0,4.42],[-2.23,.62],[2.56,4.66],[19.4,1.22],[20,5.62]]){
  const F=frame(x,z);F.B(0,2.67,0,.033,.26,.033,black,M.metal);
  lathe(F,0,2.44,0,[[.055,0],[.205,.10],[.17,.18],[.055,.23]],paper,M.paper,8);
  F.B(0,2.35,0,.035,.09,.035,edge,M.wood);
 }
 // Torn calendar leaves and water-darkened backing boards.
 for(const [x,z,w] of [[-1.05,3.341,.38],[3.83,3.34,.45],[19.37,2.605,.62]]){
  const F=frame(x,z);
  F.B(0,1.23,0,w,.69,.018,deep);
  F.B(0,1.90,-.02,w+.05,.04,.045,bronze,M.metal);
  for(let i=0;i<9;i++){
   const a=w*(i/9-.5),b=a+w/9;
   F.Q([a,1.89,-.012],[b,1.89,-.012],[b,1.37+.094*Math.sin(i+1),-.047],[a,1.37+.094*Math.sin(i),-.047],i===4?ceramic:white,M.page);
  }
  for(let i=0;i<6;i++)F.B(0,1.57+i*.041,-.035,w*.73,.006,.002,finish,M.paper);
 }
 // Old oil bottles and a chipped stack of bowls.
 const counter=frame(2.61,6.47);
 for(let i=0;i<3;i++)lathe(counter,-1.06+i*.18,.956,.19,[[.064,0],[.064,.2+i*.03],[.026,.25+i*.03],[.026,.33+i*.03],[0,.33+i*.03]],i===1?bronze:[.14,.19,.12],M.glass,8);
 for(let i=0;i<4;i++)bowl(counter,.91,.956+i*.039,.09,ceramic,.122);
 // Ragged quilt seam and a trail of oxidized drops across the folded cloth.
 const quilt=frame(21.79,5.71);
 for(let i=0;i<19;i++){
  const x=-.52+i*.052,z=.12+.1*Math.sin(i*.7);
  disc(quilt,x,.321,z,.012+.034*Math.sin(i*3.7)**2,.002,[.16,.033,.019],M.cloth,6,1,.6);
  quilt.T([x,.32,.43],[x+.045,.32,.43],[x+.031,.21+.07*Math.cos(i),.465],ceramic,M.cloth);
 }
}
