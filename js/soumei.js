// Chapter 2: farmhouse exterior and first meeting. No changes to chase state.
export const dependencies=["dialogue","farmhouse","renderer"];
export const DOOR_Z=14.6;
const LINES=[
 ["？？？","待たれよ。"],["主人公","……っ！？"],
 ["？？？","案ずるな。お主に危害を加えるつもりはない。"],["主人公","……？"],
 ["？？？","……その様子。"],["？？？","誰かに追われたな。"],
 ["主人公","！！"],["？？？","困惑しているだろう。"],
 ["？？？","まずは休め。中で話そう…。"],["主人公","…………。"]
];
export function init(ctx){
 const {gl,shader}=ctx.renderer;
 // The supplied front-facing reference is extracted as a transparent, world-sized sprite.
 const charVS=`attribute vec2 a;uniform vec3 eye,actor;uniform float yaw,pitch,aspect;varying vec2 uv;void main(){uv=vec2(a.x+.5,1.-a.y);float side=a.x*.82;vec3 p=actor+vec3(cos(yaw)*side,a.y*2.04,-sin(yaw)*side);vec3 d=p-eye;float cs=cos(yaw),sn=sin(yaw),cp=cos(pitch),sp=sin(pitch);vec3 v=vec3(d.x*cs-d.z*sn,d.y,d.x*sn+d.z*cs);v=vec3(v.x,v.y*cp-v.z*sp,v.z*cp+v.y*sp);gl_Position=vec4(v.x*1.28/aspect,v.y*1.28,1.0002*v.z-.12,v.z);}`;
 const charFS=`precision mediump float;varying vec2 uv;uniform sampler2D tex;uniform float light;void main(){vec4 c=texture2D(tex,uv);if(c.a<.52)discard;gl_FragColor=vec4(c.rgb*light,1.);}`;
 const cp=gl.createProgram();gl.attachShader(cp,shader(gl.VERTEX_SHADER,charVS));gl.attachShader(cp,shader(gl.FRAGMENT_SHADER,charFS));gl.linkProgram(cp);if(!gl.getProgramParameter(cp,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(cp));
 const cb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,cb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,.5,1,-.5,0,.5,1,-.5,1]),gl.STATIC_DRAW);
 const ca=gl.getAttribLocation(cp,'a'),u={};for(const n of ['eye','actor','yaw','pitch','aspect','tex','light'])u[n]=gl.getUniformLocation(cp,n);
 const texture=gl.createTexture(),im=new Image();let ready=false;im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);ready=true};im.src='images/soumei-front.webp';
 let phase='idle',age=0,secondAt=-1,first=false,turnTime=0,fromYaw=0,fromPitch=0,actorX=0,actorZ=0,queued=false;
 const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
 function reset(){phase='idle';age=0;secondAt=-1;first=false;turnTime=0;queued=false}
 function line(index,advance){const [name,text]=LINES[index];ctx.dialogue.show(text,{name,onAdvance:advance})}
 function talk(i,actions){if(i>=LINES.length){phase='done';ctx.dialogue.clear();actions.lock(false);actions.finish();return}line(i,()=>talk(i+1,actions))}
 function greet(actions){phase='greeting';line(0,()=>{phase='turn';turnTime=0;queued=false;line(1,()=>{if(phase==='turn')queued=true;else talk(2,actions)})})}
 function update(dt,p,actions){
  if(!p.enabled){if(phase!=='idle')reset();return}
  if(phase==='idle'){phase='approach';age=0}
  if(phase==='approach'){
   age+=dt;
   if(!first&&age>=4.1){first=true;ctx.dialogue.show('建物……？',{controlSeconds:2.8})}
   if(first&&secondAt<0&&age>=7&&p.z>=-5){secondAt=age;ctx.dialogue.show('さっきまで無かったのに……',{controlSeconds:2.5})}
   if(p.z>=DOOR_Z-.15&&secondAt>=0&&age-secondAt>=2.5){actions.lock(true);fromYaw=p.yaw;fromPitch=p.pitch;actorX=p.x;actorZ=p.z-4;turnTime=0;phase='align'}
  }else if(phase==='align'){
   turnTime+=dt;let t=Math.min(1,turnTime/.3);t=t*t*(3-2*t);actions.aim(fromYaw+angle(fromYaw,0)*t,fromPitch*(1-t));if(turnTime>=.3)greet(actions)
  }else if(phase==='turn'){
   turnTime+=dt;let t=Math.min(1,turnTime/.6);t=t*t*(3-2*t);actions.aim(Math.PI*t,0);
   if(turnTime>=.6){phase='talk';if(queued)talk(2,actions)}
  }
 }
 function draw(p){
  if(!p.enabled&&!p.exiting)return;
  ctx.farmhouse.draw(p);
  if(!ready||!['turn','talk','done'].includes(phase))return;
  const distance=Math.hypot(actorX-p.x,actorZ-p.z),dot=((actorX-p.x)*Math.sin(p.yaw)+(actorZ-p.z)*Math.cos(p.yaw))/Math.max(distance,.01);
  const illumination=(p.lamp&&dot>.65)?Math.max(.23,.88/(1+distance*distance*.012)):.21;
  gl.useProgram(cp);gl.bindBuffer(gl.ARRAY_BUFFER,cb);gl.enableVertexAttribArray(ca);gl.vertexAttribPointer(ca,2,gl.FLOAT,false,8,0);
  gl.uniform3f(u.eye,p.x,1.65+p.bob,p.z);gl.uniform3f(u.actor,actorX,0,actorZ);gl.uniform1f(u.yaw,p.yaw);gl.uniform1f(u.pitch,p.pitch);gl.uniform1f(u.aspect,ctx.renderer.c.width/ctx.renderer.c.height);gl.uniform1f(u.light,illumination);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform1i(u.tex,0);gl.drawArrays(gl.TRIANGLES,0,6);
 }
 return Object.freeze({update,draw,reset,get phase(){return phase},get doorZ(){return DOOR_Z}});
}
