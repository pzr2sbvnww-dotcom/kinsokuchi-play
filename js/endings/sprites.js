// Depth-tested sprite actors for ending landscapes. Front/rear art is separate so
// companions have the correct silhouette without expensive skinned meshes.
const shared=new WeakMap();
export function createEndingSprites(R){
 if(shared.has(R))return shared.get(R);
 const {gl,c}=R,assets={};
 const vertex=`attribute vec2 a;uniform vec3 eye,anchor;uniform float yaw,pitch,aspect,w,h;varying vec2 uv;
 void main(){uv=vec2(a.x+.5,1.-a.y);float side=a.x*w;vec3 d=anchor+vec3(cos(yaw)*side,a.y*h,-sin(yaw)*side)-eye;
 float cs=cos(yaw),sn=sin(yaw),cp=cos(pitch),sp=sin(pitch);vec3 v=vec3(d.x*cs-d.z*sn,d.y,d.x*sn+d.z*cs);
 v=vec3(v.x,v.y*cp-v.z*sp,v.z*cp+v.y*sp);gl_Position=vec4(v.x*1.28/aspect,v.y*1.28,1.0002*v.z-.12,v.z);}`;
 const fragment=`precision mediump float;varying vec2 uv;uniform sampler2D tex;uniform float light;void main(){vec4 p=texture2D(tex,uv);if(p.a<.45)discard;gl_FragColor=vec4(p.rgb*light,1.);}`;
 const program=gl.createProgram();gl.attachShader(program,R.shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,R.shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,.5,1,-.5,0,.5,1,-.5,1]),gl.STATIC_DRAW);
 const a=gl.getAttribLocation(program,'a'),u=Object.fromEntries(['eye','anchor','yaw','pitch','aspect','w','h','tex','light'].map(k=>[k,gl.getUniformLocation(program,k)]));
 for(const type of ['mio','scarecrow','mio-rift','mio-paddy','soumei','villager-fallen','villager-crouch'])for(const view of (type.startsWith('mio-')||type.startsWith('villager-'))?['front']:['front','back']){
  const f={texture:gl.createTexture(),ready:false,ratio:type==='mio'?.34:.66};assets[type+'-'+view]=f;
  const img=new Image();img.onload=()=>{f.ratio=(img.naturalWidth||img.width)/(img.naturalHeight||img.height);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,f.texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
   for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
   for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);f.ready=true};
  img.src=(type==='soumei'&&view==='front'?'images/soumei-front.webp':'images/endings/'+type+'-'+view+'.webp')+'?v=20261218-art4';
 }
 const ready=type=>!!assets[type+'-front']?.ready&&(type.startsWith('mio-')||type.startsWith('villager-')||!!assets[type+'-back']?.ready);
 function draw(list,P,{yaw=P.yaw,pitch=P.pitch,eyeY=1.65,day=false}={}){
  if(!list.length)return;
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,8,0);
  gl.uniform3f(u.eye,P.px,eyeY,P.pz);gl.uniform1f(u.yaw,yaw);gl.uniform1f(u.pitch,pitch);gl.uniform1f(u.aspect,c.width/c.height);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(u.tex,0);
  for(const o of list){const dx=o.x-P.px,dz=o.z-P.pz,d=Math.hypot(dx,dz);if(d<.18||d>42)continue;
   const front=dx*Math.sin(o.heading||0)+dz*Math.cos(o.heading||0)<=0,f=assets[o.type+'-'+(front?'front':'back')]||assets[o.type+'-front'];if(!f?.ready)continue;
   const beam=(dx*Math.sin(yaw)+dz*Math.cos(yaw))/Math.max(.01,d);if(beam<.18)continue;
   const l=day?.73:Math.min(1,(o.ambient??(o.type==='soumei'?.54:o.type.startsWith('mio-')?.27:.16))*Math.max(.18,1-d/45)+(P.lamp&&beam>.79?.86/(1+d*d*.019):0));
   gl.bindTexture(gl.TEXTURE_2D,f.texture);gl.uniform3f(u.anchor,o.x,o.y||0,o.z);gl.uniform1f(u.h,o.h);gl.uniform1f(u.w,o.h*f.ratio);gl.uniform1f(u.light,l);gl.drawArrays(gl.TRIANGLES,0,6);
  }
 }
 const api={ready,draw};shared.set(R,api);return api;
}
