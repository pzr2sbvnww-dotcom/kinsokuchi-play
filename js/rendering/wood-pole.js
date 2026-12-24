// Original procedural surfaces: dark oiled/charred cedar, exposed end grain,
// weathered utility-pole concrete and corroding bands. No extra texture units.
export const woodPoleGLSL=`
vec3 ksSugi(vec3 color,vec3 n,vec3 p,float dist){
 vec2 q=abs(n.y)>.65?p.xz:ksWallUV(p,n);
 // Exposed ends of beams, rails and the narrow diagonal shadows under the eaves.
 if(abs(n.y)<.55&&(abs(p.y-1.5)<.062||abs(p.y-2.84)<.09||abs(p.y-3.10)<.07))q=q.yx;
 float rain=noise(q*vec2(16.,.51))*.6+noise(q*vec2(54.,2.2))*.4;
 float damp=(1.-smoothstep(.12,1.1,p.y))*smoothstep(.26,.69,rain);
 float split=smoothstep(.76,.88,noise(q*vec2(104.,1.72)))*smoothstep(.36,.6,rain);
 vec3 cedar=ksTimber(color,q,dist,.29);
 return mix(cedar,cedar*vec3(.39,.55,.44),damp)*(.87+.24*rain-.54*split);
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
