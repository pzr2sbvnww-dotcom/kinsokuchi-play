// Feature owns its private state. Only the API below is shared.
import {createWandererModel} from "./rendering/wanderer-model.js?v=20261225-v9";
import {createBlenderWanderer} from "./rendering/wanderer-skin.js?v=20261225-v9";
export const dependencies = ["audio-system","dom","player-state","renderer","shed-event","shed-geometry","story"];
// The observer sees the back when the actor travels away, not a front-facing
// billboard sliding backwards. A stationary actor keeps its last movement direction.
export function rearFacing(heading,dx,dz){
 if(!heading)return false;
 const d=Math.hypot(dx,dz)*Math.hypot(heading.x,heading.z);
 return d>1e-6&&(heading.x*dx+heading.z*dz)/d<-.12;
}
export function init(ctx){
// Mild low-light image degradation for scare portraits only; preserve alpha.
function ksRoughPortrait(source,maxWidth){
 const canvas=document.createElement('canvas'),w=source.naturalWidth||source.width,h=source.naturalHeight||source.height;
 canvas.width=Math.min(w,maxWidth);canvas.height=Math.max(1,Math.round(h*canvas.width/w));
 const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';ctx.drawImage(source,0,0,canvas.width,canvas.height);
 const data=ctx.getImageData(0,0,canvas.width,canvas.height),p=data.data;let seed=2197;
 for(let i=0;i<p.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;if(!p[i+3])continue;const n=((seed>>>24)/255-.5)*17,gray=.299*p[i]+.587*p[i+1]+.114*p[i+2];for(let j=0;j<3;j++)p[i+j]=p[i+j]*.87+gray*.13+n;}
 ctx.putImageData(data,0,0);return canvas;
}
// Use the same degraded portrait for the two full-screen scare events.
const ksScareSource=new Image();
ksScareSource.onload=()=>{const src=ksRoughPortrait(ksScareSource,768).toDataURL('image/jpeg',.88);for(const el of document.querySelectorAll('#scare img,#captureScare'))el.src=src;};
ksScareSource.src=document.querySelector('#scare img').src;
function cutoutPeek(img){const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);const data=ctx.getImageData(0,0,canvas.width,canvas.height),p=data.data;for(let i=0;i<p.length;i+=4){const lo=Math.min(p[i],p[i+1],p[i+2]),hi=Math.max(p[i],p[i+1],p[i+2]);if(lo>155&&hi-lo<55){const a=Math.max(0,Math.min(1,(243-lo)/88));p[i+3]=Math.round(p[i+3]*a);if(a>0&&a<1)for(let j=0;j<3;j++)p[i+j]=Math.max(0,Math.min(255,(p[i+j]-255*(1-a))/a));}}ctx.putImageData(data,0,0);return canvas;}
let ez=39,ex=0,mode=0,wait=0,phase=0,finished=false;
const evs=`attribute vec2 a;uniform vec3 eye,enemy;uniform float yaw,pitch,aspect,peek,spriteWidth;uniform vec4 uvRect;varying vec2 uv;void main(){uv=uvRect.xy+vec2(a.x+.5,1.-a.y)*uvRect.zw;float w=mix(spriteWidth,.72,peek);float side=(a.x-.14*peek)*w;vec3 p=enemy+vec3(cos(yaw)*side,a.y*mix(1.76,.48,peek),-sin(yaw)*side);vec3 d=p-eye;float cs=cos(yaw),sn=sin(yaw),cp=cos(pitch),sp=sin(pitch);vec3 v=vec3(d.x*cs-d.z*sn,d.y,d.x*sn+d.z*cs);v=vec3(v.x,v.y*cp-v.z*sp,v.z*cp+v.y*sp);gl_Position=vec4(v.x*1.28/aspect,v.y*1.28,1.0002*v.z-.12,v.z);}`;
const efs=`precision mediump float;varying vec2 uv;uniform sampler2D tex;uniform float light;void main(){vec4 c=texture2D(tex,uv);if(c.a<.35)discard;gl_FragColor=vec4(c.rgb*light,c.a);}`;
const ep=ctx.renderer.gl.createProgram();ctx.renderer.gl.attachShader(ep,ctx.renderer.shader(ctx.renderer.gl.VERTEX_SHADER,evs));ctx.renderer.gl.attachShader(ep,ctx.renderer.shader(ctx.renderer.gl.FRAGMENT_SHADER,efs));ctx.renderer.gl.linkProgram(ep);const eb=ctx.renderer.gl.createBuffer();ctx.renderer.gl.bindBuffer(ctx.renderer.gl.ARRAY_BUFFER,eb);ctx.renderer.gl.bufferData(ctx.renderer.gl.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,.5,1,-.5,0,.5,1,-.5,1]),ctx.renderer.gl.STATIC_DRAW);const ea=ctx.renderer.gl.getAttribLocation(ep,'a'),eu={};for(let n of ['eye','enemy','yaw','pitch','aspect','light','tex','peek','uvRect','spriteWidth'])eu[n]=ctx.renderer.gl.getUniformLocation(ep,n);
function loadAtlas(src,cols,rows){const gl=ctx.renderer.gl,t=gl.createTexture(),im=new Image(),f={t,ready:false,cols,rows,w:0,h:0};im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);f.w=im.naturalWidth||im.width;f.h=im.naturalHeight||im.height;f.ready=true};im.src=src;return f}
const frontAtlas=loadAtlas('images/sprites-hd/front-blackeyes.webp',4,2);
const rearAtlas=loadAtlas('images/wanderer-rear-walk.webp',8,1);
const legacyModel=createWandererModel(ctx.renderer);
const blenderModel=createBlenderWanderer(ctx.renderer);
const activeModel=()=>blenderModel?.ready?blenderModel:legacyModel;

