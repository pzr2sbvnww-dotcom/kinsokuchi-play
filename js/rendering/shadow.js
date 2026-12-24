// WebGL1 color-encoded depth map: requires no optional depth texture extension.
// Only opaque, static road props are casters in phase 1. Texture unit 7 is
// separate from the existing scenery atlases (minimum WebGL1 guarantee: 8).
export const shadowGLSL=`
uniform sampler2D ksShadowMap;
uniform float ksShadowEnabled,ksShadowTexel;
uniform vec3 ksRight,ksUp;
float ksVisibility(vec3 d){
 if(ksShadowEnabled<.5)return 1.;
 float z=dot(d,forward);
 if(z<.09||z>32.)return 1.;
 vec2 uv=vec2(dot(d,ksRight),dot(d,ksUp))*0.68/z+.5;
 if(min(uv.x,uv.y)<.005||max(uv.x,uv.y)>.995)return 1.;
 float depth=z/32.-.0020,vis=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  vec2 encoded=texture2D(ksShadowMap,uv+vec2(float(i),float(j))*ksShadowTexel).rg;
  vis+=step(depth,encoded.x+encoded.y/255.);
 }
 return .12+.88*vis/9.;
}
`;
export function createShadow(gl,shader,program){
 let available=false,p=null,fb=null,tex=null,rb=null,size=0,loc={},uniform={};
 try{
  if(typeof gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)!=='number')return {pass(){},off(){}};
  p=gl.createProgram();
  gl.attachShader(p,shader(gl.VERTEX_SHADER,`attribute vec3 p;uniform vec3 eye,forward,right,up,origin;uniform float heading;varying float z;void main(){float c=cos(heading),s=sin(heading);vec3 d=origin+vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s)-eye;z=dot(d,forward);gl_Position=vec4(dot(d,right)*1.36,dot(d,up)*1.36,1.005*z-.16,z);}`));
  gl.attachShader(p,shader(gl.FRAGMENT_SHADER,`precision highp float;varying float z;void main(){float d=clamp(z/32.,0.,.99999);vec2 e=fract(vec2(1.,255.)*d);e.x-=e.y/255.;gl_FragColor=vec4(e,0.,1.);}`));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  loc.p=gl.getAttribLocation(p,'p');for(const key of ['eye','forward','right','up','origin','heading'])loc[key]=gl.getUniformLocation(p,key);
  for(const key of ['ksShadowEnabled','ksShadowTexel','ksShadowMap','ksRight','ksUp'])uniform[key]=gl.getUniformLocation(program,key);
  available=true;
 }catch(e){console.warn('Road shadow pass unavailable',e);}
 const off=()=>{if(available){gl.useProgram(program);gl.uniform1f(uniform.ksShadowEnabled,0);}};
 function alloc(next){
  if(next===size&&fb)return true;
  if(fb){gl.deleteFramebuffer(fb);gl.deleteTexture(tex);gl.deleteRenderbuffer(rb);}
  size=next;fb=gl.createFramebuffer();tex=gl.createTexture();rb=gl.createRenderbuffer();
  gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,size,size);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
  return gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 }
 function pass({eye,yaw,pitch,casters,w,h,resolution}){
  if(!available||!resolution||!casters.length){off();return;}
  try{
   if(!alloc(resolution))throw Error('incomplete framebuffer');
   const cs=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
   const forward=[sn*cp,sp,cs*cp],right=[cs,0,-sn],up=[-sn*sp,cp,-cs*sp];
   // Unbind sampled texture before attaching/drawing to prevent feedback.
   gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
   gl.viewport(0,0,size,size);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
   gl.useProgram(p);for(const [k,v] of Object.entries({eye,forward,right,up}))gl.uniform3f(loc[k],...v);
   // Unrelated previous attributes can reference smaller buffers on WebGL1.
   const max=gl.getParameter(gl.MAX_VERTEX_ATTRIBS);for(let i=0;i<max;i++)gl.disableVertexAttribArray(i);
   gl.enableVertexAttribArray(loc.p);
   for(const {buf,start=0,count,stride=48,indexBuf=null,origin=[0,0,0],heading=0} of casters){gl.uniform3f(loc.origin,...origin);gl.uniform1f(loc.heading,heading);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.vertexAttribPointer(loc.p,3,gl.FLOAT,false,stride,0);if(indexBuf){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuf);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);}else gl.drawArrays(gl.TRIANGLES,start,count);}
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clearColor(.018,.030,.064,1);
   gl.useProgram(program);gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(uniform.ksShadowMap,7);
   gl.uniform1f(uniform.ksShadowEnabled,1);gl.uniform1f(uniform.ksShadowTexel,1/size);gl.uniform3f(uniform.ksRight,...right);gl.uniform3f(uniform.ksUp,...up);gl.activeTexture(gl.TEXTURE0);
  }catch(e){console.warn('Road shadows disabled',e);available=false;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clearColor(.018,.030,.064,1);gl.useProgram(program);gl.uniform1f(uniform.ksShadowEnabled,0);}
 }
 return {pass,off};
}
