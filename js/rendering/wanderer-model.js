import {getTuning,tuningGLSL,TUNING_UNIFORMS,bindTuning} from "./stage-tuning.js?v=20261225-v9";
// Phase-2 rig: lofted anatomical surfaces, per-ring skin weights,
// projected color from the game's existing front/rear art. No external models.
// The game still owns position, heading, phase, attacks, and event progression.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const TAU=Math.PI*2;
export const HEAD_SCALE=Object.freeze([1.25,1.20,1.18]);
function mul(a,b){return Array.from({length:9},(_,i)=>{let r=Math.floor(i/3)*3,c=i%3;return a[r]*b[c]+a[r+1]*b[c+3]+a[r+2]*b[c+6]});}
function rot(x,z){let c=Math.cos(x),s=Math.sin(x),a=Math.cos(z),b=Math.sin(z);return [a,-b,0,c*b,c*a,-s,s*b,s*a,c];}
function mv(m,v){return [m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];}
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]);
const norm=v=>{let l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const B=[];
function bone(name,parent,x,y,z){B.push({name,parent,p:[x,y,z]});return B.length-1;}
const hip=bone('hips',-1,0,.86,0),spine=bone('spine',hip,0,1.04,0),neck=bone('neck',spine,0,1.47,0),head=bone('head',neck,0,1.56,0);
const limbs=[];
for(const s of [-1,1]){const arm=bone('upper_arm',spine,s*.207,1.39,0),elbow=bone('forearm',arm,s*.265,1.09,0),hand=bone('hand',elbow,s*.275,.845,0);
 const thigh=bone('thigh',hip,s*.103,.86,0),shin=bone('shin',thigh,s*.105,.48,0),foot=bone('foot',shin,s*.107,.12,0);limbs.push({s,arm,elbow,hand,thigh,shin,foot});}
const verts=[],indices=[];
// Each loft has shaped contours, smooth normals and two texture projections.
// Rings: [y,x,z, radiusX,radiusZ, front center x,front half width,front y,
// rear center x,rear half width,rear y, primaryBone, secondaryBone,blend].
function loft(rings,steps,material,face=false){
 const start=verts.length;
 for(let i=0;i<rings.length;i++){
  const [y,x,z,rx,rz,fx,fw,fy,bx,bw,by,b0,b1=b0,w=0]=rings[i],a=rings[Math.max(0,i-1)],b=rings[Math.min(rings.length-1,i+1)];
  const drx=(b[3]-a[3])/Math.max(.001,b[0]-a[0]),drz=(b[4]-a[4])/Math.max(.001,b[0]-a[0]);
  for(let j=0;j<=steps;j++){
   const t=j/steps*Math.PI*2,sn=Math.sin(t),cs=Math.cos(t);
   let zz=z+cs*rz,xx=x+sn*rx;
   if(face&&cs>.25){
    // Nose, cheekbones, deep eye sockets and recessed mouth are sculpted
    // into the head surface, not separate sphere primitives.
    const f=Math.exp(-Math.pow(sn/.24,2));
    zz+=Math.exp(-Math.pow((y-1.623)/.024,2))*f*.031*cs;
    zz-=Math.exp(-Math.pow((y-1.654)/.018,2))*Math.exp(-Math.pow((Math.abs(sn)-.42)/.23,2))*.014;
    zz-=Math.exp(-Math.pow((y-1.588)/.012,2))*f*.010;
   }
   // Mild asymmetric relief in loose cloth, and finer facial volumes. Keep
   // original artwork/UVs while adding actual geometry rather than stretching a card.
   const textile=material===0||material===3;
   if(textile){
    const fade=Math.sin(Math.PI*i/(rings.length-1));
    const fold=fade*(.0035*Math.sin(t*5+y*24)+.0025*Math.sin(t*9-y*33));
    xx+=sn*fold;zz+=cs*fold;
   }
   if(face&&cs>.15){
    const cheek=Math.exp(-Math.pow((y-1.622)/.019,2))*Math.exp(-Math.pow((Math.abs(sn)-.66)/.23,2));
    const brow=Math.exp(-Math.pow((y-1.674)/.012,2))*Math.exp(-Math.pow((Math.abs(sn)-.40)/.35,2));
    const lips=Math.exp(-Math.pow((y-1.583)/.008,2))*Math.exp(-Math.pow(sn/.36,2));
    zz+=cs*(.007*cheek+.007*brow+.004*lips);
   }
   let n=norm([sn/Math.max(.012,rx),-((sn*sn*drx+cs*cs*drz)/Math.max(.023,(rx+rz)*.5)),cs/Math.max(.012,rz)]);
   let yy=y;
   if(b0===head&&b1===head){
    // Pivot at lower skull, not at ground: larger head, unchanged neck/height of feet.
    xx*=HEAD_SCALE[0];yy=1.56+(y-1.56)*HEAD_SCALE[1];zz*=HEAD_SCALE[2];
    n=norm(n.map((v,j)=>v/HEAD_SCALE[j]));
   }
   verts.push({p:[xx,yy,zz],n,uv:[clamp((fx+sn*fw)/272,.002,.998)/4,clamp(fy/500,.002,.998)/2,clamp((bx-sn*bw)/200,.002,.998)/8,clamp(by/533,.002,.998)],side:cs,material,b0,b1,w});
  }
 }
 const indexStart=indices.length;
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<steps;j++){if(material===2&&i<rings.length-2&&Math.cos((j+.5)/steps*Math.PI*2)>.48)continue;let a=start+i*(steps+1)+j,b=a+steps+1;indices.push(a,b,a+1,a+1,b,b+1);}
 // Area-weighted normals from actual sculpture, blended at thin joins.
 // Match each triangle normal to the rig's original outward direction.
 const sums=Array.from({length:verts.length-start},()=>[0,0,0]);
 for(let i=indexStart;i<indices.length;i+=3){
  const ids=indices.slice(i,i+3),p=verts[ids[0]].p,q=verts[ids[1]].p,r=verts[ids[2]].p;
  const u=sub(q,p),v=sub(r,p),c=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const normal=verts[ids[0]].n,sign=c.reduce((sum,x,j)=>sum+x*normal[j],0)<0?-1:1;
  for(const id of ids)sums[id-start]=sums[id-start].map((x,j)=>x+sign*c[j]);
 }
 for(let i=0;i<rings.length;i++){
  const l=i*(steps+1),r=l+steps;const seam=add(sums[l],sums[r]);sums[l]=seam;sums[r]=seam;
 }
 const blend=face?.68:material===0||material===3?.56:.35;
 for(let j=0;j<sums.length;j++){
  if(Math.hypot(...sums[j])<1e-9)continue;
  const v=verts[start+j],g=norm(sums[j]);v.n=norm(v.n.map((x,k)=>mix(x,g[k],blend)));
 }
}
// Torso is a continuous jacket silhouette with an uneven lower hem, waist,
// ribcage, shoulders, collar and neck. Sleeves overlap its shoulder seam.
loft([
 [.78,0,0,.168,.101,139,42,234,102,50,258,hip], [.83,0,.006,.19,.112,139,48,220,102,59,239,hip],
 [.94,0,0,.183,.112,139,51,198,102,56,217,hip,spine,.15],[1.05,0,0,.184,.112,139,54,164,102,58,187,hip,spine,.77],
 [1.17,0,.006,.193,.12,139,62,134,102,65,155,spine],[1.29,0,.004,.207,.114,139,72,99,102,67,130,spine],
 [1.39,0,0,.211,.098,139,70,76,102,65,112,spine],[1.45,0,0,.135,.082,142,39,68,102,43,104,spine,neck,.32],
 [1.485,0,0,.067,.058,143,20,85,102,25,96,neck]
],24,0);
loft([[1.455,0,0,.061,.048,143,17,86,102,17,98,neck],[1.53,0,0,.052,.047,143,15,74,102,19,90,neck,head,.35],[1.555,0,0,.057,.052,144,16,73,102,19,87,head]],18,1);
loft([
 [1.545,0,.011,.025,.035,144,9,82,102,10,105,head],
 [1.562,0,.009,.046,.054,144,18,74,102,17,94,head],
 [1.585,0,.006,.056,.062,143,21,66,102,24,88,head],
 [1.607,0,0,.062,.066,143,22,56,102,26,80,head],
 [1.629,0,0,.071,.070,143,25,46,102,32,72,head],
 [1.65,0,0,.075,.075,143,26,38,102,34,62,head],
 [1.677,0,0,.078,.079,143,28,29,102,35,51,head],
 [1.707,0,-.005,.077,.078,143,29,18,102,35,44,head],
 [1.734,0,-.007,.054,.055,143,22,10,102,25,39,head],
 [1.754,0,-.007,.004,.005,143,3,5,102,3,37,head]
],40,1,true);
// Uneven hair shell along temples/back, same scalp art, with lower tips.
loft([[1.49,0,-.019,.069,.038,143,30,78,102,34,106,head],[1.55,0,-.022,.085,.074,143,33,69,102,38,92,head],[1.62,0,-.018,.086,.083,143,34,48,102,39,73,head],[1.70,0,-.012,.083,.083,143,32,21,102,38,46,head],[1.758,0,-.007,.002,.003,143,2,4,102,3,37,head]],32,2);
for(const {s,arm,elbow,hand,thigh,shin,foot} of limbs){
 const L=s<0,fx=L?85:196,bx=L?38:166;
 loft([[1.075,s*.265,0,.060,.065,fx,23,192,bx,22,230,elbow,arm,.5],[1.14,s*.256,0,.075,.070,fx,25,172,bx,25,206,arm,elbow,.25],[1.27,s*.23,0,.080,.079,fx,29,122,bx,26,165,arm],[1.385,s*.201,0,.082,.080,L?88:193,26,84,L?49:151,25,120,arm],[1.42,s*.184,0,.037,.044,L?101:181,15,79,L?60:140,17,112,arm]],20,0);
 loft([[.823,s*.275,0,.034,.032,L?72:208,11,250,bx,12,300,hand],[.87,s*.274,0,.039,.035,L?71:209,12,239,bx,13,281,hand,elbow,.3],[.97,s*.271,0,.046,.042,L?70:210,13,222,bx,14,259,elbow],[1.09,s*.265,0,.052,.047,L?72:209,15,197,bx,16,231,elbow,arm,.5]],16,1);
 loft([[.745,s*.28,.004,.034,.020,L?77:203,10,279,bx,10,315,hand],[.79,s*.278,0,.044,.028,L?76:205,14,267,bx,14,305,hand],[.84,s*.275,0,.037,.028,L?73:208,11,249,bx,12,290,hand]],16,1);
 // Tapered finger meshes, distinct articulated silhouette, not cylinders.
 for(let k=0;k<4;k++){const x=s*.28+(k-1.5)*.016,len=.068-.008*Math.abs(k-1.3);
  loft([[.745-len,x,.022,.005,.006,L?78:204,3,283,bx,3,317,hand],[.72,x,.016,.007,.007,L?78:204,4,276,bx,4,310,hand],[.759,x,0,.009,.010,L?76:205,4,267,bx,4,303,hand]],8,1);}
 // Opposable thumb rests diagonally inside the open reaching hand.
 const tx=s*.247;
 loft([[.735,tx-s*.014,.025,.006,.008,L?66:210,4,275,bx,4,312,hand],
       [.761,tx-s*.008,.018,.011,.011,L?68:211,5,269,bx,5,307,hand],
       [.801,tx,.005,.014,.014,L?69:211,6,258,bx,5,299,hand]],10,1);
 const lx=L?108:163,rx=L?65:133;
 loft([[.095,s*.107,0,.061,.064,lx,20,435,rx,22,471,foot,shin,.55],[.17,s*.107,0,.064,.068,lx,22,420,rx,22,453,shin],[.28,s*.105,0,.071,.078,lx,24,380,rx,24,418,shin],[.45,s*.105,.006,.081,.081,lx,26,330,rx,26,374,shin,thigh,.45],[.56,s*.105,0,.088,.084,lx,28,306,rx,29,338,thigh,shin,.20],[.72,s*.103,0,.099,.094,lx,36,263,rx,30,290,thigh],[.88,s*.091,0,.101,.109,lx,38,220,rx,32,247,thigh,hip,.45]],24,3);
 loft([[.018,s*.107,.035,.065,.113,lx,20,481,rx,19,498,foot],[.055,s*.107,.035,.069,.12,lx,22,471,rx,20,493,foot],[.105,s*.107,.017,.063,.088,lx,20,449,rx,20,478,foot],[.14,s*.107,0,.052,.058,lx,17,440,rx,17,466,foot,shin,.25]],20,4);
}
export const RIG_INFO=Object.freeze({bones:B.length,vertices:verts.length,triangles:indices.length/3});
// Phase remains owned by gameplay. Only its visual mapping changes.
// 14/16 phase units per second maps to ~3.8/4.3 footfalls per second.
const frac=v=>v-Math.floor(v);
function mix(a,b,t){return a+(b-a)*t;}
export function runGait(phase){
 const cycle=frac(phase*.86/TAU),step=frac(cycle*2),stance=.40;
 const planted=step<stance*2;
 const q=planted?step/(stance*2):(step-stance*2)/(1-stance*2);
 const hipY=planted?.702+.052*Math.sin(Math.PI*q):.702+.087*4*q*(1-q);
 return {cycle,hipY,planted,feet:[0,.5].map(offset=>{
  const f=frac(cycle+offset),contact=f<stance;
  if(contact){const u=f/stance;return {contact,z:mix(.423,-.423,u),y:.12,pitch:.09*Math.sin(Math.PI*2*u)};}
  const u=(f-stance)/(1-stance),u2=u*u,u3=u2*u;
  const z=(2*u3-3*u2+1)*(-.423)+(u3-2*u2+u)*(-.42)+(-2*u3+3*u2)*.423+(u3-u2)*(-.42);
  return {contact,z,y:.12+Math.pow(Math.sin(Math.PI*u),1.05)*(.30+.08*Math.cos(Math.PI*u)),pitch:mix(.42,-.08,u)*Math.sin(Math.PI*u)};
 })};
}
// Solve the sagittal leg chain towards a planted/swing ankle target.
// Knee always bends backwards relative to the thigh; ankle counter-rotates.
function legIK(y,z){
 const upper=.38,lower=.36,d=clamp(Math.hypot(y,z),.025,upper+lower-.001);
 const thigh=Math.atan2(-z,-y)-Math.acos(clamp((upper*upper+d*d-lower*lower)/(2*upper*d),-1,1));
 const knee=Math.acos(clamp((d*d-upper*upper-lower*lower)/(2*upper*lower),-1,1));
 return {thigh,knee};
}
function pose(mode,phase,swayAmount=1){
 const moving=mode!==1,run=mode===2,gait=run?runGait(phase):null,t=run?gait.cycle*TAU:phase*1.28;
 const angles=B.map(()=>[0,0]);
 const bob=run?gait.hipY-.86:moving?.016*(1-Math.cos(t*2)):0;
 const sway=run?.034*Math.sin(t):moving?.009*Math.sin(t):0;
 // Big torso lurch, not an arm-pumping sprint: pelvis follows the rhythm,
 // chest leans and rolls, neck stabilises the enlarged head.
 angles[hip]=[run?.035*Math.sin(2*t):0,run?.036*Math.sin(t):0];
 angles[spine]=[run?.29+.09*Math.cos(t*2):.075,run?.115*Math.sin(t+.22)*swayAmount:moving?.045*Math.sin(t):.02];
 angles[neck]=[run?-.16-.05*Math.cos(t*2):-.02,run?-.048*Math.sin(t+.02)*swayAmount:0];
 angles[head]=[run?.018*Math.sin(t*2):.035,run?-.025*Math.sin(t-.3)*swayAmount:moving?.035*Math.sin(t*.5):.02];
 for(let j=0;j<limbs.length;j++){
  const {s,arm,elbow,hand,thigh,shin,foot}=limbs[j],u=t+(s>0?Math.PI:0),swing=moving?Math.sin(u):0;
  if(run){
   const target=gait.feet[j],ik=legIK(target.y-gait.hipY,target.z);
   angles[thigh]=[ik.thigh-angles[hip][0],s*.018];
   angles[shin]=[ik.knee,0];
   angles[foot]=[-ik.thigh-ik.knee+target.pitch,0];
   // Two arms held out toward the victim. Tiny common reach pulses replace
   // opposite-phase arm pumping; elbows and fingers remain slightly bent.
   angles[arm]=[-1.55+.055*Math.cos(t*2)+s*.035,s*.04];
   angles[elbow]=[-.23+.035*Math.sin(t*2),0];angles[hand]=[-.09,0];
  }else{
   angles[thigh]=[-swing*.39,s*.025];angles[shin]=[moving?Math.max(0,-swing)*.57:.06,0];
   angles[foot]=[-angles[thigh][0]-angles[shin][0]+(moving?.09*Math.cos(u):0),0];
   angles[arm]=[swing*.28,s*.085];angles[elbow]=[-.08-Math.max(0,swing)*.22,0];angles[hand]=[-.06,0];
  }
 }
 const matrices=[];
 for(let i=0;i<B.length;i++){
  const b=B[i],local=rot(...angles[i]),parent=matrices[b.parent];
  matrices.push(parent?{r:mul(parent.r,local),p:add(parent.p,mv(parent.r,sub(b.p,B[b.parent].p)))}:{r:local,p:add(b.p,[sway,bob,0])});
 }
 return matrices;
}
export function sampleWandererPose(mode,phase){
 const m=pose(mode,phase);
 return {hip:m[hip].p,head:m[head].p,shoulders:limbs.map(l=>m[l.arm].p),hands:limbs.map(l=>m[l.hand].p),knees:limbs.map(l=>m[l.shin].p),ankles:limbs.map(l=>m[l.foot].p)};
}
function skinned(mode,phase,swayAmount){
 const m=pose(mode,phase,swayAmount),out=verts.map(v=>{
  const a=m[v.b0],b=m[v.b1],pa=add(a.p,mv(a.r,sub(v.p,B[v.b0].p))),pb=add(b.p,mv(b.r,sub(v.p,B[v.b1].p)));
  const na=mv(a.r,v.n),nb=mv(b.r,v.n);return {p:pa.map((x,i)=>x*(1-v.w)+pb[i]*v.w),n:norm(na.map((x,i)=>x*(1-v.w)+nb[i]*v.w)),v};
 });
 return out;
}
export function createWandererModel(renderer){
 const {gl,shader}=renderer;
 if(typeof gl.getParameter(gl.MAX_VERTEX_ATTRIBS)!=='number')return null;
 let p,buf,attrs={},u={};
 try{
  p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,`
attribute vec3 p,n;attribute vec4 uv;attribute vec2 style;
uniform vec3 eye,origin;uniform float yaw,pitch,aspect,heading;
varying vec3 N,W;varying vec4 UV;varying vec2 S;
void main(){float c=cos(heading),s=sin(heading);vec3 w=origin+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);N=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);W=w;UV=uv;S=style;vec3 d=w-eye;float cs=cos(yaw),sn=sin(yaw),cp=cos(pitch),sp=sin(pitch);vec3 v=vec3(d.x*cs-d.z*sn,d.y,d.x*sn+d.z*cs);v=vec3(v.x,v.y*cp-v.z*sp,v.z*cp+v.y*sp);gl_Position=vec4(v.x*1.28/aspect,v.y*1.28,1.0002*v.z-.12,v.z);}
`));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,`
precision highp float;
varying vec3 N,W;varying vec4 UV;varying vec2 S;uniform sampler2D front,rear;uniform vec3 eye,forward;uniform float lamp,red;
${tuningGLSL}
void main(){
 vec4 a=texture2D(front,UV.xy),b=texture2D(rear,UV.zw);
 float mat=S.y;vec3 fallback=mat<.5?vec3(.26,.22,.19):mat<1.5?vec3(.39,.33,.27):mat<2.5?vec3(.15,.135,.12):mat<3.5?vec3(.24,.25,.23):vec3(.17,.16,.14);
 float f=smoothstep(-.35,.35,S.x);
 vec3 color=mix(mix(fallback,b.rgb,smoothstep(.45,.95,b.a)),mix(fallback,a.rgb,smoothstep(.45,.95,a.a)),f);
 if(mat>1.5&&mat<2.5&&S.x>.28)color=mix(color,vec3(.16,.145,.13),.7);
 if(mat>.5&&mat<1.5&&S.x<-.2)color=mix(color,vec3(.25,.22,.18),.55);
 vec3 d=W-eye,v=-normalize(d),n=normalize(N);if(dot(n,v)<0.)n=-n;
 float dist=length(d),cone=smoothstep(.80,.965,ksFacing(dot(normalize(d),forward))),fall=lamp*ksBrightness*cone/(1.+ksReachDistance(dist)*ksReachDistance(dist)*.041);
 float nl=max(0.,dot(n,v)),moon=max(0.,dot(n,normalize(vec3(-.45,.82,.25))));
 // Material-dependent micro-surface from local UVs (no sliding world noise).
 float skin=step(.5,mat)*(1.-step(1.5,mat)),hair=step(1.5,mat)*(1.-step(2.5,mat)),denim=step(2.5,mat)*(1.-step(3.5,mat)),shoe=step(3.5,mat);
 vec2 detail=mix(UV.zw*vec2(1600.,533.),UV.xy*vec2(1088.,1000.),f);
 float nearDetail=1.-smoothstep(4.,12.,dist);
 float yarn=sin(detail.x*3.4+detail.y*.7)*sin(detail.y*3.2-detail.x*.6);
 float pores=sin(detail.x*2.2+sin(detail.y*1.7))*sin(detail.y*2.1);
 float strands=sin(detail.x*3.2+sin(detail.y*.12)*1.5);
 float micro=mix(yarn,pores,skin);micro=mix(micro,strands,hair);
 color*=1.+micro*nearDetail*mix(.075,.035,skin);
 float rough=mix(.88,.62,skin);rough=mix(rough,.78,denim);rough=mix(rough,.55,shoe);rough=mix(rough,.83,hair);
 rough=clamp(rough+micro*.055*nearDetail,.40,.96);
 vec3 tangent=normalize(cross(abs(n.y)>.95?vec3(1.,0.,0.):vec3(0.,1.,0.),n));
 vec3 bitangent=cross(n,tangent);
 n=normalize(n+(tangent*micro+bitangent*sin(detail.y*2.0+detail.x*.4))*.035*nearDetail);
 nl=max(0.,dot(n,v));moon=max(0.,dot(n,normalize(vec3(-.45,.82,.25))));
 float a2=pow(rough,4.),den=nl*nl*(a2-1.)+1.;
 float spec=.04*a2/(3.14159*max(.02,den*den))*nl*.25;
 vec3 skinScatter=vec3(.048,.025,.017)*skin*fall*(1.-nl)*nl;
 vec3 base=pow(color,vec3(2.2));vec3 amb=mix(vec3(.16,.23,.32),vec3(.26,.11,.11),red);
 vec3 lit=base*(amb*(.45+moon*.55)+vec3(1.35,1.16,.91)*fall*(.24+.76*nl))+spec*fall+skinScatter;
 vec3 result=pow(lit/(1.+lit*.4),vec3(.4545));
 float fog=1.-exp(-max(0.,dist-20.)*.021);
 gl_FragColor=vec4(mix(result,mix(vec3(.047,.066,.086),vec3(.077,.025,.031),red),fog),1.);
}
`));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  buf=gl.createBuffer();for(const n of ['p','n','uv','style'])attrs[n]=gl.getAttribLocation(p,n);
  for(const n of ['eye','origin','yaw','pitch','aspect','heading','forward','lamp','red','front','rear',...TUNING_UNIFORMS])u[n]=gl.getUniformLocation(p,n);
 }catch(e){console.warn('3D wanderer unavailable; retaining original art',e);return null;}
 const data=new Float32Array(indices.length*12);
 let lastKey='';
 function prepare(mode,phase){
  // Cache skinning while stationary; only bone transforms change in motion.
  const sway=mode===2?getTuning().sway:1;const key=mode+':'+(mode===1?'idle':phase.toFixed(3))+':'+sway;
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  if(key!==lastKey){
   const out=skinned(mode,phase,sway);
   // Correct sole penetration only; airborne running poses retain vertical lift.
   let min=0;for(const q of out)if(q.v.material===4)min=Math.min(min,q.p[1]-.018);
   let i=0;for(const idx of indices){const q=out[idx];data.set([q.p[0],q.p[1]-min,q.p[2],...q.n,...q.v.uv,q.v.side,q.v.material],i);i+=12;}
   gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);lastKey=key;
  }
  return {buf,count:indices.length,stride:48};
 }
 function draw({x,z,heading,mode,phase,player,eye,red,front,rear}){
 prepare(mode,phase);
 gl.useProgram(p);for(let i=0;i<gl.getParameter(gl.MAX_VERTEX_ATTRIBS);i++)gl.disableVertexAttribArray(i);
  for(const [n,sz,off] of [['p',3,0],['n',3,3],['uv',4,6],['style',2,10]]){gl.enableVertexAttribArray(attrs[n]);gl.vertexAttribPointer(attrs[n],sz,gl.FLOAT,false,48,off*4);}
  gl.uniform3f(u.eye,...eye);gl.uniform3f(u.origin,x,0,z);gl.uniform1f(u.heading,heading);
  gl.uniform1f(u.yaw,player.yaw);gl.uniform1f(u.pitch,player.pitch);gl.uniform1f(u.aspect,renderer.c.width/renderer.c.height);
  gl.uniform3f(u.forward,Math.sin(player.yaw)*Math.cos(player.pitch),Math.sin(player.pitch),Math.cos(player.yaw)*Math.cos(player.pitch));
  bindTuning(gl,u);gl.uniform1f(u.lamp,player.lamp?1:0);gl.uniform1f(u.red,red);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,front);gl.uniform1i(u.front,0);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,rear);gl.uniform1i(u.rear,1);gl.activeTexture(gl.TEXTURE0);
  gl.drawArrays(gl.TRIANGLES,0,indices.length);
 }
 return {draw,prepare};
}
