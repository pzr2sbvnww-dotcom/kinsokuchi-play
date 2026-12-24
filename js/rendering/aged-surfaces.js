// Original four-tile photo-style atlas. Mirrored edges + an inset leave a
// mip guard around every tile. All coordinates are anchored in world space.
export const agedSurfacesGLSL=`
uniform sampler2D ksMudTex;
uniform float ksMudReady;
vec3 ksTile(vec2 tile,vec2 uv,vec3 fallback,float dist){
 if(ksMudReady<.5||dist>20.)return fallback;
 vec2 mirror=1.-abs(fract(uv*.5)*2.-1.);
 vec3 tex=texture2D(ksMudTex,(tile+.042+.916*mirror)*.5).rgb;
 return mix(tex,fallback,smoothstep(10.,20.,dist));
}
vec2 ksWallUV(vec3 p,vec3 n){return vec2(abs(n.x)>.55?p.z:p.x,p.y);}
vec3 ksTimber(vec3 c,vec2 q,float dist,float width){
 float plank=floor(q.x/width),id=hash(vec2(plank,13.));
 float u=q.x/width-plank;
 float wave=noise(vec2(q.x*5.5,q.y*.67));
 vec2 uv=vec2(u*.355+id*2.4+.037*wave,q.y*.74+hash(vec2(plank,7.))*4.);
 vec3 grain=ksTile(vec2(1.,0.),uv,vec3(.28,.17,.105),dist);
 float fibre=clamp(dot(grain,vec3(1.52,2.14,.65)),.27,2.25);
 float crack=1.-smoothstep(.0,.028,min(u,1.-u));
 float scuff=noise(vec2(uv.x*82.,uv.y*2.1));
 vec3 stained=mix(vec3(.80,.76,.74),vec3(1.12,1.025,.91),id);
 return c*stained*(.28+.86*fibre)*(.80+.33*scuff)*(1.-.63*crack);
}
// A few localised, absorbed marks. Place them on physical surfaces rather
// than on the camera. Edges, satellites and gravity streaks share a seed.
float ksOxide(vec2 q,float vertical){
 float fall=clamp(-q.y,0.,1.);
 vec2 smear=vec2(q.x+.28*q.y+.12*sin(q.y*8.),q.y);
 float radius=length(smear*vec2(1.14,1.48));
 if(radius>1.74)return 0.;
 float pool=noise(q*4.5)*.38+noise(q*13.)*.19+noise(q*49.)*.11;
 float body=1.-smoothstep(.28,.67,radius-1.48*pool+.47);
 body*=.42+.58*smoothstep(.21,.61,noise(q*vec2(9.,5.))+noise(q*24.)*.22);
 float brush=length((smear-vec2(.39,.15))*vec2(1.35,3.87));
 body=max(body,(1.-smoothstep(.24,.76,brush-pool+.26))*.82);
 vec2 dots=q*11.;vec2 cell=floor(dots);
 vec2 local=fract(dots)-vec2(.16+.68*hash(cell),.16+.68*hash(cell+19.));
 float spatter=(1.-smoothstep(.026,.15*hash(cell+2.)+.045,length(local)))*step(.47,hash(cell+3.))*(1.-smoothstep(.45,1.55,radius));
 float track=q.x*10.+.12*noise(q*7.);
 float run=hash(vec2(floor(track),7.));
 float drip=(1.-smoothstep(.035,.12,abs(fract(track)-.5)))*step(.15,run)*step(0.,-q.y)*(1.-smoothstep(.24,.63,abs(q.x)))*(1.-smoothstep(run*1.46,run*1.46+.07,fall-q.y*.22));
 return clamp(max(body,max(spatter,vertical*drip))*(.65+.35*noise(q*23.)),0.,1.);
}
vec3 ksInteriorFinish(vec3 c,vec3 n,vec3 p,float k,float dist){
 bool horizontal=abs(n.y)>.55;
 vec2 q=horizontal?p.xz:ksWallUV(p,n);
 float stain=0.;
 if(k<14.5||abs(k-16.)<.45){
  if(!horizontal||p.y>.13||p.y<-.07)return c;
  vec2 spot=p.x>10.?(p.z<3.?vec2(21.62,.23):vec2(19.35,5.46)):p.x< -1.5?vec2(-3.45,4.49):p.x>1.5?vec2(3.28,5.74):vec2(.23,3.82);
  vec2 r=q-spot;
  r.x+=.12*sin(r.y*6.);
  stain=ksOxide(r*vec2(2.28,1.42),0.);
  if(abs(p.x)<1.38)stain=max(stain,ksOxide((q-vec2(-.45,6.8))*vec2(3.6,1.44),0.));
 }else if(abs(k-15.)<.45){
  float seed=hash(vec2(floor((abs(n.x)>.55?p.x:p.z)*2.),2.));
  vec2 uv=q*vec2(.48,.465)+vec2(seed*3.,.11);
  uv.x+=.072*noise(q*1.8);
  vec3 lime=ksTile(vec2(0.,1.),uv,vec3(.57,.53,.44),dist);
  c*=clamp(lime*vec3(1.84,1.93,2.04),vec3(.24),vec3(1.54));
  float tide=1.-smoothstep(.18,.74,p.y-.32*noise(q*3.1));
  c*=1.-.47*tide;
  if(!horizontal&&abs(n.x)>.55){
   if(abs(p.x-.81)<.22)stain=ksOxide((q-vec2(2.72,1.55))*vec2(2.9,1.95),1.);
   if(abs(p.x+.56)<.22)stain=ksOxide((q-vec2(5.96,1.83))*vec2(2.4,1.57),1.);
   if(abs(p.x-22.88)<.3)stain=ksOxide((q-vec2(1.28,1.66))*vec2(1.93,1.56),1.);
  }else if(!horizontal){
   float x=p.x>10.?20.48:p.x<0.?-3.03:3.81;
   if(abs(p.z-3.45)<.24||p.z>6.72)stain=ksOxide((q-vec2(x,1.55))*vec2(1.88,1.7),1.);
  }
 }
 if(stain>.001){
  float density=(noise(q*19.)*.47+.53)*(.46+1.52*c.r);
  vec3 oxide=vec3(.182,.023,.015)*density;
  c=mix(c,oxide,min(.96,stain*1.28));
 }
 return c;
}
`;
