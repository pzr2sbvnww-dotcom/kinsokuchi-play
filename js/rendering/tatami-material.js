// Material ids are exported with the procedural mesh. All noise follows surface UVs.
export const tatamiMaterialGLSL=`
vec3 ksCrawler(vec3 albedo,vec3 n,vec3 ray,float distanceToEye,float intensity,vec2 uv,float kind){
 float facing=abs(dot(n,ray));
 float fine=1.-smoothstep(1.4,5.5,distanceToEye);
 float grain=noise(uv*192.);
 float stain=.55*noise(uv*12.)+.31*noise(uv*31.)+.14*grain;
 float dry=smoothstep(.565,.68,stain);
 float sheen=.018;
 float gloss=14.;
 if(kind<51.5){
  float vein=1.-smoothstep(.008,.056,abs(noise(uv*34.+noise(uv*8.))-.49));
  albedo=mix(albedo*vec3(.87,.92,.85),vec3(.264,.184,.216),smoothstep(.46,.79,noise(uv*9.))*.62);
  albedo*=1.+fine*((grain-.5)*.23-vein*.16);
  albedo=mix(albedo,vec3(.186,.035,.025),dry*.76);
  sheen=.084+.135*dry;gloss=20.+grain*19.;
 }else if(kind<53.5){
  float twill=sin((uv.x+uv.y*.74)*952.);
  float warp=sin(uv.x*1130.)*sin(uv.y*930.);
  float fold=sin(uv.y*91.+3.4*noise(uv*vec2(11.,19.)));
  albedo*=.88+.105*fold+.125*(grain-.5)+.09*fine*(kind>52.5?twill:warp);
  albedo=mix(albedo,vec3(.15,.025,.017),dry*.86);
  sheen=.009+.047*dry;gloss=7.;
 }else if(kind<54.5){
  albedo*=.72+.58*noise(uv*vec2(275.,5.));
  sheen=.055;gloss=26.;
 }else{sheen=.023;}
 float beam=intensity*smoothstep(.68,.964,ksFacing(dot(ray,forward)))/(1.+distanceToEye*distanceToEye*.115);
 float key=.29+.89*facing+.18*max(0.,n.y);
 return albedo*(vec3(.184,.188,.204)+beam*key)+beam*vec3(1.,.91,.83)*sheen*pow(facing,gloss);
}
`;
