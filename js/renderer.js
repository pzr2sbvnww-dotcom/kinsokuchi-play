import {agedSurfacesGLSL} from "./rendering/aged-surfaces.js?v=20261225-v9";
import {tuningGLSL,TUNING_UNIFORMS,bindTuning} from "./rendering/stage-tuning.js?v=20261225-v9";
import {woodPoleGLSL} from "./rendering/wood-pole.js?v=20261224-v8";
// Feature owns its private state. Only the API below is shared.
import {surfaceTexture} from "./rendering/surface-texture.js";
import {shedGLSL} from "./rendering/shed-light.js";
import {wetRoadGLSL} from "./rendering/wet-road.js";
import {materialGLSL} from "./rendering/materials.js?v=20261225-v9";
import {PRESETS,chooseQuality} from "./rendering/quality.js";
import {createShadow,shadowGLSL} from "./rendering/shadow.js?v=20261224-v3";
export const dependencies = ["dom"];
export function init(ctx){
const c=ctx.dom.$('c'),gl=c.getContext('webgl',{alpha:false,antialias:true});if(!gl){ctx.dom.$('status').textContent='WebGLが利用できません。Safariで開いてください。';throw Error('WebGL unavailable')}
const vs=`attribute vec3 p;attribute vec3 n;attribute vec3 col;attribute vec2 uv;attribute float kind;uniform vec3 eye;uniform float yaw,pitch,aspect,ksFarm,ksTime,ksQuality,ksRelief;varying vec3 wp,N,C;varying vec2 T;varying float K;void main(){wp=p;N=n;C=col;T=uv;K=kind;if(ksFarm>.5&&kind<.5){wp.y=p.y*ksRelief;N=normalize(vec3(n.x*ksRelief,n.y,n.z*ksRelief));}if(ksFarm>.5&&abs(kind-1.)<.45&&p.y<1.5&&abs(p.x)<17.){float height=max(0.,p.y+.2);float wind=sin(p.z*.82+p.x*.65+ksTime*1.9)+.4*sin(p.z*2.4-ksTime*2.7);wp.x+=wind*height*height*.06;wp.z+=wind*height*height*.023;}vec3 d=wp-eye;float cs=cos(yaw),sn=sin(yaw),cp=cos(pitch),sp=sin(pitch);vec3 v=vec3(d.x*cs-d.z*sn,d.y,d.x*sn+d.z*cs);v=vec3(v.x,v.y*cp-v.z*sp,v.z*cp+v.y*sp);gl_Position=vec4(v.x*1.28/aspect,v.y*1.28,1.0002*v.z-.12,v.z);}`;
const fs=`precision highp float;varying vec3 wp,N,C;varying vec2 T;varying float K;uniform vec3 eye,forward;uniform vec2 roadJoin;uniform float lamp,red,houseReveal,skyAnger,ksFarm,ksQuality,ksTime,ksShedVisible;uniform sampler2D endingMaterials,endingProps,endingEye,endingRift;uniform float endingMaterialsReady,endingPropsReady,endingEyeReady,endingRiftReady,endingTime,endingDay,endingRoom;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
${shadowGLSL}
${tuningGLSL}
${materialGLSL}
${agedSurfacesGLSL}
${woodPoleGLSL}
${wetRoadGLSL}
${shedGLSL}
void main(){
 if(roadJoin.x!=0.&&wp.z*roadJoin.x>roadJoin.y)discard;
 // The impossible shed is spawned after the chase. Mask only plants inside
 // its footprint while it exists; the original terrain is otherwise intact.
 if(ksShedVisible>.5&&abs(K-1.)<.45&&wp.x>1.66&&wp.x<5.24&&wp.z>-24.24&&wp.z<-19.76)discard;
 vec3 d=wp-eye;float dist=length(d);vec3 color=C;vec3 normal=normalize(N);float torch=lamp*ksBrightness;if(K<.5&&ksFarm<.5){vec2 q=wp.xz;float broad=noise(q*1.6)*.45+noise(q*7.)*.3+noise(q*30.)*.25;float edge=1.4+.075*sin(q.y*.8)+.045*sin(q.y*3.2);float road=1.-smoothstep(edge-.13,edge+.27,abs(q.x));vec2 st=q*26.;vec2 cell=floor(st),r=fract(st)-vec2(.25+.5*hash(cell),.25+.5*hash(cell+19.));float stone=(1.-smoothstep(.14,.40,length(r*vec2(1.,1.5))))*step(.37,hash(cell+7.));float grain=noise(q*95.);vec3 dirt=vec3(.25,.225,.18)*(.58+broad*.9+grain*.19);dirt=mix(dirt,vec3(.43,.43,.39)*(.48+hash(cell+8.)*.65),stone*.76);vec3 mud=vec3(.105,.16,.105)*(.6+broad*.8);color=mix(mud,dirt,road);float puddle=smoothstep(.78,.86,noise(q*vec2(2.4,.85)))*road;color=mix(color,vec3(.14,.20,.23),puddle*.65);float crack=1.-smoothstep(.008,.027,abs(noise(q*vec2(2.1,5.2))-.48));float rut=exp(-pow((abs(q.x)-.68)/.23,2.));float damp=smoothstep(.40,.74,noise(q*vec2(3.1,.71)))*rut;
 color=mix(color,color*vec3(.61,.65,.68),damp*.62);color*=1.-crack*.29*road*(1.-smoothstep(6.,15.,dist));}else if(K>.5&&K<1.5){float vein=sin(T.x*22.)*.045;color*=.72+T.y*.46+vein;}if(K>3.5&&K<4.5){float grit=noise(vec2(wp.x*46.+wp.z*41.,wp.y*58.));float stain=noise(vec2(wp.x*19.+wp.z*17.,wp.y*.52));float damp=1.-.38*exp(-wp.y*.8);color*=damp*(.70+.36*stain+.24*grit);color*=.75+.25*abs(dot(normal,normalize(vec3(-.7,.2,.7))));}if(K>6.5&&K<7.5){float ribs=.55+.45*sin((wp.x+wp.z)*95.);float rust=noise(wp.xz*7.+wp.y*3.)*.6+noise(vec2(wp.y*45.,(wp.x+wp.z)*32.))*.4;color=mix(vec3(.18,.19,.18),vec3(.34,.12,.055),smoothstep(.25,.7,rust))*(.65+.35*ribs);}if(K>5.5&&K<6.5){vec2 q=vec2(wp.z,wp.x*2.+wp.y);float soil=noise(q*9.)*.55+noise(q*48.)*.45;float moss=smoothstep(.58,.76,noise(q*5.));float grit=step(.82,noise(q*90.));color=mix(vec3(.13,.105,.075),vec3(.29,.25,.19),soil);color=mix(color,vec3(.13,.19,.085),moss*.65);color+=grit*.085;}if(K>4.5&&K<5.5){float ripple=noise(wp.xz*vec2(5.,14.));float sheen=pow(1.-abs(normalize(d).y),3.);color=mix(vec3(.105,.105,.075),vec3(.19,.23,.25),sheen*.42+ripple*.20);}if(K>8.5&&K<9.5){color=ksSugi(color,normal,wp,dist);}if(K>9.5&&K<10.5){float rough=noise(wp.xz*42.);float grime=noise(wp.xz*3.7);color*=.62+.26*rough+.30*grime;float moss=smoothstep(.66,.9,noise(wp.xz*6.));color=mix(color,vec3(.12,.16,.115),moss*.30);vec2 tile=fract(wp.xz*vec2(3.9,4.7));color*=.69+.34*sin(tile.x*3.14159)+.12*smoothstep(.02,.12,tile.y);}if(K>10.5&&K<11.5){float plaster=noise(wp.xz*12.+wp.y*vec2(15.,7.));float stain=noise(wp.xz*1.8+wp.y*vec2(2.,.33));vec2 limeUV=ksWallUV(wp,normal);
 color*=.59+.22*plaster+.28*stain;
 color*=clamp(ksTile(vec2(0.,1.),limeUV*.47,vec3(.56,.52,.47),dist)*1.95,vec3(.48),vec3(1.34));}if(K>11.5&&K<12.5){color*=.68+.25*noise(wp.xz*19.+wp.y*10.)+.24*noise(wp.xz*3.);}if(K>13.5&&K<14.5){
 vec2 q=wp.xz;float strip=floor(q.x*3.1);
 float warp=q.x+noise(q*vec2(6.,.75))*.025;
 float grain=noise(vec2(warp*140.,q.y*2.7));
 float longGrain=noise(vec2(warp*43.,q.y*.8));
 float seams=1.-smoothstep(.007,.025,min(fract(q.x*3.1),1.-fract(q.x*3.1)));
 float join=1.-smoothstep(.006,.018,min(fract(q.y*.51+hash(vec2(strip,3.))),1.-fract(q.y*.51+hash(vec2(strip,3.)))));
 float wear=noise(q*2.1)*noise(q*7.5);
 float grime=smoothstep(.43,.74,noise(q*1.8)*.65+noise(q*5.2)*.35);
 color=ksTimber(color,q,dist,1./3.1)*(.71+.17*grain+.13*longGrain+.13*wear);
 color*=1.-max(seams*.48,join*.24);
 color=mix(color,color*vec3(.43,.50,.43),grime*.54);
}if(K>14.5&&K<15.5){
 vec2 q=vec2(abs(normal.x)>.5?wp.z:wp.x,wp.y);
 float plaster=noise(q*33.),patch=noise(q*1.35),run=noise(q*vec2(7.,.42));
 float damp=(1.-smoothstep(.0,.9,wp.y))*noise(q*2.3);
 float soot=smoothstep(2.0,3.05,wp.y)*(.40+.60*noise(q*1.8));
 // Strong damp blooms, trickling water marks and broken plaster. Coarse
 // outlines are deliberately nonuniform; the material is old, not carpeted.
 float bloom=smoothstep(.46,.72,patch*.70+noise(q*4.4)*.30);
 float mildew=smoothstep(.48,.75,noise(q*2.0)*.6+noise(q*11.)*.4);
 float drip=smoothstep(.55,.78,noise(q*vec2(31.,.7)))*smoothstep(.42,.70,noise(q*vec2(2.5,1.1)))*(.65+.35*sin(q.y*2.9));
 float chipped=smoothstep(.71,.88,noise(q*18.+vec2(7.,3.)))*bloom;
 color*=.62+.20*patch+.12*plaster+.08*run-.38*damp-.30*soot;
 color=mix(color,color*vec3(.40,.47,.35),min(.85,bloom*.65+mildew*.40+drip*.36));
 color=mix(color,color*vec3(.63,.52,.43),chipped*.55);
}if(K>15.5&&K<16.5){
 vec2 q=wp.xz;
 vec3 weave=ksTile(vec2(1.),q*vec2(.88,1.08),vec3(.55,.48,.31),dist);
 color*=clamp(weave*vec3(1.58,1.78,2.14),vec3(.32),vec3(1.34))*(.69+.34*noise(q*2.1));
}if(K>16.5&&K<17.5){
 vec2 q=abs(normal.y)>.55?wp.xz:ksWallUV(wp,normal);
 color=ksTimber(color,q,dist,.245);
}if(K>17.5&&K<18.5){
 vec2 q=vec2(abs(normal.x)>.5?wp.z:wp.x,wp.y);
 float paperGrain=noise(q*58.),stain=noise(q*5.);
 color*=.71+.16*paperGrain+.18*stain;
 color*=1.-.26*smoothstep(.74,.94,noise(q*2.1));
}if(K>18.5&&K<19.5){
 vec2 q=abs(normal.y)>.5?wp.xz:vec2(abs(normal.x)>.5?wp.z:wp.x,wp.y);
 vec2 cell=fract(q*9.);float gap=1.-smoothstep(.012,.045,min(min(cell.x,1.-cell.x),min(cell.y,1.-cell.y)));
 color*=.79+.20*noise(q*15.)-.30*gap;
}if(K>19.5&&K<20.5){
 vec2 q=abs(normal.y)>.5?wp.xz:vec2(wp.x+wp.z,wp.y);
 float fiber=.5+.5*sin(q.x*245.)*sin(q.y*201.);
 color*=.72+.16*fiber+.20*noise(q*8.)+.11*noise(q*1.8);
}if(K>20.5&&K<21.5){
 float tarnish=noise(wp.xz*21.+wp.y*31.);
 color*=.68+.37*tarnish;
}if(K>21.5&&K<22.5){color*=.75+.29*noise(wp.xz*12.+wp.y*7.);}
 if(K>22.5&&K<23.5){color*=.82+.14*noise(wp.xz*44.+wp.y*39.)+.12*noise(wp.xz*8.+wp.y*5.);}
if(K>23.5&&K<24.5){color*=.85+.14*noise(wp.xz*20.+wp.y*15.);}
if(K>24.5&&K<25.5){
 vec2 q=wp.xz;float broad=noise(q*1.4)*.55+noise(q*8.)*.30+noise(q*28.)*.15;
 vec2 st=q*26.,cell=floor(st),r=fract(st)-vec2(.25+.5*hash(cell),.25+.5*hash(cell+19.));
 float stone=(1.-smoothstep(.12,.40,length(r*vec2(1.,1.5))))*step(.40,hash(cell+7.));
 color=vec3(.24,.225,.18)*(.64+broad*.75+noise(q*95.)*.13);
 color=mix(color,vec3(.40,.39,.34)*(.55+hash(cell+8.)*.55),stone*.64);
 float moss=smoothstep(.61,.80,noise(q*1.8))*.38;
 color=mix(color,vec3(.12,.18,.095),moss);
 float puddle=smoothstep(.84,.91,noise(q*vec2(2.4,.85)));
 color=mix(color,vec3(.14,.20,.23),puddle*.45);
}

// Ending-only photographic atlases. Existing terrain and interiors keep their original material IDs.
if((K>=29.5&&K<39.5)||(K>43.5&&K<44.5)){
 float index=floor(K+.5)-30.;if(index>13.5)index=3.;else if(index>8.5)index=2.;
 vec2 coord=abs(normal.y)>.45?wp.xz:vec2(abs(normal.x)>.65?wp.z:wp.x,-wp.y);
 if(K>37.5&&K<38.5)coord*=vec2(1.3,.48);else coord*=K>34.5&&K<35.5?1.65:.85;
 vec2 tile=vec2(mod(index,3.),floor(index/3.));vec2 tc=(tile+.012+.976*fract(coord))/3.;
 vec3 tex=texture2D(endingMaterials,tc).rgb;
 if(endingMaterialsReady>.5)color=mix(tex,C,.24);
 if(K>33.5&&K<34.5)color*=vec3(.55,.51,.46);
 if(K>43.5)color=mix(tex*vec3(.92,.34,.24),C,.35);
 if(K<30.5){float wet=smoothstep(.66,.84,noise(wp.xz*vec2(1.2,1.9)));float glint=pow(1.-abs(normalize(d).y),4.);color=mix(color,color*.46+vec3(.12,.066,.065)*glint,wet*.65);}
 // Remove tiny high-frequency texture shimmer with distance without washing out nearby detail.
 color=mix(color,C*.69,smoothstep(12.,48.,dist)*.30);
 color*=.85+.23*noise(wp.xz*.46+wp.y*.3);
 if(K>38.5&&K<39.5){float rip=noise(wp.xz*vec2(7.,22.)+vec2(endingTime*.16,endingTime*.25));float reflectance=pow(1.-abs(normalize(d).y),3.);color=mix(vec3(.026,.065,.087)*(1.+rip*.38),mix(vec3(.23,.29,.34),vec3(.28,.055,.047),skyAnger),.30+reflectance*.58);color+=vec3(.055,.075,.08)*smoothstep(.62,.87,rip);}
}
if(K>=39.5&&K<43.5&&endingPropsReady>.5){
 float index=floor(K+.5)-40.;vec2 tile=vec2(mod(index,2.),floor(index/2.));
 vec4 tex=texture2D(endingProps,(tile+.003+.994*vec2(T.x,1.-T.y))/2.);
 if(tex.a<.66)discard;color=tex.rgb*(.75+.25*noise(wp.xz*.9));if(K<41.5){float gray=dot(color,vec3(.30,.59,.11));color=mix(color,vec3(gray),.24)*vec3(.61,.67,.54);}
}
if(K>13.5&&K<16.5)color=ksInteriorFinish(color,normal,wp,K,dist);
if(K>47.5&&K<50.5)color=ksPoleColor(color,normal,wp,K,dist);
 bool ground=abs(normal.y)>.42&&(K<.5||abs(K-5.)<.45||abs(K-6.)<.45||abs(K-14.)<.45||abs(K-16.)<.45||abs(K-19.)<.45||(K>=29.5&&K<32.5)||abs(K-39.)<.45);
 if(ground&&!(ksFarm>.5&&(K<.5||abs(K-6.)<.45))){color=ksGroundTint(color);float micro=noise(wp.xz*vec2(24.,31.));color*=1.+(micro-.5)*.16*(ksRelief-1.);vec3 detail=vec3(noise(wp.xz*28.)-.5,0.,noise(wp.xz*31.+17.)-.5);normal=normalize(normal+detail*.20*(ksRelief-1.));}
 float cone=smoothstep(.78,.965,ksFacing(dot(normalize(d),forward)));float scaledDist=ksReachDistance(dist);float l=torch*cone/(1.+scaledDist*scaledDist*.025);float moon=.57+.15*max(0.,dot(normal,normalize(vec3(-.5,.8,.2))));vec3 lit=color*(vec3(.62,.82,1.04)*moon+vec3(1.35,1.25,1.03)*l);if(ksFarm>.5&&((K<13.5&&abs(K-3.)>.45&&abs(K-8.)>.45)||(K>47.5&&K<50.5))){float vis=ksVisibility(d);
 if(K<.5||abs(K-6.)<.45)lit=ksWetClay(normal,d,dist,K,torch,vis,skyAnger);else lit=ksPhysical(color,normal,d,dist,K,torch,cone,vis,ksQuality,ksTime,skyAnger);}if(K>8.5&&K<9.5&&ksFarm>.5){
 // Charcoal absorbs most of the light. The dielectric BRDF otherwise
 // overwhelms the darkest wood, flattening both grain and board tint.
 float face=abs(dot(normal,normalize(d)));
 float incident=ksRoadBeam(dot(normalize(d),forward),dist)*torch;
 lit=color*(vec3(.103,.096,.10)+vec3(1.33,1.22,1.13)*sqrt(incident)*(.48+.52*face))+.095*lit;
}
if(K>13.5&&K<24.5){
 // Interior-only light grading: colder shadow, gentle warm torch, edge/height occlusion.
 float ambient=.26+.08*max(0.,dot(normal,normalize(vec3(-.4,.8,.25))));
 float ao=.78+.22*smoothstep(.0,.32,wp.y);
 float recess=wp.y<-.01?.72:1.;
 vec3 warm=vec3(1.22,1.115,.96);
 float tightCone=smoothstep(.945,.991,ksFacing(dot(normalize(d),forward)));float shortReach=1./(1.+scaledDist*scaledDist*.40);float narrowTorch=torch*tightCone*shortReach;lit=color*(vec3(.72,.80,.84)*ambient*ao*recess*.30+warm*narrowTorch*.82);
 if((K>20.5&&K<22.5)||(K>23.5&&K<24.5))lit+=color*.12*pow(max(0.,dot(normal,-normalize(d))),4.)*l;
 if(K<17.5){
  float edge=abs(dot(normal,normalize(d)));
  float vignette=.75+.25*smoothstep(.02,.52,min(abs(wp.y),abs(3.04-wp.y)));
  lit*=vignette*(.92+.17*edge);
  lit+=color*vec3(.64,.571,.492)*torch*smoothstep(.756,.961,ksFacing(dot(normalize(d),forward)))/(1.+scaledDist*scaledDist*.185);
  // Soft flashlight spill for hall landmarks; no ambient lift with lamp off.
  lit+=color*vec3(.175,.163,.14)*torch*smoothstep(.51,.895,ksFacing(dot(normalize(d),forward)))/(1.+scaledDist*scaledDist*.097);
 }
}if(K>2.5&&K<3.5)lit=mix(color,color*.06,red*step(.25,color.r));if(K>7.5&&K<8.5)lit=color;if(K>12.5&&K<13.5){float paper=.88+.12*noise(wp.xy*22.);lit=color*paper*mix(.40,.86,houseReveal);}if(K>25.5&&K<28.5)lit=ksShedLight(color,normal,d,dist,K,torch,ksFarm,skyAnger);if(K>=29.5&&K<47.5){lit+=color*(vec3(.26,.14,.115)*skyAnger+endingDay*.36+endingRoom*.28);if(K>38.5&&K<39.5)lit+=vec3(.38,.29,.22)*l*pow(noise(wp.xz*vec2(8.,19.)+endingTime*.4),4.);}
if((K<.5&&ksFarm<.5)||(abs(K-30.)<.45&&abs(normal.y)>.7&&endingDay<.5&&endingRoom<.5)){
 vec3 clay=ksWetClay(normal,d,dist,0.,torch,1.,skyAnger);
 lit=mix(lit,clay,K<.5?.93:.78);
}
if(K>44.5&&K<45.5){
 // Gravitational whirlpool: continuous in world space, with jagged turbulent
 // event horizon, inward-moving filaments and locally warped asphalt.
 vec2 v=(T-.5)*2.54;float r=length(v),ang=atan(v.y,v.x),tm=endingTime;
 float scale=.92+.13*noise(v*3.3+vec2(tm*.24,-tm*.19))+.065*sin(ang*7.+tm*2.1)+.04*sin(ang*11.-tm*1.2);
 if(r>1.24||(endingRiftReady<.5&&r>scale))discard;
 float rr=r/max(.2,scale),swirl=ang+3.7*log(max(.075,r))+tm*1.45;
 vec2 q=vec2(cos(swirl),sin(swirl))*r;
 float turbulence=noise(q*7.5+tm*.18)*.63+noise(q*22.-tm*.22)*.37;
 float ribbons=pow(.5+.5*sin(swirl*5.+rr*15.+turbulence*8.),4.);
 float fine=pow(.5+.5*sin(swirl*13.+rr*33.+turbulence*6.),8.);
 float center=smoothstep(.15,.54,rr),rim=smoothstep(.27,.65,rr)*(1.-smoothstep(.72,.99,rr));
 float pull=.22*(1.-rr)*sin(swirl*3.+rr*7.);
 vec2 bent=wp.xz*.85+vec2(cos(swirl),sin(swirl))*pull;
 vec3 asphalt=endingMaterialsReady>.5?texture2D(endingMaterials,(vec2(.012)+.976*fract(bent))/3.).rgb:vec3(.16,.15,.14);
 vec3 dusty=asphalt*vec3(.48,.40,.39)*(.57+.6*turbulence);
 vec3 abyss=vec3(.003,.002,.004)+rim*(vec3(.26,.135,.10)*ribbons+vec3(.11,.095,.09)*fine)*(.35+.65*turbulence);
 abyss+=center*vec3(.034,.026,.027)*turbulence;
 lit=mix(abyss,dusty,smoothstep(.62,1.,rr));
 if(endingRiftReady>.5){
  // The authored photographic ground VFX is twisted differentially over time.
  float rotation=tm*.48*(1.1-.62*min(r,1.2))+.10*sin(rr*16.-tm*2.6);
  vec2 warped=vec2(cos(ang+rotation),sin(ang+rotation))*r;
  warped*=1.+.045*sin(ang*6.+tm*2.2)+.035*sin(ang*11.-tm);
  vec4 art=texture2D(endingRift,warped*.455+.5);
  float alpha=art.a*(1.-smoothstep(1.02,1.24,r));
  if(rr>.66&&alpha<.08)discard;
  vec3 textured=art.rgb*vec3(.91,.78,.76)*(.80+.28*turbulence)+vec3(.065,.035,.028)*rim*fine;
  lit=mix(lit,textured,smoothstep(.06,.91,alpha)*.93);
  lit=mix(lit,vec3(.002,.001,.003),1.-smoothstep(.10,.36,rr));
 }
 }
 if(K>45.5&&K<46.5){
  if(endingEyeReady<.5)discard;vec4 pupil=texture2D(endingEye,vec2(T.x,1.-T.y));if(pupil.a<.20)discard;
  // Same image as the shrine; constant open stare in the window.
  lit=pupil.rgb*vec3(.72,.60,.57)*.72;
 }
 if(K>46.5&&K<47.5){
  float strand=1.-abs(T.x-.5)*2.;
  float smoke=noise(wp.xz*12.+wp.y*6.-endingTime*.7);
  if(strand*(.40+.80*smoke)<.30||smoke<.25)discard;
  lit=mix(vec3(.009,.006,.009),vec3(.14,.077,.067),smoke*strand);
 }
 if(ground&&!(ksFarm>.5&&(K<.5||abs(K-6.)<.45))){float glint=pow(max(0.,dot(normal,-normalize(d))),7.);lit+=vec3(.055,.060,.065)*l*glint*ksReflection;}
 if(abs(K-51.)<.45){
  float beam51=torch*smoothstep(.68,.964,ksFacing(dot(normalize(d),forward)))/(1.+dist*dist*.115);
  float face51=abs(dot(normal,normalize(d)));
  float fibres=noise(T*vec2(216.,138.));
  float rot=noise(T*16.)*.53+noise(T*49.)*.32+fibres*.15;
  float scab=smoothstep(.54,.72,rot);
  color=mix(color,color*vec3(.57,.13,.09),scab)*(.62+.55*fibres);
  color*=.8+.2*smoothstep(.01,.025,T.y);
  lit=color*(.21+beam51*(.68+1.62*face51))+vec3(.055,.048,.045)*beam51*pow(face51,10.);
 }
 float farDist=max(0.,dist-(K>=29.5?13.:24.));float groundMist=exp(-max(0.,wp.y)*.065);float haze=noise(wp.xz*.028)*.35+.83;float fog=1.-exp(-farDist*(.008+.008*groundMist)*haze);vec3 sceneFog=mix(vec3(.047,.066,.086),vec3(.077,.025,.031),skyAnger);vec3 result=mix(lit,sceneFog,min(fog,.96));if(K>8.5&&K<12.5){result=mix(sceneFog*.94,result,houseReveal);}
 if(ksFarm>.5){
  vec3 night=ksRoadHorizon(skyAnger);
  if(abs(K-3.)<.45)lit*=.23;
  else if((K>=13.5&&(K<25.5||(K>28.5&&K<47.5)))||abs(K-8.)<.45)lit*=.08+.75*torch*ksRoadBeam(dot(normalize(d),forward),dist);
  result=mix(lit,night,ksRoadFog(dist,wp.y));
  if(K>8.5&&K<13.5)result=mix(night,result,houseReveal);
 }
 gl_FragColor=vec4(result,1.);}`;
function shader(type,src){let o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o}let program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const skyVS=`attribute vec2 a; varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}`;
const skyFS=`precision highp float;varying vec2 v;uniform float yaw,pitch,aspect,red,anger,dawn,photoReady,skyTime,roadNight;uniform sampler2D photoClouds;
float skyHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float skyNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(skyHash(i),skyHash(i+vec2(1,0)),f.x),mix(skyHash(i+vec2(0,1)),skyHash(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec3 q=normalize(vec3(v.x*aspect/1.28,v.y/1.28,1.));float cp=cos(pitch),sp=sin(pitch),cs=cos(yaw),sn=sin(yaw);
 vec3 r=vec3(q.x,q.y*cp+q.z*sp,q.z*cp-q.y*sp);r=vec3(r.x*cs+r.z*sn,r.y,-r.x*sn+r.z*cs);
 float h=max(0.,r.y);vec3 color=mix(vec3(.048,.066,.086),vec3(.012,.019,.047),smoothstep(0.,.57,h));
 if(anger>0.){
  vec2 p=r.xz*vec2(4.5,5.2)+vec2(h*8.,h*3.2);
  float n=skyNoise(p)*.55+skyNoise(p*2.65+13.7)*.30+skyNoise(p*6.3-8.2)*.15;
  float cloud=smoothstep(.31,.71,n+.07*sin(h*19.+r.x*3.)-.09*anger);
  vec3 dark=vec3(.019,.005,.011)*(1.-anger*.35),scarlet=vec3(.08+anger*.30,.029-anger*.018,.039-anger*.020);
  vec3 blood=mix(dark,scarlet,cloud)*(1.-.26*smoothstep(.05,.85,h));
  blood+=vec3(.24,.052,.032)*dawn*exp(-h*13.)*(.46+.4*n);
  if(photoReady>.5){
   vec2 uv=vec2(fract(atan(r.x,r.z)/6.2831853+.5+skyTime*.00009),clamp(.91-asin(h)*.56,.02,.99));
   vec3 photo=texture2D(photoClouds,uv).rgb;
   float luminance=dot(photo,vec3(.52,.35,.13));
   vec3 grade=mix(vec3(luminance*.70,luminance*.46,luminance*.55),photo,smoothstep(.55,1.,anger));
   blood=mix(blood*.4,grade*(.69+anger*.73),.9);
   blood+=vec3(.24,.052,.032)*dawn*exp(-h*13.)*.62;
  }
  color=mix(color,blood,min(1.,anger*1.48));
 }
 // Match the terrain's distance fog, and put distant silhouettes in the same atmosphere.
 vec3 horizon=mix(vec3(.047,.066,.086),vec3(.077,.025,.031),anger);
 color=mix(horizon,color,smoothstep(0.,.15,h));
 float az=atan(r.x,r.z);
 float farRidge=.095+.025*sin(az*3.+1.5)+.016*sin(az*7.+.8)+.006*sin(az*17.+2.1);
 float midRidge=.067+.022*sin(az*4.-.6)+.015*sin(az*9.+2.)+.005*sin(az*23.);
 float nearRidge=.042+.019*sin(az*5.+.4)+.012*sin(az*11.-1.)+.006*sin(az*27.);
 float mountainBase=smoothstep(-.005,.023,r.y);
 color=mix(color,horizon*.88,mountainBase*(1.-smoothstep(farRidge-.004,farRidge+.004,r.y))*.90);
 color=mix(color,horizon*.73,mountainBase*(1.-smoothstep(midRidge-.003,midRidge+.003,r.y))*.94);
 color=mix(color,horizon*.57,mountainBase*(1.-smoothstep(nearRidge-.002,nearRidge+.002,r.y))*.94);
 vec3 m=normalize(vec3(-.30,.26,.92));float d=length(r-m);float halo=exp(-d*15.)*.105+exp(-d*49.)*.12;
 float disk=1.-smoothstep(.014,.017,d);float crater=sin(r.x*740.)*sin(r.y*570.)*.07;
 color+=mix(vec3(.52,.65,.82),vec3(.35,.035,.025),red)*halo;
 color=mix(color,mix(vec3(.77,.83,.88),vec3(.65,.055,.045),red)+crater,disk);
 if(roadNight>.5){
  vec3 ambient=mix(vec3(.009,.013,.020),vec3(.018,.008,.012),anger);
  // Preserve the moon and faint cloud shapes, without tracing distant terrain.
  color=mix(ambient,color*.27,smoothstep(0.,.20,h));
  color=mix(color,mix(vec3(.48,.55,.65),vec3(.40,.030,.028),red),disk*.85);
 }
 gl_FragColor=vec4(color,1.);
}`;
const skyProgram=gl.createProgram();gl.attachShader(skyProgram,shader(gl.VERTEX_SHADER,skyVS));gl.attachShader(skyProgram,shader(gl.FRAGMENT_SHADER,skyFS));gl.linkProgram(skyProgram);if(!gl.getProgramParameter(skyProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(skyProgram));const skyBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,skyBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const skyA=gl.getAttribLocation(skyProgram,'a'),skyU={};for(let n of ['yaw','pitch','aspect','red','anger','dawn','photoReady','photoClouds','skyTime','roadNight'])skyU[n]=gl.getUniformLocation(skyProgram,n);
const photoTexture=gl.createTexture();let photoReady=false;
const photoImage=new Image();photoImage.onload=()=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,photoTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photoImage);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);photoReady=true};photoImage.src='images/endings/sky-clouds.webp?v=20261218-art4';
let roadNight=false;
const skyAngerLocation=gl.getUniformLocation(program,'skyAnger');
function drawSky({yaw,pitch,red,buf,anger=red?.38:0,dawn=0,photo=false,time=0}){gl.disable(gl.DEPTH_TEST);gl.useProgram(skyProgram);gl.bindBuffer(gl.ARRAY_BUFFER,skyBuf);gl.enableVertexAttribArray(skyA);gl.vertexAttribPointer(skyA,2,gl.FLOAT,false,8,0);gl.uniform1f(skyU.yaw,yaw);gl.uniform1f(skyU.pitch,pitch);gl.uniform1f(skyU.aspect,c.width/c.height);gl.uniform1f(skyU.red,red);gl.uniform1f(skyU.anger,anger);gl.uniform1f(skyU.dawn,dawn);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,photoTexture);gl.uniform1i(skyU.photoClouds,0);gl.uniform1f(skyU.photoReady,photo&&photoReady?1:0);gl.uniform1f(skyU.skyTime,time);gl.uniform1f(skyU.roadNight,roadNight?1:0);gl.drawArrays(gl.TRIANGLES,0,3);gl.useProgram(program);bindMud();gl.uniform1f(skyAngerLocation,anger);gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(let [name,size,offset] of [['p',3,0],['n',3,3],['col',3,6],['uv',2,9],['kind',1,11]]){let loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,48,offset*4)}gl.enable(gl.DEPTH_TEST);}
let qualityName=chooseQuality();
const ksUniform={};for(const n of ['ksFarm','ksQuality','ksTime','ksShedTex','ksShedNormal','ksShedReady','ksShedVisible','ksMudTex','ksMudReady',...TUNING_UNIFORMS])ksUniform[n]=gl.getUniformLocation(program,n);
const shadow=createShadow(gl,shader,program);
const shedMap=surfaceTexture(gl,new URL('./rendering/assets/shed-surfaces.png',import.meta.url).href,[117,111,102,175]);
const shedNormal=surfaceTexture(gl,new URL('./rendering/assets/shed-normal.png',import.meta.url).href,[128,128,25,255]);
const mudMap=surfaceTexture(gl,new URL('./rendering/assets/earth-cedar-v7.jpg',import.meta.url).href,[75,50,34,255]);
function bindMud(){mudMap.bind(0);gl.uniform1i(ksUniform.ksMudTex,0);gl.uniform1f(ksUniform.ksMudReady,mudMap.ready?1:0);}
function beginFrame({farm=false,time=0,eye=[0,0,0],yaw=0,pitch=0,lamp=false,casters=[],shedVisible=false}={}){
 roadNight=farm;gl.useProgram(program);bindTuning(gl,ksUniform);gl.uniform1f(ksUniform.ksFarm,farm?1:0);gl.uniform1f(ksUniform.ksQuality,PRESETS[qualityName].level);gl.uniform1f(ksUniform.ksTime,time);gl.uniform1f(ksUniform.ksShedVisible,shedVisible?1:0);
 shedMap.bind(5);shedNormal.bind(6);gl.uniform1i(ksUniform.ksShedTex,5);gl.uniform1i(ksUniform.ksShedNormal,6);gl.uniform1f(ksUniform.ksShedReady,shedMap.ready&&shedNormal.ready?1:0);bindMud();
 if(farm&&lamp&&PRESETS[qualityName].shadow)shadow.pass({eye,yaw,pitch,casters,w:c.width,h:c.height,resolution:PRESETS[qualityName].shadow});else shadow.off();
}
function setQuality(name){if(!Object.hasOwn(PRESETS,name))return false;qualityName=name;try{localStorage.setItem('ks-quality',name);}catch{}return true;}
let arr=[],seed=54321;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}function vert(p,n,col,uv,k){arr.push(...p,...n,...col,...uv,k)}function tri(a,b,c,col,k=2,uv=[[0,0],[1,0],[.5,1]]){let u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1;n=n.map(x=>x/len);[a,b,c].forEach((p,i)=>vert(p,n,col,uv[i],k))}function quad(a,b,c,d,col,k=2){tri(a,b,c,col,k,[[0,0],[1,0],[1,1]]);tri(a,c,d,col,k,[[0,0],[1,1],[0,1]])}
return Object.freeze({
    get beginFrame(){return beginFrame;},
    get quality(){return PRESETS[qualityName];},
    get roadNight(){return roadNight;},
    get qualityName(){return qualityName;},
    get setQuality(){return setQuality;},
    get arr(){return arr;},
    set arr(value){arr=value;},
    get c(){return c;},
    get drawSky(){return drawSky;},
    get gl(){return gl;},
    get program(){return program;},
    get quad(){return quad;},
    get rnd(){return rnd;},
    get shader(){return shader;},
    get tri(){return tri;}
});
}
