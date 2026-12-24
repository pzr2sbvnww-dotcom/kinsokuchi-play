// Blender master, indexed vertex buffers and CPU skinning for WebGL 1.
// Nothing in this module owns actor movement, AI, collisions, or game events.
import {surfaceTexture} from "./surface-texture.js";
import {getTuning,tuningGLSL,TUNING_UNIFORMS,bindTuning} from "./stage-tuning.js?v=20261225-v9";
import {roadNightGLSL} from "./materials.js?v=20261225-v9";
export function parseWanderer(buffer){
 const h=new Uint32Array(buffer,0,8),[magic,n,ni,nb,nf,idle,walk,run]=h;
 if(magic!==0x3157534b||n<1000||n>65535||ni%3||ni>400000||nb>255||nf!==idle+walk+run)throw Error('invalid wanderer skin header');
 let off=32;const read=(Type,len)=>{const x=new Type(buffer,off,len);off+=x.byteLength;return x;};
 const pos=read(Float32Array,n*3),norm=read(Float32Array,n*3),color=read(Uint8Array,n*4),joints=read(Uint8Array,n*4),weights=read(Uint8Array,n*4),indices=read(Uint16Array,ni);
 off=(off+3)&~3;const frames=read(Float32Array,nf*nb*12);
 if(off!==buffer.byteLength||indices.some(i=>i>=n)||joints.some(i=>i>=nb))throw Error('invalid wanderer mesh indices/length');
 return {n,ni,nb,nf,idle,walk,run,pos,norm,color,joints,weights,indices,frames};
}
// Match the distance traveled per authored 1.05s walk/0.6s pursuit
// cycle to the *unchanged* game phase rates (5,14,16 radians-like units/sec).
export function skinPhase(mode,phase){
 if(mode===1)return 0.12;
 const t=phase*(mode===2?.173:.189);return t-Math.floor(t);
}
export function skinWanderer(mesh,mode,phase,out=new Float32Array(mesh.n*6),matrices=new Float32Array(mesh.nb*12),sway=1){
 const {n,nb,pos,norm,joints,weights,frames,idle,walk,run}=mesh;
 const offset=mode===2?idle+walk:mode===1?0:idle,len=mode===2?run:mode===1?idle:walk;
 const f=skinPhase(mode,phase)*(len-1),a=Math.floor(f),t=f-a,start=(offset+a)*nb*12,next=(offset+Math.min(len-1,a+1))*nb*12;
 for(let i=0;i<matrices.length;i++){
  const pose=frames[start+i]*(1-t)+frames[next+i]*t;
  if(mode===2&&mesh.neutral&&sway!==1){
   const neutral=mesh.neutral[a*nb*12+i]*(1-t)+mesh.neutral[Math.min(len-1,a+1)*nb*12+i]*t;
   matrices[i]=neutral+(pose-neutral)*sway;
  }else matrices[i]=pose;
 }
 for(let v=0,pi=0,wi=0,oi=0;v<n;v++,pi+=3,wi+=4,oi+=6){
  const x=pos[pi],y=pos[pi+1],z=pos[pi+2],nx=norm[pi],ny=norm[pi+1],nz=norm[pi+2];
  let px=0,py=0,pz=0,dx=0,dy=0,dz=0;
  for(let j=0;j<4;j++){
   const w=weights[wi+j]/255;if(!w)continue;const k=joints[wi+j]*12,m=matrices;
   const a=m[k],b=m[k+1],c=m[k+2],d=m[k+4],e=m[k+5],f=m[k+6],g=m[k+8],h=m[k+9],i=m[k+10];
   px+=(a*x+b*y+c*z+m[k+3])*w;py+=(d*x+e*y+f*z+m[k+7])*w;pz+=(g*x+h*y+i*z+m[k+11])*w;
   dx+=(a*nx+b*ny+c*nz)*w;dy+=(d*nx+e*ny+f*nz)*w;dz+=(g*nx+h*ny+i*nz)*w;
  }
  // Blender Z-up, -Y forward -> game Y-up, +Z forward.
  out[oi]=px;out[oi+1]=pz;out[oi+2]=-py;out[oi+3]=dx;out[oi+4]=dz;out[oi+5]=-dy;
 }
 return out;
}
export function packHairDirections(mesh){
 const directions=new Int8Array(mesh.n*4);let head=-1,count=0;
 for(let i=0;i<mesh.n;i++)directions[i*4+2]=127;
 for(let i=0;i<mesh.n;){
  if(mesh.color[i*4+3]!==4){i++;continue;}
  let end=i;while(end<mesh.n&&mesh.color[end*4+3]===4)end++;
  if((end-i)%20!==0)throw Error('bad hair tube layout');
  for(let start=i;start<end;start+=20){
   const centers=[];
   for(let r=0;r<5;r++){const c=[0,0,0];for(let j=0;j<4;j++)for(let k=0;k<3;k++)c[k]+=mesh.pos[(start+r*4+j)*3+k]*.25;centers.push(c);}
   for(let r=0;r<5;r++){
    const a=centers[Math.max(0,r-1)],b=centers[Math.min(4,r+1)],d=b.map((x,k)=>x-a[k]),len=Math.hypot(...d)||1;
    for(let j=0;j<4;j++){const v=start+r*4+j;
     if(mesh.weights[v*4]!==255||head>=0&&mesh.joints[v*4]!==head)throw Error('hair is not rigidly bound to head');
     head=mesh.joints[v*4];for(let k=0;k<3;k++)directions[v*4+k]=Math.round(127*d[k]/len);}
   }
   count++;
  }
  i=end;
 }
 return {directions,head,count};
}
// Surface-only deformation. Pelvis and planted feet never change position.
export function shiver(out,t,gain){
 const beat=t*2.53+.81*Math.sin(t*1.22),catchBreath=Math.max(0,Math.sin(beat))**12;
 const arc=gain*(.072*Math.sin(beat)+.046*Math.sin(t*4.23+.5)+.12*catchBreath);
 const recoil=gain*(.036*Math.cos(beat-.6)-.14*catchBreath);
 for(let i=0;i<out.length;i+=6){
  const h=Math.max(0,Math.min(1,(out[i+1]-.82)/.95));
  if(!h)continue;
  const a=h*h,b=a*h;
  out[i]+=arc*a;out[i+2]+=recoil*b;
  out[i+4]-=(2*arc*h*out[i+3]+3*recoil*a*out[i+5])/.95;
 }
 return out;
}
export function createBlenderWanderer(renderer){
 const {gl,shader}=renderer;
 if(typeof gl.getParameter(gl.MAX_VERTEX_ATTRIBS)!=='number'||typeof gl.drawElements!=='function')return null;
 let ready=false,mesh,buf,staticBuf,indexBuf,out,matrices,p,attrs={},u={},lastKey='',skinMap,hairMap,headBone=0;const headM=new Float32Array(9);
 try{
 p=gl.createProgram();
 gl.attachShader(p,shader(gl.VERTEX_SHADER,`
attribute vec3 p,n,rest,restNormal,fibreDir;attribute vec4 colorStyle;uniform vec3 eye,origin;uniform mat3 hairPose;uniform float yaw,pitch,aspect,heading;
varying vec3 N,W,R,RN,F;varying vec4 C;
void main(){float c=cos(heading),s=sin(heading);vec3 w=origin+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);N=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);W=w;R=rest;RN=restNormal;vec3 a=hairPose*fibreDir;vec3 f=vec3(a.x,a.z,-a.y);F=vec3(f.x*c+f.z*s,f.y,-f.x*s+f.z*c);C=colorStyle;vec3 d=w-eye;float cs=cos(yaw),sn=sin(yaw),cp=cos(pitch),sp=sin(pitch);vec3 v=vec3(d.x*cs-d.z*sn,d.y,d.x*sn+d.z*cs);v=vec3(v.x,v.y*cp-v.z*sp,v.z*cp+v.y*sp);gl_Position=vec4(v.x*1.28/aspect,v.y*1.28,1.0002*v.z-.12,v.z);}
`));
 gl.attachShader(p,shader(gl.FRAGMENT_SHADER,`
precision highp float;
varying vec3 N,W,R,RN,F;varying vec4 C;uniform vec3 eye,forward;uniform float lamp,red,blenderSkin,ksSkinReady,ksHairReady;uniform sampler2D ksSkinTex,ksHairTex;
${tuningGLSL}
${roadNightGLSL}
void main(){
 vec3 d=W-eye,n=normalize(N),v=-normalize(d);float dist=length(d);
 float mat=C.a*255.,skin=1.-step(.5,mat),hair=step(3.5,mat)*(1.-step(4.5,mat)),ey=step(4.5,mat)*(1.-step(5.5,mat)),cloth=step(.5,mat)*(1.-step(3.5,mat));
 if(dot(n,v)<0.)n=-n;
 float details=1.-smoothstep(2.7,8.5,dist);
 float scalp=step(8.5,mat);
 vec3 fibreTex=vec3(.43,.54,.5);
 if(hair>.5&&ksHairReady>.5)fibreTex=texture2D(ksHairTex,vec2((R.x+R.y*.7)*22.,R.z*11.)).rgb;
 float grain=sin(R.x*285.+R.y*65.)*sin(R.z*310.-R.y*51.),warp=sin(R.x*103.+R.z*42.)*sin(R.z*118.+R.y*53.);
 
 // Rest-space triplanar packing: no seams at joints and no swimming during gait.
 vec4 dermis=vec4(.5,.5,.59,.5);
 if(skin>.5&&ksSkinReady>.5){
  vec3 w=pow(abs(normalize(RN)),vec3(5.));w/=max(.00001,w.x+w.y+w.z);
  vec3 q=R*11.;
  dermis=texture2D(ksSkinTex,q.yz)*w.x+texture2D(ksSkinTex,q.xz)*w.y+texture2D(ksSkinTex,q.xy)*w.z;
 }
 float mottle=sin(R.x*97.+R.z*75.+R.y*34.)*sin(R.z*45.-R.y*53.);
 vec3 base=pow(max(C.rgb,vec3(.003)),vec3(2.2));
 base*=1.+details*(cloth*(grain*.15+warp*.09)+skin*mottle*.025);
 // Region masks are in the authored Blender rest space (Z-up, -Y face).
 float face=skin*smoothstep(1.53,1.60,R.z)*(1.-smoothstep(-.105,-.055,R.y));
 float forehead=exp(-pow(abs(R.z-1.715)/.037,2.))*exp(-pow(abs(R.x)/.057,2.));
 float nose=exp(-pow(abs(R.z-1.633)/.038,2.))*exp(-pow(abs(R.x)/.023,2.));
 float cheeks=exp(-pow(abs(R.z-1.607)/.035,2.))*exp(-pow(abs(abs(R.x)-.053)/.028,2.));
 float oil=face*clamp(forehead*.91+nose+.22*cheeks,0.,1.);
 // Variable dermal roughness: cheek dryness and narrow T-zone highlights.
 float rough=mix(.88,clamp(dermis.b+.07*mottle+.06*face*cheeks-oil*.17,.37,.83),skin);rough=mix(rough,clamp(fibreTex.r,.29,.59),hair);rough=mix(rough,.24,ey);rough=mix(rough,.54,step(7.5,mat));rough=mix(rough,.79,scalp);
 vec3 tangent=normalize(cross(abs(n.y)>.95?vec3(1.,0.,0.):vec3(0.,1.,0.),n));
 vec3 bitangent=cross(n,tangent);n=normalize(n+tangent*details*(cloth*(grain*.09+warp*.07)+skin*(dermis.r-.5)*.65)+bitangent*details*(cloth*warp*.10+skin*(dermis.g-.5)*.65));
 float fall=lamp*ksBrightness*ksRoadBeam(dot(normalize(d),forward),dist),nl=max(0.,dot(n,v)),moon=max(0.,dot(n,normalize(vec3(-.45,.82,.25))));
 float a2=pow(rough,4.),den=nl*nl*(a2-1.)+1.,spec=min(.12,.04*a2/(3.14159*max(.0005,den*den))*nl*.17);
 vec3 amb=mix(vec3(.15,.21,.30),vec3(.22,.10,.10),red)*.037;
 vec3 lit=base*(amb*(.35+moon*.65)+vec3(2.65,2.38,1.98)*fall*(.065+.935*nl))+spec*fall;
 if(skin>.5){
  // Linear-light, nonmetallic skin: hydrated surface plus broad dermal scatter.
  float tint=(dermis.a-.5)*details;
  base*=vec3(1.10+tint*.65+face*cheeks*.12,.99+tint*.22-face*cheeks*.04,.94-tint*.19-face*cheeks*.065);
  float a=rough*rough,a2s=a*a,nh=max(.0,nl),dd=nh*nh*(a2s-1.)+1.;
  float D=a2s/max(.002,3.14159*dd*dd);
  float G=nl/(nl*(1.-.5*rough)+.5*rough);
  float refl=min(.12,.031*D*G*G/max(.11,4.*nl));
  // A thin oily surface lobe is restricted to the forehead/nose, not the whole face.
  float oilR=clamp(.24+dermis.b*.16,.24,.41);
  float oilA=pow(oilR,4.),oilDen=nh*nh*(oilA-1.)+1.;
  float oilD=oilA/max(.001,3.14159*oilDen*oilDen);
  float coat=min(.105,.028*oilD*G*G/max(.12,4.*nl))*oil*(.56+.44*dermis.a);
  // Pore roughness interrupts the clear sebum highlight instead of making
  // the skin an evenly glossy wax surface.
  refl+=coat;
  // Wrapped diffuse approximates shallow subsurface scattering; not true SSS.
  float wrap=clamp((nl+.18)/1.18,0.,1.);
  vec3 subsurface=base*vec3(.18,.075,.034)*wrap*(1.-nl);
  lit=base*(amb*(.35+moon*.65)+vec3(2.45,2.19,1.85)*fall*(.045+.955*wrap))
      +vec3(1.,.94,.86)*refl*fall+subsurface*fall;
 }
 if(hair>.5){
  // Anisotropic two-lobe response around the actual strand's longitudinal
  // direction. The rest-space film map varies roughness and oil along locks.
  vec3 axis=normalize(F);float longitudinal=dot(axis,v);
  float broad=exp(-pow(abs(longitudinal+.12)/.47,2.));
  float tight=exp(-pow(abs(longitudinal-.06)/mix(.15,.29,rough),2.));
  float film=fibreTex.g,radial=pow(nl,.85);
  vec3 diffuse=base*(.90+.22*fibreTex.b)*(amb*.82+vec3(1.25,1.15,.97)*fall*(.095+.905*nl));
  vec3 shine=(vec3(.028,.022,.017)*broad+vec3(.095,.087,.076)*tight*film)*radial*fall;
  lit=diffuse+shine;
 }
 float bruise=sin(R.x*31.+R.z*18.+warp)*sin(R.y*48.+R.z*9.);
 if(skin>.5)lit*=mix(vec3(.91,.98,.94),vec3(.54,.41,.48),smoothstep(.37,.94,bruise)*details);
 if(cloth>.5)lit*=mix(vec3(.92,.89,.84),vec3(.56,.25,.19),smoothstep(.32,.76,bruise+.13*grain));
 if(hair>.5)lit+=.018*fall*fibreTex.r*pow(nl,7.);
 vec3 rgb=pow(max(vec3(0.),lit/(1.+lit*.45)),vec3(.4545));
 float fog=ksRoadFog(dist,W.y);gl_FragColor=vec4(mix(rgb,ksRoadHorizon(red*.38),fog)*blenderSkin,1.);

}
`));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 for(const n of ['p','n','rest','restNormal','colorStyle','fibreDir'])attrs[n]=gl.getAttribLocation(p,n);
 for(const n of ['eye','origin','yaw','pitch','aspect','heading','forward','lamp','red','blenderSkin','ksSkinReady','ksSkinTex','ksHairReady','ksHairTex','hairPose',...TUNING_UNIFORMS])u[n]=gl.getUniformLocation(p,n);
 skinMap=surfaceTexture(gl,new URL('./assets/skin-detail.png',import.meta.url).href,[128,128,150,128],{repeat:true});
 hairMap=surfaceTexture(gl,new URL('./assets/hair-film.png',import.meta.url).href,[110,138,128,255],{repeat:true});
 const readAsset=path=>fetch(new URL(path,import.meta.url)).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()});
 Promise.all([readAsset('./assets/wanderer-v6.ksw'),readAsset('./assets/wanderer-v6-neutral.bin').catch(e=>{console.warn('Neutral sway unavailable',e);return null})]).then(([buffer,neutral])=>{
  mesh=parseWanderer(buffer);
  if(neutral?.byteLength===mesh.run*mesh.nb*12*4){const a=new Float32Array(neutral);if(a.every(Number.isFinite))mesh.neutral=a}
  out=new Float32Array(mesh.n*6);matrices=new Float32Array(mesh.nb*12);
  buf=gl.createBuffer();staticBuf=gl.createBuffer();indexBuf=gl.createBuffer();
  // Rest-space coordinates + color and material kind; only posed p/n update.
  const hairData=packHairDirections(mesh);headBone=hairData.head;
  const raw=new ArrayBuffer(mesh.n*32),dv=new DataView(raw);
  for(let i=0;i<mesh.n;i++){for(let k=0;k<3;k++)dv.setFloat32(i*32+k*4,mesh.pos[i*3+k],true);for(let k=0;k<3;k++)dv.setFloat32(i*32+12+k*4,mesh.norm[i*3+k],true);for(let k=0;k<4;k++)dv.setUint8(i*32+24+k,mesh.color[i*4+k]);for(let k=0;k<4;k++)dv.setInt8(i*32+28+k,hairData.directions[i*4+k]);}
  gl.bindBuffer(gl.ARRAY_BUFFER,staticBuf);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(raw),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuf);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
  ready=true;
 }).catch(e=>console.warn('Blender model unavailable; retaining existing wanderer',e));
 }catch(e){console.warn('Blender skin renderer unavailable',e);return null;}
 function prepare(mode,phase){
  // Bounded CPU skinning; cached between shadow and main draw.
  const step=mode===1?0:Math.floor(skinPhase(mode,phase)*(renderer.quality.level===0?24:48));
  const sway=getTuning().sway,tick=Math.floor(performance.now()*.024);const k=mode+':'+step+':'+sway+':'+tick;gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  if(lastKey!==k){skinWanderer(mesh,mode,phase,out,matrices,sway);shiver(out,tick/24,sway);gl.bufferData(gl.ARRAY_BUFFER,out,gl.DYNAMIC_DRAW);lastKey=k}
  return {buf,count:mesh.ni,stride:24,indexBuf};
 }
 function draw({x,z,heading,mode,phase,player,eye,red}){
  prepare(mode,phase);gl.useProgram(p);
  for(let i=0;i<gl.getParameter(gl.MAX_VERTEX_ATTRIBS);i++)gl.disableVertexAttribArray(i);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(const [a,offset] of [['p',0],['n',12]]){gl.enableVertexAttribArray(attrs[a]);gl.vertexAttribPointer(attrs[a],3,gl.FLOAT,false,24,offset);}
  gl.bindBuffer(gl.ARRAY_BUFFER,staticBuf);
  gl.enableVertexAttribArray(attrs.rest);gl.vertexAttribPointer(attrs.rest,3,gl.FLOAT,false,32,0);
  gl.enableVertexAttribArray(attrs.restNormal);gl.vertexAttribPointer(attrs.restNormal,3,gl.FLOAT,false,32,12);
  gl.enableVertexAttribArray(attrs.colorStyle);gl.vertexAttribPointer(attrs.colorStyle,4,gl.UNSIGNED_BYTE,true,32,24);
  gl.enableVertexAttribArray(attrs.fibreDir);gl.vertexAttribPointer(attrs.fibreDir,3,gl.BYTE,true,32,28);
  gl.uniform3f(u.eye,...eye);gl.uniform3f(u.origin,x,0,z);gl.uniform1f(u.heading,heading);
  gl.uniform1f(u.yaw,player.yaw);gl.uniform1f(u.pitch,player.pitch);gl.uniform1f(u.aspect,renderer.c.width/renderer.c.height);
  gl.uniform3f(u.forward,Math.sin(player.yaw)*Math.cos(player.pitch),Math.sin(player.pitch),Math.cos(player.yaw)*Math.cos(player.pitch));
  bindTuning(gl,u);gl.uniform1f(u.lamp,player.lamp?1:0);gl.uniform1f(u.red,red);gl.uniform1f(u.blenderSkin,1);skinMap.bind(0);gl.uniform1i(u.ksSkinTex,0);gl.uniform1f(u.ksSkinReady,skinMap.ready?1:0);
  hairMap.bind(1);gl.uniform1i(u.ksHairTex,1);gl.uniform1f(u.ksHairReady,hairMap.ready?1:0);
  // KSW row-major 3x4 -> GLSL column-major 3x3. Hair is rigid to head;
  // transform exact fibre directions using the same interpolated pose.
  const j=headBone*12;for(let c=0;c<3;c++)for(let r=0;r<3;r++)headM[c*3+r]=matrices[j+r*4+c];
  gl.uniformMatrix3fv(u.hairPose,false,headM);gl.activeTexture(gl.TEXTURE0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuf);gl.drawElements(gl.TRIANGLES,mesh.ni,gl.UNSIGNED_SHORT,0);
 }
 return {get ready(){return ready},prepare,draw};
}
