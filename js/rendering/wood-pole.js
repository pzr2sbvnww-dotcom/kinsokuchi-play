// Original procedural surfaces: dark oiled/charred cedar, exposed end grain,
// weathered utility-pole concrete and corroding bands. No extra texture units.
export const woodPoleGLSL=`
vec3 ksSugi(vec3 color,vec3 n,vec3 p,float dist){
 vec2 q=abs(n.y)>.65?p.xz:vec2(abs(n.x)>.65?p.z:p.x,p.y);
 float board=hash(vec2(floor(q.x*3.2),floor(p.z*.37)));
 float w=noise(q*vec2(6.,.55));
 float grain=noise(vec2(q.x*134.+w*2.8,q.y*2.8))*.55+noise(q*vec2(42.,1.4))*.45;
 float pores=pow(noise(q*vec2(185.,4.)),5.);
 float grainFade=1.-smoothstep(8.,25.,dist);
 float charPatch=smoothstep(.38,.82,noise(q*vec2(5.2,1.2)));
 float knot=pow(noise(vec2(q.x*8.,q.y*2.)),9.);
 vec3 pigment=color*mix(vec3(.64,.59,.56),vec3(1.14,.99,.87),board);
 pigment*=mix(.70,1.19,grain)*mix(.77,1.06,charPatch);
 pigment*=1.-grainFade*(.36*pores+.36*knot);
 return pigment;
}
vec3 ksPoleColor(vec3 color,vec3 n,vec3 p,float k,float dist){
 if(abs(k-48.)<.45){
  vec2 q=vec2(abs(n.x)>.65?p.z:p.x,p.y);
  float aggregate=noise(q*vec2(137.,118.)),pore=pow(noise(q*vec2(185.,163.)),7.);
  float streak=noise(q*vec2(42.,.9))*.58+noise(q*vec2(10.,.26))*.42;
  float stain=smoothstep(.47,.81,streak),moss=(1.-smoothstep(.12,1.42,p.y))*smoothstep(.4,.72,noise(q*6.));
  float seam=1.-smoothstep(.008,.034,abs(fract(p.y/.91)-.5));
  vec3 concrete=mix(vec3(.38,.37,.345),vec3(.22,.235,.218),stain);
  concrete=mix(concrete,vec3(.13,.155,.105),moss*.74);
  concrete*=.78+.33*aggregate-.29*pore-.12*seam;
  float dirt=1.-smoothstep(.1,.82,p.y);return concrete*(1.-dirt*.29);
 }
 if(abs(k-49.)<.45){float oxidation=smoothstep(.38,.76,noise(p.xz*38.+p.y*28.));return mix(color,vec3(.27,.11,.048),oxidation*.75)*(.75+.24*noise(p.xz*110.+p.y*81.));}
 return color*(.75+.25*noise(p.xz*87.+p.y*74.));
}
`;
