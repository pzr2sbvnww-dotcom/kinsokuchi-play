// WebGL 1 POT map loader. Packed data channels bypass browser colour conversion.
// Keep a complete neutral texture while loading; no missing-map draw failure.
export function surfaceTexture(gl,url,pixel,{repeat=false}={}){
 const texture=gl.createTexture();let ready=false;
 const config=(min)=>{
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,min);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
 };
 const bind=(unit)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture);};
 bind(0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(pixel));config(gl.LINEAR);
 const image=new Image();image.onload=()=>{
  bind(0);
  // Store/restore unpack flags rather than affecting unrelated sprite assets.
  const premul=gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL),convert=gl.getParameter(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,premul);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,convert);
  gl.generateMipmap(gl.TEXTURE_2D);config(gl.LINEAR_MIPMAP_LINEAR);ready=true;
 };
 image.onerror=()=>console.warn('Material map unavailable:',url);
 image.src=url;
 return {bind,get ready(){return ready}};
}
