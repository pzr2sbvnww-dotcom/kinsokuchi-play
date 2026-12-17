import {groundX,GROUND_SCALE,STAIRS_1,STAIRS_2,ARCHIVE_DESK,UPSTAIRS_CLOSET,CLOSET_WANDERER} from "./interior-layout.js?v=20261217-yard13";
import {buildArchitecture} from "./interior-architecture.js?v=20261217-yard13";
import {buildDebris} from "./interior-debris.js?v=20261217-decay6";
import {buildFurnishings} from "./interior-furnishings.js?v=20261217-interior3";
// Two-storey farmhouse: central corridor on ground floor, full-width archive upstairs.
// Geometry and event triggers are separate modules. Scene coordinates: floor 1 x ~0, floor 2 x ~20.
export const dependencies=['renderer','terrain'];
export const ENTRY=Object.freeze({x:0,z:1.15,yaw:0,pitch:0});
export const FLOOR1={corridor:[groundX(-1.05),groundX(1.05)],stairs:STAIRS_1,bedroom:{x:groundX(2.75),z:7.2},storage:{x:groundX(-2.75),z:1.5},living:{x:groundX(-2.75),z:4.4},kitchen:{x:groundX(2.75),z:4.4},bath:{x:groundX(2.75),z:1.5},entrance:{x:0,z:-.75}};
export const FLOOR2={stairs:STAIRS_2,closet:{x:UPSTAIRS_CLOSET.x,z:UPSTAIRS_CLOSET.standZ},archive:{x:ARCHIVE_DESK.x,z:ARCHIVE_DESK.z}};
export function init(ctx){
 const {gl,program}=ctx.renderer,B=ctx.terrain.box;
 const verts=[[],[]];
 function select(x){ctx.renderer.arr=verts[x<10?0:1]}
 function cub(x,y,z,w,h,d,c,k=17){select(x);if(x<10){x=groundX(x);w*=GROUND_SCALE}B(x,y,z,w,h,d,c,k)}
 const point=p=>p[0]<10?[groundX(p[0]),p[1],p[2]]:p;
 const quad=(a,b,c,d,col,k)=>{select(a[0]);ctx.renderer.quad(point(a),point(b),point(c),point(d),col,k)};
 const tri=(a,b,c,col,k)=>{select(a[0]);ctx.renderer.tri(point(a),point(b),point(c),col,k)};
 // Mesh the floors independently, avoiding unnecessary draw work on mobile.
 buildArchitecture({cub,quad,tri});
 buildFurnishings({cub,quad,tri});
 buildDebris({tri,quad});
 const meshes=verts.map(vertices=>{const buffer=gl.createBuffer(),count=vertices.length/12;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);return {buffer,count}});
 ctx.renderer.arr=null;
 // Priest portrait is a separate textured billboard in the room, reusing the approved asset.
 const vs=`attribute vec2 a;uniform vec3 eye;uniform vec3 anchor;uniform float yaw,pitch,aspect;varying vec2 uv;void main(){uv=vec2(a.x+.5,1.-a.y);vec3 p=anchor+vec3(a.x*.95,a.y*1.9,0.);vec3 d=p-eye;float cs=cos(yaw),sn=sin(yaw),cp=cos(pitch),sp=sin(pitch);vec3 v=vec3(d.x*cs-d.z*sn,d.y,d.x*sn+d.z*cs);v=vec3(v.x,v.y*cp-v.z*sp,v.z*cp+v.y*sp);gl_Position=vec4(v.x*1.28/aspect,v.y*1.28,1.0002*v.z-.12,v.z);}`;
 const fs=`precision mediump float;varying vec2 uv;uniform sampler2D tex;uniform float illumination;void main(){vec4 c=texture2D(tex,uv);if(c.a<.52)discard;gl_FragColor=vec4(c.rgb*illumination,1.);}`;
 const spriteProgram=gl.createProgram();gl.attachShader(spriteProgram,ctx.renderer.shader(gl.VERTEX_SHADER,vs));gl.attachShader(spriteProgram,ctx.renderer.shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(spriteProgram);
 if(!gl.getProgramParameter(spriteProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(spriteProgram));
 const spriteBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,spriteBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,.5,1,-.5,0,.5,1,-.5,1]),gl.STATIC_DRAW);
 const texture=gl.createTexture(),img=new Image();let spriteReady=false;
 img.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);for(const [key,value] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,key,value);spriteReady=true};
 img.src='images/soumei-front.webp';
 const spriteUniform=Object.fromEntries(['eye','anchor','yaw','pitch','aspect','tex','illumination'].map(name=>[name,gl.getUniformLocation(spriteProgram,name)]));
 const rear=gl.createTexture(),rearImage=new Image();let rearReady=false;rearImage.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,rear);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,rearImage);for(const [key,value] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,key,value);rearReady=true};rearImage.src='images/wanderer-rear-idle.webp';
 function drawPriest(p,isRear=false){if(isRear?!rearReady:!spriteReady)return;gl.useProgram(spriteProgram);gl.bindBuffer(gl.ARRAY_BUFFER,spriteBuffer);const loc=gl.getAttribLocation(spriteProgram,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,8,0);
 const ax=isRear?CLOSET_WANDERER.x:0,az=isRear?CLOSET_WANDERER.z:5.05,dist=Math.hypot(ax-p.x,az-p.z),aim=((ax-p.x)*Math.sin(p.yaw)+(az-p.z)*Math.cos(p.yaw))/Math.max(.1,dist);gl.uniform1f(spriteUniform.illumination,isRear?(.025+(p.lamp&&aim>.945?.52/(1+dist*dist*.48):0)):(.14+(p.lamp&&aim>.945?.68/(1+dist*dist*.48):0)));gl.uniform3f(spriteUniform.anchor,ax,0,az);gl.uniform3f(spriteUniform.eye,p.x,1.65,p.z);gl.uniform1f(spriteUniform.yaw,p.yaw);gl.uniform1f(spriteUniform.pitch,p.pitch);gl.uniform1f(spriteUniform.aspect,ctx.renderer.c.width/ctx.renderer.c.height);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,isRear?rear:texture);gl.uniform1i(spriteUniform.tex,0);gl.drawArrays(gl.TRIANGLES,0,6)}
 const reveal=gl.getUniformLocation(program,'houseReveal');
 function draw(floor=1){const {buffer,count}=meshes[floor===2?1:0];gl.useProgram(program);gl.uniform1f(reveal,1);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(const [name,size,offset] of [['p',3,0],['n',3,3],['col',3,6],['uv',2,9],['kind',1,11]]){const loc=gl.getAttribLocation(program,name);if(loc>=0){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,48,offset*4)}}
  gl.drawArrays(gl.TRIANGLES,0,count)}
 return Object.freeze({draw,drawPriest,drawRear:p=>drawPriest(p,true),entry:ENTRY,FLOOR1,FLOOR2});
}
