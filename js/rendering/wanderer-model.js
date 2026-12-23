// Original phase-1 rig: lofted anatomical surfaces, per-ring skin weights,
// projected color from the game's existing front/rear art. No external models.
// The game still owns position, heading, phase, attacks, and event progression.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const I=[1,0,0,0,1,0,0,0,1];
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
   const n=norm([sn/Math.max(.012,rx),-((sn*sn*drx+cs*cs*drz)/Math.max(.023,(rx+rz)*.5)),cs/Math.max(.012,rz)]);
   verts.push({p:[xx,y,zz],n,uv:[clamp((fx+sn*fw)/272,.002,.998)/4,clamp(fy/500,.002,.998)/2,clamp((bx-sn*bw)/200,.002,.998)/8,clamp(by/533,.002,.998)],side:cs,material,b0,b1,w});
  }
 }
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<steps;j++){if(material===2&&i<rings.length-2&&Math.cos((j+.5)/steps*Math.PI*2)>.48)continue;let a=start+i*(steps+1)+j,b=a+steps+1;indices.push(a,b,a+1,a+1,b,b+1);}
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
 const lx=L?108:163,rx=L?65:133;
 loft([[.095,s*.107,0,.061,.064,lx,20,435,rx,22,471,foot,shin,.55],[.17,s*.107,0,.064,.068,lx,22,420,rx,22,453,shin],[.28,s*.105,0,.071,.078,lx,24,380,rx,24,418,shin],[.45,s*.105,.006,.081,.081,lx,26,330,rx,26,374,shin,thigh,.45],[.56,s*.105,0,.088,.084,lx,28,306,rx,29,338,thigh,shin,.20],[.72,s*.103,0,.099,.094,lx,36,263,rx,30,290,thigh],[.88,s*.091,0,.101,.109,lx,38,220,rx,32,247,thigh,hip,.45]],24,3);
 loft([[.018,s*.107,.035,.065,.113,lx,20,481,rx,19,498,foot],[.055,s*.107,.035,.069,.12,lx,22,471,rx,20,493,foot],[.105,s*.107,.017,.063,.088,lx,20,449,rx,20,478,foot],[.14,s*.107,0,.052,.058,lx,17,440,rx,17,466,foot,shin,.25]],20,4);
}
export const RIG_INFO=Object.freeze({bones:B.length,vertices:verts.length,triangles:indices.length/3});
function pose(mode,phase){
 const t=phase*1.28,moving=mode!==1,run=mode===2,angles=B.map(()=>[0,0]);
 const bob=moving?(run?.034:.016)*(1-Math.cos(t*2)):0;
 angles[spine]=[run?.27:.075,moving?.045*Math.sin(t):.02];
 angles[neck]=[run?-.14:-.02,0];angles[head]=[.035,moving?.035*Math.sin(t*.5):.02];
 for(const {s,arm,elbow,hand,thigh,shin,foot} of limbs){
  const u=t+(s>0?Math.PI:0),swing=moving?Math.sin(u):0;
  angles[thigh]=[-swing*(run?.76:.39),s*.025];
  angles[shin]=[moving?Math.max(0,-swing)*(run?1.12:.57):.06,0];
  angles[foot]=[-angles[thigh][0]-angles[shin][0]+(moving?.09*Math.cos(u):0),0];
  angles[arm]=[run?-1.05+swing*.18:swing*.28,s*.085];
  angles[elbow]=[run?-.39:-.08-Math.max(0,swing)*.22,0];angles[hand]=[-.06,0];
 }
 const matrices=[];
 for(let i=0;i<B.length;i++){
  const b=B[i],local=rot(...angles[i]),parent=matrices[b.parent];
  matrices.push(parent?{r:mul(parent.r,local),p:add(parent.p,mv(parent.r,sub(b.p,B[b.parent].p)))}:{r:local,p:add(b.p,[0,bob,0])});
 }
 return matrices;
}
function skinned(mode,phase){
 const m=pose(mode,phase),out=verts.map(v=>{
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
void main(){
 vec4 a=texture2D(front,UV.xy),b=texture2D(rear,UV.zw);
 float mat=S.y;vec3 fallback=mat<.5?vec3(.26,.22,.19):mat<1.5?vec3(.39,.33,.27):mat<2.5?vec3(.15,.135,.12):mat<3.5?vec3(.24,.25,.23):vec3(.17,.16,.14);
 float f=smoothstep(-.35,.35,S.x);
 vec3 color=mix(mix(fallback,b.rgb,smoothstep(.45,.95,b.a)),mix(fallback,a.rgb,smoothstep(.45,.95,a.a)),f);
 if(mat>1.5&&mat<2.5&&S.x>.28)color=mix(color,vec3(.16,.145,.13),.7);
 if(mat>.5&&mat<1.5&&S.x<-.2)color=mix(color,vec3(.25,.22,.18),.55);
 vec3 d=W-eye,v=-normalize(d),n=normalize(N);if(dot(n,v)<0.)n=-n;
 float dist=length(d),cone=smoothstep(.80,.965,dot(normalize(d),forward)),fall=lamp*cone/(1.+dist*dist*.041);
 float nl=max(0.,dot(n,v)),moon=max(0.,dot(n,normalize(vec3(-.45,.82,.25))));
 float rough=mat>.5&&mat<1.5?.64:.88,spec=pow(nl,mix(50.,9.,rough))*(mat>.5&&mat<1.5?.035:.014);
 vec3 base=pow(color,vec3(2.2));vec3 amb=mix(vec3(.16,.23,.32),vec3(.26,.11,.11),red);
 vec3 lit=base*(amb*(.45+moon*.55)+vec3(1.35,1.16,.91)*fall*(.24+.76*nl))+spec*fall;
 vec3 result=pow(lit/(1.+lit*.4),vec3(.4545));
 float fog=1.-exp(-max(0.,dist-20.)*.021);
 gl_FragColor=vec4(mix(result,mix(vec3(.047,.066,.086),vec3(.077,.025,.031),red),fog),1.);
}
`));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  buf=gl.createBuffer();for(const n of ['p','n','uv','style'])attrs[n]=gl.getAttribLocation(p,n);
  for(const n of ['eye','origin','yaw','pitch','aspect','heading','forward','lamp','red','front','rear'])u[n]=gl.getUniformLocation(p,n);
 }catch(e){console.warn('3D wanderer unavailable; retaining original art',e);return null;}
 const data=new Float32Array(indices.length*12);
 let lastKey='';
 function prepare(mode,phase){
  // Cache skinning while stationary; only bone transforms change in motion.
  const key=mode+':'+(mode===1?'idle':phase.toFixed(3));
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  if(key!==lastKey){
   const out=skinned(mode,phase);
   // Ground lock with the lowest shoe sole, retaining stride and body bob.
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
  gl.uniform1f(u.lamp,player.lamp?1:0);gl.uniform1f(u.red,red);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,front);gl.uniform1i(u.front,0);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,rear);gl.uniform1i(u.rear,1);gl.activeTexture(gl.TEXTURE0);
  gl.drawArrays(gl.TRIANGLES,0,indices.length);
 }
 return {draw,prepare};
}
