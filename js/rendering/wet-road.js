// World-space wet clay. Large shallow water patches collect in broken ruts.
// The same photographic grains drive diffuse colour, height and roughness.
export const wetRoadGLSL=`
vec3 ksWetClay(vec3 n,vec3 d,float dist,float k,float lamp,float shadow,float anger){
 vec3 v=-normalize(d);if(dot(n,v)<0.)n=-n;
 vec2 q=wp.xz;
 float slow=noise(q*vec2(1.21,.51)),roughPatch=noise(q*vec2(5.1,2.73));
 float x=q.x+.064*sin(q.y*1.46)+.14*(slow-.5);
 float rut=1.-smoothstep(.065,.32,abs(abs(x)-.67)+.19*(roughPatch-.5));
 float coarse=noise(q*vec2(2.44,1.79));
 vec2 uv=q*vec2(.64,.53)+vec2(.25*slow+.08*roughPatch,.13*coarse);
 vec3 soil=ksTile(vec2(0.),uv,vec3(.246,.174,.118),dist);
 float h=dot(soil,vec3(.38,.49,.13));
 float wet=clamp(.17+.44*slow+.18*roughPatch+.33*rut+.65*(.21-h),0.,1.);
 // Water gathers where broken ruts and lower clay patches overlap.
 float channel=noise(q*vec2(4.5,1.86)+vec2(8.,14.));
 float pits=noise(q*vec2(14.3,8.6)+roughPatch);
 float water=smoothstep(.55,.74,slow*.21+coarse*.18+roughPatch*.09+rut*.21+channel*.26+pits*.10+.78*(.19-h));
 water*=.68+.32*pits;
 vec3 earth=mix(soil*vec3(1.28,1.24,1.19),vec3(.19,.122,.076),.15);
 earth*=mix(1.15,.68,wet)*(.87+.27*roughPatch);
 vec3 base=ksLinear(ksGroundTint(mix(earth,vec3(.108,.077,.051),water*.81)));
 float nearDetail=(1.-smoothstep(4.,10.,dist))*ksRelief;
 vec2 slope=vec2(0.);
 if(ksQuality>.5&&nearDetail>.001){
  float hx=dot(ksTile(vec2(0.),uv+vec2(.007,0.),soil,dist),vec3(.38,.49,.13));
  float hy=dot(ksTile(vec2(0.),uv+vec2(0.,.007),soil,dist),vec3(.38,.49,.13));
  slope=clamp(vec2(h-hx,h-hy)*1.85,vec2(-.39),vec2(.39));
 }else slope=vec2(roughPatch-.5,coarse-.5)*.24;
 vec3 clods=normalize(n+vec3(slope.x,0.,slope.y)*nearDetail);
 vec3 level=normalize(vec3(.019*sin(q.y*26.+q.x*12.),1.,.014*cos(q.y*19.-q.x*15.)));
 n=normalize(mix(clods,level,water*.96));
 float facing=max(.012,dot(v,n)),film=clamp(wet*wet*.80+water*.76,0.,1.);
 float rough=mix(.84,.225,film*clamp(ksReflection,0.,1.));
 vec3 sky=mix(vec3(.22,.32,.44),vec3(.34,.13,.12),anger);
 float beam=lamp*ksRoadBeam(dot(normalize(d),forward),dist)*shadow;
 vec3 radiance=base*sky*.024+ksBRDF(base,n,normalize(vec3(-.45,.80,.28)),v,rough,0.)*vec3(.09,.11,.15)*.032;
 radiance+=ksBRDF(base,n,v,v,rough,0.)*vec3(7.4,6.72,5.65)*beam;
 float streak=pow(facing,4.)*(.35+.65*smoothstep(.12,.36,h));
 float ridge=smoothstep(.245,.43,h)*smoothstep(.18,.59,facing);
 vec3 sheen=vec3(.094,.102,.11)*film*(.092+.65*streak+.64*ridge);
 sheen+=vec3(.102,.113,.119)*water*(.18+.52*pow(facing,3.)+.45*channel*channel+.24*pits);
 radiance+=ksReflection*(beam*sheen+sky*(.0007+.013*water)*(.08+.64*pow(1.-facing,4.)));
 return ksDisplay(radiance/(1.+radiance*.48));
}
`;
