// Wet clay is road-only. A packed world-space map modulates micro relief,
// retained moisture and clay pigment; larger wheel-rut pools are continuous
// across chunks. The cracked dry-road appearance survives in nonfarm scenes.
export const wetRoadGLSL=`
uniform sampler2D ksMudTex;
uniform float ksMudReady;
vec3 ksWetClay(vec3 n,vec3 d,float dist,float k,float lamp,float shadow,float anger){
 vec3 v=-normalize(d);if(dot(n,v)<0.)n=-n;
 vec2 q=wp.xz;float road=1.-step(.5,k);
 float rut=exp(-pow(abs(abs(q.x)-.68)/.235,2.))*road;
 float slow=noise(q*vec2(1.3,.43)),broken=noise(q*vec2(5.4,1.6));
 vec4 map=vec4(.5,.5,.5,.5);
 if(ksMudReady>.5)map=texture2D(ksMudTex,q*vec2(.85,.57));
 float wet=clamp(.24+.37*slow+.32*map.b+.23*rut,0.,1.);
 float pool=smoothstep(.38,.72,slow*.62+broken*.24+.29*rut)*rut;
 float film=clamp(wet*wet*(.72+.28*map.b)+pool*.35,0.,1.);
 // Deep brown, compacted road and waterlogged shoulders, not gravel dust.
 vec3 dry=vec3(.30,.239,.178),moist=vec3(.175,.126,.083);
 vec3 base=ksLinear(ksGroundTint(mix(dry,moist,wet)*( .76+.48*map.a)));
 base*=mix(1.,.70,pool);
 base=mix(base,base*vec3(.91,.96,.88),1.-road);
 float fine=1.-smoothstep(5.,16.,dist);
 vec3 micro=vec3(map.r-.5,0.,map.g-.5)*fine*mix(1.1,.35,wet)*(1.-pool*.9);
 // Film fills the clod relief in wet spots; tiny water ripples are not
 // geometry changes and are limited to isolated wheel-rut puddles.
 vec3 bump=normalize(mix(vec3(0.,1.,0.),n,ksRelief)+micro*ksRelief);
 vec3 level=normalize(vec3(.027*sin(q.y*21.+q.x*8.),1.,.025*cos(q.y*13.-q.x*18.)));
 n=normalize(mix(bump,level,pool*.86));
 float rough=mix(.78,.27,wet);rough=mix(rough,.12,pool*.9);rough=mix(.83,rough,clamp(ksReflection,0.,1.));
 float facing=max(.015,dot(v,n)),fresnel=.02+.20*pow(1.-facing,4.);
 vec3 sky=mix(vec3(.22,.32,.44),vec3(.34,.13,.12),anger);
 float beam=lamp*ksRoadBeam(dot(normalize(d),forward),dist)*shadow;
 vec3 moonDir=normalize(vec3(-.45,.80,.28));
 vec3 radiance=base*sky*.020+ksBRDF(base,n,moonDir,v,rough,0.)*vec3(.09,.11,.15)*.032;
 radiance+=ksBRDF(base,n,v,v,rough,0.)*vec3(7.1,6.5,5.55)*beam;
 // A thin wet-film broad lobe and broken reflected sky, kept dark outside
 // the flashlight; not a mirror or a screen-space reflection.
 // Flashlight water film: broad near-coaxial sheen and narrow moving ripple highlights.
 vec3 reflectionNormal=normalize(mix(vec3(0.,1.,0.),level,.55));
 float soft=pow(max(0.,dot(reflectionNormal,v)),2.8);
 float glint=pow(max(0.,dot(reflectionNormal,v)),14.);
 float brokenFilm=.73+.27*noise(q*vec2(23.,9.));
 radiance+=ksReflection*beam*film*brokenFilm*(vec3(.095,.102,.106)*(.30+.70*soft)+vec3(.37,.39,.40)*glint*pool);
 radiance+=ksReflection*sky*(.0015+.033*pool)*fresnel;
 return ksDisplay(radiance/(1.+radiance*.48));
}
`;