function drawVisitor(e,player,eyeY){
 if(!blenderModel?.ready)return false;
 blenderModel.draw({x:e.x,z:e.z,heading:e.heading,mode:e.pace>3?2:e.pace>0?0:1,phase:e.gait,player,eye:[player.px,eyeY,player.pz],red:ctx.story.red});
 return true;
}
function shadowCaster(){
 const model=activeModel();
 const player=ctx["player-state"];
 if(!model||(!blenderModel?.ready&&(!frontAtlas.ready||!rearAtlas.ready))||ctx.renderer.quality.level===0||ctx.story.stage<3||ctx.story.stage>4||ctx["shed-event"].inside||ctx["shed-event"].escaped||Math.hypot(player.px-ex,player.pz-ez)>31)return null;
 return {...model.prepare(mode,phase),origin:[ex,0,ez],heading:Math.atan2(player.px-ex,player.pz-ez)};
}
function endGame(msg){ctx.dom.$('enterShed').style.display='none';finished=true;ctx.dom.$('pause').click();ctx.dom.$('status').textContent=msg;ctx.dom.$('start').textContent='もう一度'}
let captureTime=-1,captureYaw=0,capturePitch=0,captureTesting=false,captureComplete=null;
function beginCapture(onComplete=null){if(captureTime>=0)return;captureComplete=typeof onComplete==='function'?onComplete:null;ctx["audio-system"].ksHit(4);captureTime=0;captureYaw=ctx["player-state"].yaw;capturePitch=ctx["player-state"].pitch;ctx.story.stopInput();ctx.story.clearDialogue();ctx.dom.$('enterShed').style.display='none';ctx.dom.$('captureFX').style.display='block';ctx.dom.$('captureBlack').style.opacity=0;ctx.dom.$('grabL').style.transform='translateX(-110%)';ctx.dom.$('grabR').style.transform='translateX(110%)';ctx["shed-event"].soundHit(180,.4);ctx["shed-event"].soundHit(1700,.18)}
function stepCapture(dt){captureTime+=dt;let t=captureTime,p=Math.min(1,t/.28),e=1-Math.pow(1-p,3),shake=Math.max(0,1-t)*Math.sin(t*85)*2;ctx["player-state"].yaw=captureYaw+Math.sin(t*65)*.045*Math.max(0,1-t);ctx["player-state"].pitch=capturePitch+Math.sin(t*53)*.035*Math.max(0,1-t);ctx.dom.$('grabL').style.transform='translateX('+(-110*(1-e)+shake)+'%)';ctx.dom.$('grabR').style.transform='translateX('+(110*(1-e)-shake)+'%)';ctx.dom.$('captureBlack').style.opacity=Math.max(0,Math.min(1,(t-.38)/.5));if(t>1&&t-dt<=1)ctx["shed-event"].soundHit(450,.65);if(t>1.6&&t-dt<=1.6)ctx["shed-event"].soundHit(320,.7);if(t>=3){captureTime=-1;ctx.dom.$('captureFX').style.display='none';const complete=captureComplete;captureComplete=null;if(complete)complete();else endGame('GAME OVER — もうひとりじゃない。')}}
function updateEnemy(dt){let dx=ctx["player-state"].px-ex,dz=ctx["player-state"].pz-ez,d=Math.hypot(dx,dz);if(mode===0&&d<24){mode=1;wait=.8;ctx.dom.$('hud').textContent='……いた。'}if(mode===1){wait-=dt;if(wait<=0){mode=2;ctx["shed-event"].shedVisible=true;ctx.dom.$('hud').textContent='禁足地 · Ver. 0.95'}}if(mode!==1&&d>.01){let openingChase=ctx.story.stage===4&&!ctx["shed-geometry"].testMode&&!ctx["shed-event"].escaped;let v=(mode===2?(openingChase?5.1:4.5):1.15)*dt;ex+=dx/d*v;ez+=dz/d*v;phase+=dt*(mode===2?(openingChase?16:14):5)}if(d<.85)beginCapture();}
const peekFrame={t:ctx.renderer.gl.createTexture(),ready:false};const peekImage=new Image();peekImage.onload=()=>{ctx.renderer.gl.bindTexture(ctx.renderer.gl.TEXTURE_2D,peekFrame.t);ctx.renderer.gl.texImage2D(ctx.renderer.gl.TEXTURE_2D,0,ctx.renderer.gl.RGBA,ctx.renderer.gl.RGBA,ctx.renderer.gl.UNSIGNED_BYTE,ksRoughPortrait(cutoutPeek(peekImage),900));for(let p of [ctx.renderer.gl.TEXTURE_MIN_FILTER,ctx.renderer.gl.TEXTURE_MAG_FILTER])ctx.renderer.gl.texParameteri(ctx.renderer.gl.TEXTURE_2D,p,ctx.renderer.gl.LINEAR);for(let p of [ctx.renderer.gl.TEXTURE_WRAP_S,ctx.renderer.gl.TEXTURE_WRAP_T])ctx.renderer.gl.texParameteri(ctx.renderer.gl.TEXTURE_2D,p,ctx.renderer.gl.CLAMP_TO_EDGE);peekFrame.ready=true};peekImage.src='images/peek-source.png';function drawEnemy(peek=false,visibility='normal',heading=null){
const model=activeModel();
const player=ctx['player-state'],rear=!peek&&mode!==1&&rearFacing(heading,player.px-ex,player.pz-ez),f=peek?peekFrame:rear?rearAtlas:frontAtlas;
if(!f.ready&&(!blenderModel?.ready||peek))return;
// All live actors use the rig. Keep authored cut-in portraits.
// All presets use the small rig when available; original atlas is the fallback.
if(!peek&&model&&(blenderModel?.ready||(frontAtlas.ready&&rearAtlas.ready))){
 const d=Math.hypot(player.px-ex,player.pz-ez);
 if(d<29&&(player.lamp||d<10)){
 const angle=heading?Math.atan2(heading.x,heading.z):Math.atan2(player.px-ex,player.pz-ez);
 model.draw({x:ex,z:ez,heading:angle,mode,phase,player,eye:[player.px,1.65+ctx["audio-system"].ksBob,player.pz],red:ctx.story.red,front:frontAtlas.t,rear:rearAtlas.t});return;
 }
 if(blenderModel?.ready)return;
}

const frame=rear?Math.floor(phase*2)%8:mode===1?0:(mode===2?4:0)+Math.floor(phase)%4;
const u=peek?[0,0,1,1]:[(frame%f.cols)/f.cols+.5/f.w,Math.floor(frame/f.cols)/f.rows+.5/f.h,1/f.cols-1/f.w,1/f.rows-1/f.h];
let d=Math.hypot(ex-ctx["player-state"].px,ez-ctx["player-state"].pz),dot=((ex-ctx["player-state"].px)*Math.sin(ctx["player-state"].yaw)+(ez-ctx["player-state"].pz)*Math.cos(ctx["player-state"].yaw))/Math.max(.01,d);const indoors=ctx.story.stage>=5;let l=indoors?(ctx["player-state"].lamp&&dot>.945?.78/(1+d*d*.04):.035):(ctx["player-state"].lamp&&dot>.75?.85/(1+d*d*.008):.14)*Math.max(0,1-d/(ctx["player-state"].lamp?43:13));if(!peek&&(ctx.story.stage===3||ctx.story.stage===4)){const beam=ctx["player-state"].lamp&&dot>.87?Math.min(1,(dot-.87)/.10):0;l=Math.max(.013,beam*.86/(1+d*d*.033))*Math.max(0,1-d/28);}if(rear&&indoors&&d<5)l=Math.max(l,.07*(1-d/8));if(visibility==='encounter'&&indoors&&ctx["player-state"].lamp&&dot>.88)l=Math.max(l,.72/(1+d*d*.014));if(visibility==='closet'&&indoors)l=Math.max(l,.26);if(peek)l=.62;if(l<.012)return;ctx.renderer.gl.useProgram(ep);ctx.renderer.gl.bindBuffer(ctx.renderer.gl.ARRAY_BUFFER,eb);ctx.renderer.gl.enableVertexAttribArray(ea);ctx.renderer.gl.vertexAttribPointer(ea,2,ctx.renderer.gl.FLOAT,false,8,0);ctx.renderer.gl.uniform3f(eu.eye,ctx["player-state"].px,1.65+ctx["audio-system"].ksBob,ctx["player-state"].pz);ctx.renderer.gl.uniform3f(eu.enemy,ex,peek?1.33:0,ez);ctx.renderer.gl.uniform1f(eu.peek,peek?1:0);ctx.renderer.gl.uniform1f(eu.spriteWidth,rear?.66:.92);ctx.renderer.gl.uniform4f(eu.uvRect,...u);ctx.renderer.gl.uniform1f(eu.yaw,ctx["player-state"].yaw);ctx.renderer.gl.uniform1f(eu.pitch,ctx["player-state"].pitch);ctx.renderer.gl.uniform1f(eu.aspect,ctx.renderer.c.width/ctx.renderer.c.height);ctx.renderer.gl.uniform1f(eu.light,l);ctx.renderer.gl.activeTexture(ctx.renderer.gl.TEXTURE0);ctx.renderer.gl.bindTexture(ctx.renderer.gl.TEXTURE_2D,f.t);ctx.renderer.gl.uniform1i(eu.tex,0);ctx.renderer.gl.drawArrays(ctx.renderer.gl.TRIANGLES,0,6)}
return Object.freeze({
    get shadowCaster(){return shadowCaster;},
    get beginCapture(){return beginCapture;},
    get captureTesting(){return captureTesting;},
    set captureTesting(value){captureTesting=value;},
    get captureTime(){return captureTime;},
    get drawVisitor(){return drawVisitor;},
    get drawEnemy(){return drawEnemy;},
    get endGame(){return endGame;},
    get ex(){return ex;},
    set ex(value){ex=value;},
    get ez(){return ez;},
    set ez(value){ez=value;},
    get finished(){return finished;},
    set finished(value){finished=value;},
    get mode(){return mode;},
    set mode(value){mode=value;},
    get phase(){return phase;},
    set phase(value){phase=value;},
    get stepCapture(){return stepCapture;},
    get updateEnemy(){return updateEnemy;}
});
}
