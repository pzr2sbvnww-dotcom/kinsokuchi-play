// Shed-only texture response. Skin has its own rest-space map in wanderer-skin.
// Existing ending atlases 1–4 and shadow map 7 remain untouched (WebGL1 min 8).
export const shedGLSL=`
uniform sampler2D ksShedTex,ksShedNormal;
uniform float ksShedReady;
vec3 ksShedLight(vec3 fallback,vec3 n,vec3 d,float dist,float k,float lamp,float farm,float anger){
 vec3 v=-normalize(d);if(dot(n,v)<0.)n=-n;
 float wood=step(26.5,k)*(1.-step(27.5,k)),trim=step(27.5,k);
 vec2 q=wood>.5?T*vec2(2.8,.85):T*vec2(1.08,.63);
 // Each tile is 256x256; inset by two texels for mip/filter separation.
 vec2 uv=vec2((wood+.008+fract(q.x)*.984)*.5,.008+fract(q.y)*.984);
 vec4 a=vec4(fallback,mix(.55,.84,wood));
 vec3 data=vec3(.5,.5,.10);
 if(ksShedReady>.5){a=texture2D(ksShedTex,uv);data=texture2D(ksShedNormal,uv).rgb;}
 float dirt=data.b;
 vec3 base=ksLinear(a.rgb)*mix(.76,1.1,noise(wp.xz*.65+wp.y*.7));
 float bottom=1.-smoothstep(.04,.48,wp.y);
 base*=1.-bottom*.28;
 float rough=clamp(a.a+bottom*.09+trim*.04,.32,.98);
 float metal=(1.-wood)*mix(.76,.08,dirt)*(1.-bottom*.30);
 vec3 du=normalize(cross(abs(n.y)>.96?vec3(1.,0.,0.):vec3(0.,1.,0.),n)),dv=cross(n,du);
 float detail=1.-smoothstep(4.,12.,dist);
 n=normalize(n+detail*(du*(data.r-.5)+dv*(data.g-.5))*mix(.55,.80,wood));
 float visibility=ksVisibility(d);
 float beam=ksRoadBeam(dot(normalize(d),forward),dist)*lamp*visibility;
 vec3 sky=mix(vec3(.21,.30,.43),vec3(.32,.12,.11),anger);
 float hemi=.55+.45*max(0.,n.y);
 vec3 radiance=base*sky*hemi*(farm>.5?.042:.025)*(1.-bottom*.20);
 // Galvanized regions reflect more sharply; rust and untreated timber stay diffuse.
 radiance+=ksBRDF(base,n,v,v,rough,metal)*vec3(6.1,5.48,4.68)*beam;
 // Diffuse approximation for dust and zinc's broad sky reflection.
 radiance+=base*(1.-wood)*metal*vec3(.022,.026,.033)*(farm>.5?1.:.36)*hemi;
 return ksDisplay(radiance/(1.+radiance*.46));
}
`;
