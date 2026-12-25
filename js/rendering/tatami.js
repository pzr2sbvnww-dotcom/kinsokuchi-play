// +Z faces the victim, +Y points away from the floor, wall or ceiling.
const {sin,cos,PI,hypot,sqrt}=Math;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
const unit=v=>{const l=hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l]};
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const mix=(a,b,t)=>add(a,sub(b,a),t);
// Two-bone solve keeps hands on the surface and the elbow on the outside.
function hinge(a,b,pole,length){
 const axis=unit(sub(b,a)),mid=mix(a,b,.5);
 const bend=unit(cross(cross(axis,pole),axis));
 return add(mid,bend,sqrt(Math.max(0,length*length-hypot(...sub(mid,a))**2)));
}
export function crawlerPose(id,t){
 const phase=t*(4.7+id*.23)+id*2.14+.44*sin(t*2.63+id)+.18*sin(t*5.14-id);
 const roll=.048*sin(phase)+.021*cos(phase*.391);
 const h=.39+id*.023+.032*sin(phase*2)+.025*sin(phase*.37);
 const neck=[roll,h,.305],hip=[-.68*roll,h+.055+.043*sin(phase-.6),-.308];
 const limbs=[-1,1].map(s=>{
  const a=phase+(s<0?PI:0)+.32*sin(t*3.1+s*id+2*s);
  const b=a+PI+.53*sin(t*1.79+id+s)+.14*cos(t*3.7);
  // Short reaching stroke, lingering planted stroke. Independent toe release.
  const lift=Math.max(0,sin(a))**2,kick=Math.max(0,sin(b))**2;
  const shoulder=add(neck,[s*.185,s*.045*cos(a*s),-.052+.048*cos(a)]);
  const pelvis=add(hip,[s*.099,.012*s*sin(phase),.037*cos(b)]);
  const hand=[s*(.372+.064*cos(a+.73)+.036*sin(t*3.45)),.048+.164*lift,.717-.23*cos(a)];
  const heel=[s*(.35+.07*cos(b)),.066+.14*kick,-.736+.205*cos(b)];
  const elbow=hinge(shoulder,hand,[s,.32+.43*lift,-.5],.462);
  const knee=hinge(pelvis,heel,[s,.77+.18*sin(b),.61],.476);
  return {s,a,b,shoulder,elbow,hand,pelvis,knee,heel,lift,kick};
 });
 const head=[roll+.06*sin(phase*.41),h+.014+.065*cos(phase*.65),.49+.022*sin(phase*.45)];
 return {phase,neck,hip,head,limbs};
}
const circles=new Map();
function circle(n){
 if(!circles.has(n))circles.set(n,Array.from({length:n},(_,i)=>[cos(i*2*PI/n),sin(i*2*PI/n)]));
 return circles.get(n);
}
export function crawlerMesh(id,t,emit){
 const {neck,hip,head,phase,limbs}=crawlerPose(id,t);
 const skin=[.52,.435,.404],hair=[.057,.043,.04],blood=[.245,.042,.031],bone=[.665,.56,.429],black=[.022,.009,.008];
 const cloth=[[.235,.227,.252],[.363,.30,.231],[.414,.283,.245]][id],pants=[.118,.149,.181];
 const trim=id===0?[.56,.504,.424]:id===1?[.23,.198,.156]:[.247,.075,.063];
 let seed=.06+id;
 // Continuous UV and interpolated normals across adjacent rings. No interior caps.
 function form(a,b,profile,col,ratio=1,n=9,ref=[1,0,0]){
  const axis=unit(sub(b,a)),v=unit(cross(axis,ref)),u=cross(v,axis);
  const length=hypot(...sub(b,a)),material=col===skin?51:col===cloth||col===trim?52:col===pants?53:col===hair?54:55;
  const circumference=PI*2*Math.max(...profile.map(r=>r[1])),cs=circle(n);
  let prev,prevV;
  seed+=.273;
  for(let i=0;i<profile.length;i++){
   const [fraction,r]=profile[i],center=mix(a,b,fraction);
   const lo=profile[Math.max(0,i-1)],hi=profile[Math.min(profile.length-1,i+1)];
   const slope=(lo[1]-hi[1])/Math.max(.001,length*(hi[0]-lo[0]));
   const row=[],vv=fraction*length;
   for(let j=0;j<n;j++){
    const [x,y]=cs[j],point=add(add(center,u,x*r),v,y*r*ratio);
    const norm=unit(add(add([u[0]*x,u[1]*x,u[2]*x],v,y/ratio),axis,slope));
    row.push({point,norm});
   }
   if(prev)for(let j=0;j<n;j++){
    const k=(j+1)%n,A=prev[j],B=prev[k],C=row[j],D=row[k];
    const l=seed+j*circumference/n,r=l+circumference/n;
    emit(A.point,B.point,C.point,col,l,prevV,r,prevV,l,vv,material,A.norm,B.norm,C.norm);
    emit(B.point,D.point,C.point,col,r,prevV,r,vv,l,vv,material,B.norm,D.norm,C.norm);
   }
   prev=row;prevV=vv;
  }
 }
 const taper=(a,b,r,s,col,ratio=1,n=7)=>form(a,b,[[0,r],[1,s]],col,ratio,n);
 const ball=(c,w,h,d,col,n=9)=>form(add(c,[0,-h,0]),add(c,[0,h,0]),[[0,.001],[.19,w*.8],[.51,w],[.81,w*.78],[1,.001]],col,d/w,n);
 form(hip,neck,[[0,.105],[.12,.165],[.28,.149],[.39,.143],[.55,.158],[.75,.189],[.88,.205],[1,.10]],cloth,.74,15);
 ball(hip,.174,.12,.147,id===1?pants:cloth);
 for(const {s,a,b,shoulder,elbow,hand,pelvis,knee,heel,lift,kick} of limbs){
  const leg=id===1?pants:cloth;
  ball(shoulder,.119,.113,.127,cloth);
  form(shoulder,elbow,[[0,.112],[.26,.105],[.43,.097],[.49,.106],[.57,.092],[.71,.096],[.87,.082],[1,.077]],cloth,id===2?1.33:1,10,[0,1,0]);
  ball(elbow,.08,.076,.08,cloth);
  form(elbow,hand,[[0,.066],[.16,.073],[.35,.067],[.75,.043],[.95,.033],[1,.038]],skin,.91,10);
  const cuff=id===2?.48:.19;
  form(elbow,hand,[[0,.082],[cuff*.6,.085],[cuff*.74,.091],[cuff,.082]],cloth,id===2?1.48:1);
  taper(mix(elbow,hand,cuff-.055),mix(elbow,hand,cuff+.01),.086,.084,trim,id===2?1.49:1);
  ball(add(hand,[0,-.005,.05]),.063,.035,.093,skin);
  for(let j=-2;j<=2;j++){
   const thumb=j===-2*s,base=add(hand,[j*.024,0,thumb?.045:.104]);
   const curl=.035*lift*(1+sin(a+j*.41)),spread=.018*j;
   const knuckle=add(base,[spread,.004+curl,thumb?.041:.087-.007*j*j]);
   const nail=add(knuckle,[spread*.65,-.028-curl*.7,.046]);
   taper(base,knuckle,.016,.011,skin,1,5);taper(knuckle,nail,.012,.008,skin,1,5);
   taper(nail,add(nail,[0,-.011,.026]),.008,.001,bone,1,5);
  }
  form(pelvis,knee,[[0,.126],[.26,.128],[.51,.113],[.66,.12],[.81,.097],[1,.081]],leg,1,10,[0,0,1]);
  ball(knee,.09,.099,.091,id===1?pants:skin);
  form(knee,heel,[[0,.08],[.15,.076],[.31,.083],[.56,.066],[.86,.044],[1,.04]],id===1?pants:skin,1,9);
  if(id!==1){
   form(pelvis,knee,[[0,.141],[.37,.149],[.65,.159],[.74,.151],[.79,.163]],cloth,1.12,12,[0,0,1]);
   taper(mix(pelvis,knee,.75),mix(pelvis,knee,.81),.162,.164,trim,1.13,11);
  }else taper(mix(knee,heel,.84),mix(knee,heel,.94),.061,.058,pants);
  const toes=add(heel,[.061*s,-.034,-.16]);
  form(heel,toes,[[0,.04],[.28,.05],[.6,.043],[1,.055]],skin,.58);
  for(let i=-2;i<=2;i++)taper(add(toes,[i*.019,0,0]),add(toes,[i*.022,-.012+.019*kick,-.056+.004*i]),.012,.007,skin,1,5);
  taper(add(shoulder,[0,.105,0]),add(neck,[0,.149,-.20]),.018,.023,trim);
 }
 const [x,y,z]=head,tilt=.21*sin(phase*.38+id)+.09*sin(t*4.25);
 const face=(i,j,k)=>[x+i*cos(tilt)-j*sin(tilt),y+j*cos(tilt)+i*sin(tilt),z+k];
 taper(neck,head,.094,.076,skin);
 form(face(0,-.152,.03),face(0,.147,-.025),[[0,.021],[.12,.073],[.32,.102],[.55,.119],[.8,.118],[1,.046]],skin,1.04,16);
 ball(face(0,.087,-.043),.139,.10,.13,hair,14);
 for(const s of [-1,1]){
  ball(face(s*.048,.003,.109),.035,.022,.014,black);
  ball(face(s*.049,.008,.124),.004,.004,.003,bone,5);
  taper(face(s*.031,.03,.109),face(s*.091,.022,.073),.012,.007,skin);
 }
 taper(face(0,.014,.106),face(0,-.043,.144),.014,.019,skin);
 ball(face(0,-.089,.111),.039,.048,.017,blood);
 ball(face(0,-.09,.122),.032,.042,.013,black);
 for(let i=0;i<28;i++){
  const a=i*2.4,b=sin(a),c=cos(a),len=(id===1?.144:.358)+.098*sin(i*13)**2;
  const fringe=c>.60?Math.sign(b||1)*.074:0;
  const mid=face(.13*b+fringe,.054,.12*c-.021);
  taper(face(.055*b,.167,.043*c-.048),mid,.036,.026,hair,.88,5);
  const tip=face(.166*b+fringe+.037*sin(t*4+i*.71),.083-len,.169*c-.072);
  tip[1]=Math.max(.018,tip[1]);taper(mid,tip,.031,.001,hair,.54,5);
 }
}
