// Physical material parameters, in linear space. Existing geometry kind IDs
// remain the stable interface; future GLB assets can supply the same maps.
// Proc maps are used instead of claiming to have authored normal/ORM textures.
export const MATERIALS=Object.freeze({
  road:{kind:0,roughness:.86,metallic:0,ao:.86,height:.10},
  rice:{kind:1,roughness:.68,metallic:0,ao:.80,height:.01,transmission:.23},
  weatheredWood:{kind:2,roughness:.82,metallic:0,ao:.86,height:.04},
  emissiveWindow:{kind:3,roughness:.58,metallic:0,ao:1},
  concrete:{kind:4,roughness:.89,metallic:0,ao:.88,height:.03},
  water:{kind:5,roughness:.19,metallic:0,ao:1,height:.08},
  mud:{kind:6,roughness:.67,metallic:0,ao:.78,height:.045},
  rust:{kind:7,roughness:.74,metallic:.42,ao:.79,height:.035},
  wood:{kind:9,roughness:.77,metallic:0,ao:.84,height:.045},
  tile:{kind:10,roughness:.48,metallic:0,ao:.85,height:.045},
  plaster:{kind:11,roughness:.93,metallic:0,ao:.84,height:.035},
  timber:{kind:14,roughness:.78,metallic:0,ao:.83,height:.03},
  tatami:{kind:16,roughness:.94,metallic:0,ao:.83,height:.025},
  paper:{kind:18,roughness:.91,metallic:0,ao:.93,transmission:.15},
  fabric:{kind:20,roughness:.92,metallic:0,ao:.88,height:.015},
  steel:{kind:21,roughness:.44,metallic:.65,ao:.9,height:.02},
  shedGalvanized:{kind:26,roughness:.55,metallic:.65,ao:.86,height:.022},
  shedTimber:{kind:27,roughness:.84,metallic:0,ao:.80,height:.012},
  poleConcrete:{kind:48,roughness:.83,metallic:0,ao:.84,height:.055},
  poleSteel:{kind:49,roughness:.53,metallic:.54,ao:.86,height:.020},
  polePorcelain:{kind:50,roughness:.38,metallic:0,ao:.92,height:.008},
  shedTrim:{kind:28,roughness:.60,metallic:.68,ao:.82,height:.006},
});
const branches=Object.values(MATERIALS).map(m=>`if(abs(k-${m.kind.toFixed(1)})<.45) s=vec4(${[m.roughness,m.metallic,m.ao,m.height??0].map(x=>x.toFixed(3)).join(',')});`).join('\n');
export const roadNightGLSL=`
// Road-only light profile. The view cone and distance are independent:
 // the hotspot stays visible nearby, but beyond the beam the world vanishes.
float ksRoadBeam(float facing,float dist){
 dist=ksReachDistance(dist);
 float center=smoothstep(.865,.987,ksFacing(facing));
 float reach=1.-smoothstep(11.,28.,dist);
 return center*reach/(1.+dist*dist*.033);
}
float ksRoadFog(float dist,float y){
 return 1.-exp(-max(0.,dist/max(1.,sqrt(ksReach))-7.)*(.096+.032*exp(-max(0.,y)*.43)));
}
vec3 ksRoadHorizon(float red){
 return mix(vec3(.009,.013,.020),vec3(.018,.008,.012),red);
}
`;
export const materialGLSL=`
vec3 ksLinear(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
vec3 ksDisplay(vec3 c){return pow(max(c,vec3(0.)),vec3(1./2.2));}
vec4 ksSurface(float k){vec4 s=vec4(.85,0.,.9,.02); ${branches} return s;}
vec3 ksBRDF(vec3 base,vec3 n,vec3 l,vec3 v,float rough,float metal){
 vec3 h=normalize(l+v+vec3(.00001));float nv=max(.02,dot(n,v)),nl=max(0.,dot(n,l)),nh=max(0.,dot(n,h)),vh=max(0.,dot(v,h));
 float a=rough*rough,a2=a*a,d=nh*nh*(a2-1.)+1.;float D=a2/max(.0003,3.14159*d*d);
 float k=(rough+1.)*(rough+1.)*.125;
 float G=nv/(nv*(1.-k)+k)*nl/(nl*(1.-k)+k);
 vec3 F0=mix(vec3(.04),base,metal),F=F0+(1.-F0)*pow(1.-vh,5.);
 return ((1.-F)*(1.-metal)*base/3.14159+min(vec3(2.0),D*G*F/max(.001,4.*nv*nl)))*nl;
}
// Differentiable world-space bump, with a bounded amplitude and distance fade.
vec3 ksBump(vec3 n,vec3 p,float height,float k,float dist,float time){
 float f=1.-smoothstep(7.,19.,dist);if(f<.001||height==0.)return n;
 if(abs(k-5.)<.45){
  float a=sin(p.x*11.+p.z*3.4+time*1.4),b=cos(p.z*13.-p.x*2.6-time*1.2);
  return normalize(n+vec3(a*.105,0.,b*.075)*f);
 }
 if(k<.5){
  float gx=sin(p.x*49.+p.z*17.)*.65+sin(p.x*138.+p.z*62.)*.35;
  float gz=cos(p.z*43.-p.x*19.)*.65+cos(p.z*151.-p.x*67.)*.35;
  return normalize(n+vec3(gx,0.,gz)*height*f);
 }
 vec3 r=vec3(sin(p.x*81.+p.z*23.+p.y*13.),sin(p.y*97.+p.x*31.),cos(p.z*77.+p.y*21.+p.x*17.));
 return normalize(n+(r-n*dot(r,n))*height*f);
}
${roadNightGLSL}
vec3 ksPhysical(vec3 color,vec3 n,vec3 d,float dist,float k,float lamp,float cone,float shadow,float quality,float tm,float anger){
 vec3 v=-normalize(d);if(dot(n,v)<0.)n=-n;
 vec4 s=ksSurface(k);float rough=s.x,metal=s.y;
 if(quality>.5)n=ksBump(n,wp,s.w,k,dist,tm);
 vec3 base=ksLinear(color);
 if(abs(k-6.)<.45||k<.5){float wet=smoothstep(.60,.81,noise(wp.xz*vec2(1.8,4.)));rough=mix(rough,.32,wet*.58);}
 vec3 moonDir=normalize(vec3(-.45,.8,.28));
 vec3 sky=mix(vec3(.23,.34,.48),vec3(.37,.13,.12),anger);
 float hemi=.49+.51*max(0.,n.y);
 float contact=s.z*mix(.69,1.,smoothstep(-.22,.42,wp.y));
 vec3 radiance=(base*sky*hemi*contact+ksBRDF(base,n,moonDir,v,rough,metal)*vec3(.25,.32,.43))*.030;
 float falloff=ksRoadBeam(dot(normalize(d),forward),dist);
 radiance+=ksBRDF(base,n,v,v,rough,metal)*vec3(6.7,5.95,4.85)*lamp*falloff*shadow;
 if(abs(k-1.)<.45)radiance+=base*vec3(.28,.34,.19)*abs(dot(n,moonDir))*.018;
 if(abs(k-5.)<.45){
  float F=.022+.29*pow(1.-abs(dot(n,v)),5.);
  radiance=mix(radiance,sky*.003,F);
  float glint=pow(max(0.,dot(reflect(-moonDir,n),v)),65.);radiance+=glint*vec3(.003,.004,.005); 
 }
 // Reinhard shoulder only on highlights, retain the night exposure.
 return ksDisplay(radiance/(1.+radiance*.46));
}
`;
