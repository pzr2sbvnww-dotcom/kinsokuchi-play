// Local +Z is the gaze, +Y is the surface normal. Same mesh for play and GLB.
const {sin,cos,PI,hypot}=Math;
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const unit=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)};
export function crawlerMesh(id,t,emit){
 const skin=[.57,.48,.43],hair=[.065,.048,.046],blood=[.29,.05,.034],bone=[.72,.65,.5],black=[.023,.012,.011];
 const cloth=[[.16,.15,.18],[.31,.265,.19],[.49,.39,.34]][id],pants=[.14,.155,.175];
 // Tapered elliptical rings with stable winding and baked mottling.
 let seed=100+id;
 function joint([x,y,z],r,c){
  tube([x,y-r,z],[x,y-r*.52,z],r*.1,r*.86,c);
  tube([x,y-r*.52,z],[x,y+r*.48,z],r*.86,r*.91,c);
  tube([x,y+r*.48,z],[x,y+r,z],r*.91,r*.14,c);
 }
 function tube(a,b,r,s,c,ratio=1,n=7){
  const axis=unit(b.map((x,i)=>x-a[i])),u=unit(cross(axis,Math.abs(axis[0])>.92?[0,1,0]:[1,0,0])),v=cross(axis,u);
  const length=hypot(...b.map((x,i)=>x-a[i])),circumference=PI*(r+s),offset=seed*.000000003;
  let prev,next;
  for(let j=0;j<=n;j++){
   const angle=j*2*PI/n,d=u.map((x,k)=>x*cos(angle)+v[k]*sin(angle)*ratio);
   const A=a.map((x,k)=>x+r*d[k]),B=b.map((x,k)=>x+s*d[k]);
   if(j){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const f=seed/4294967296,col=c.map((x,i)=>x*(.78+.27*f)*(f<.14&&c!==hair?(i?.37:.76):1));
    const u0=offset+(j-1)*circumference/n,u1=offset+j*circumference/n;
    emit(prev,A,next,col,u0,0,u1,0,u0,length);
    emit(A,B,next,col,u1,0,u1,length,u0,length);
    emit(a,A,prev,col,u0,r,u1,0,u0,0);emit(b,next,B,col,u0,s,u0,0,u1,0);
   }
   prev=A;next=B;
  }
 }
 const phase=t*5.3+id*2.1,roll=sin(phase)*.054,h=.43+.043*cos(2*phase)+id*.025;
 const neck=[roll,h,.33],hip=[-roll,h+.06,-.34];
 tube(hip,neck,.13,.155,cloth,1.44,12);
 tube(hip,[0,h+.05,-.14],.146,.145,id===2?blood:pants,1.35);
 for(const side of [-1,1]){
  const s=side,p=phase+(s<0?PI:0),lift=Math.max(0,sin(p)),step=cos(p);
  const shoulder=[roll+s*.20,h,.25],elbow=[s*(.59-.1*step),.27+.28*lift,.36+.17*step],hand=[s*.43,.05+.21*lift,.81+.22*step];
  const knee=[s*.48,.57+.14*step,-.23],heel=[s*.39,.072+.19*Math.max(0,-sin(p)),-.72-.21*step];
  joint(shoulder,.115,cloth);joint(knee,.091,id===1?pants:cloth);
  joint(elbow,.078,skin);joint(hand,.038,skin);
  tube(neck,shoulder,.137,.105,cloth);
  tube(shoulder,elbow,.106,id===2?.147:.072,cloth);
  const muscle=elbow.map((x,k)=>x*.61+.39*hand[k]);
  tube(elbow,muscle,.061,.069,skin);
  tube(muscle,hand,.069,.032,skin);
  for(let j=0;j<4;j++){
   const cuff=elbow.map((x,k)=>x*(1-j*.055)+hand[k]*j*.055);
   const hem=elbow.map((x,k)=>x*(.978-j*.055)+hand[k]*(.022+j*.055));
   tube(cuff,hem,.083-j*.002,.082-j*.002,j===3?blood:cloth);
  }
  tube(elbow,elbow.map((x,k)=>x*.8+.2*hand[k]),.079,.067,id===0?bone:blood);
  const palm=[hand[0],hand[1],hand[2]+.113];
  tube(hand,palm,.037,.027,skin,2.35);
  for(let j=-2;j<=2;j++){
   const knuckle=[palm[0]+j*.047,palm[1]+.018,palm[2]+.131-.016*j*j];
   tube([palm[0]+j*.024,palm[1],palm[2]],knuckle,.015,.011,skin,1,5);
   tube(knuckle,[knuckle[0]+j*.013,palm[1]-.046,knuckle[2]+.049],.012,.002,bone,1,5);
  }
  tube(hip,knee,.133,.082,id===1?pants:cloth);
  tube(knee,heel,.082,.038,id===1?pants:skin);
  tube(heel,[heel[0]+s*.083,heel[1]-.036,heel[2]-.15],.048,.03,skin);
  if(id!==1)for(let i=0;i<6;i++)tube([s*.14,h+.12-i*.04,-.25],[s*(.35+i*.014),h+.12-i*.072,-.52-.04*sin(i)],.04,.054,cloth);
  tube([s*.18+roll,h+.066,.25],[roll,h+.14,.01],.023,.015,id===0?bone:id===2?blood:cloth);
 }
 const x=roll+.035*sin(phase*.67),y=h+.021+.065*sin(phase*.6),z=.49;
 tube(neck,[x,y,z],.087,.094,skin);
 tube([x,y-.139,z],[x,y+.08,z],.071,.133,skin,1,13);
 tube([x,y+.08,z],[x,y+.17,z-.023],.14,.074,hair,1,13);
 for(const s of [-1,1]){
  tube([x+s*.047,y+.01,z+.091],[x+s*.047,y+.011,z+.119],.031,.02,black,1.2);
  tube([x+s*.047,y+.01,z+.119],[x+s*.047,y+.01,z+.124],.009,.006,bone);
 }
 tube([x,y-.105,z+.081],[x,y-.034,z+.112],.032,.04,blood);
 tube([x,y-.097,z+.109],[x,y-.04,z+.14],.022,.031,black);
 for(let i=0;i<29;i++){
  const a=i*2.4,b=sin(a),c=cos(a),len=(id===1?.145:.36)+.105*sin(i*13)**2;
  const fringe=c>.67?Math.sign(b||1)*.058:0;
  const mid=[x+.137*b+fringe,y+.051,z+.132*c];
  tube([x+.066*b,y+.165,z+.055*c],mid,.038,.026,hair,1,5);
  tube(mid,[x+.165*b+fringe+.04*sin(pulse(i)),Math.max(.018,y+.08-len),z+.157*c-.056],.027,.003,hair,1,5);
 }
 function pulse(i){return t*4+i*.72}
}
