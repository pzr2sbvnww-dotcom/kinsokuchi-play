import {endingSky} from './sky-palette.js';
import {createEndingSprites} from './sprites.js?v=20261218-rift3';
import {NORTH_TRAP,FIELD_TRAP,FIELD_MEET,pathCenter,smooth,landscapeFor,activeRifts,encroachedScarecrow,LOOP_SHED} from './journey.js?v=20261218-rift3';
import {createRiftVisual} from './rift-visual.js?v=20261218-rift3';
// Small, lazy-built scene meshes. The existing renderer owns the GPU program.
// No original terrain or room buffers are mutated.
export const dependencies=['wanderer','renderer','terrain','farmhouse-interior'];
export function init(ctx){
 const R=ctx.renderer,{gl,program,c}=R,U=ctx.terrain.U,cache=new Map(),sprites=createEndingSprites(R),riftVisual=createRiftVisual(R);let guideZ=null,guideGait=0;
 const dirt=[.22,.18,.13],wood=[.23,.17,.11],stone=[.37,.39,.36], grass=[.16,.24,.12];
 const textures={};for(const name of ['materials','props']){
  const asset={texture:gl.createTexture(),ready:false};textures[name]=asset;
  const img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,asset.texture);const pot=document.createElement('canvas');pot.width=pot.height=name==='materials'?2048:1024;pot.getContext('2d').drawImage(img,0,0,pot.width,pot.height);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pot);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);asset.ready=true};img.src='images/endings/'+name+'.webp?v=20261218-art4';
 }
 const eyeTexture={texture:gl.createTexture(),ready:false},eyeImage=new Image();
 eyeImage.onload=()=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,eyeTexture.texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,eyeImage);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);eyeTexture.ready=true};eyeImage.src='images/endings/shrine-eye.webp?v=20261218-art4';
 const riftTexture={texture:gl.createTexture(),ready:false},riftImage=new Image();
 riftImage.onload=()=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,riftTexture.texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,riftImage);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);riftTexture.ready=true};riftImage.src='images/endings/north-rift.webp?v=20261218-rift3';
 const materialUniform=Object.fromEntries(['endingMaterials','endingProps','endingMaterialsReady','endingPropsReady','endingTime','endingDay','endingRoom','endingEye','endingEyeReady','endingRift','endingRiftReady'].map(k=>[k,gl.getUniformLocation(program,k)]));
 function build(name){
  const north=name==='road-journey',field=name==='field-journey',extent=north?350:field?128:100;
  const old=R.arr;R.arr=[];const actors=[];let seed=1983;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const q=R.quad,t=R.tri;
  function box(x,y,z,w,h,d,col,k=2){const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],cc=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],C=[cc[0],y+h,cc[2]],E=[e[0],y+h,e[2]];q(a,b,B,A,col,k);q(b,cc,C,B,col,k);q(cc,e,E,C,col,k);q(e,a,A,E,col,k);q(A,B,C,E,col,k)}
  function tube(x,y,z,r,h,col,top=r*.8,k=33){for(let i=0;i<12;i++){let a=i*Math.PI/6,b=(i+1)*Math.PI/6;q([x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[x+top*Math.cos(b),y+h,z+top*Math.sin(b)],[x+top*Math.cos(a),y+h,z+top*Math.sin(a)],col,k)}}
  function orb(x,y,z,rx,ry,rz,col,k=2){for(let lat=0;lat<8;lat++)for(let i=0;i<12;i++){let a=-Math.PI/2+lat*Math.PI/8,b=a+Math.PI/8,u=i*Math.PI/6,v=u+Math.PI/6;const f=(l,o)=>[x+rx*Math.cos(l)*Math.cos(o),y+ry*Math.sin(l),z+rz*Math.cos(l)*Math.sin(o)];q(f(a,u),f(a,v),f(b,v),f(b,u),col,k)}}
  function card(x,y,z,w,h,k,angle=0){
   const a=Math.cos(angle)*w*.5,b=Math.sin(angle)*w*.5;
   q([x-a,y,z-b],[x+a,y,z+b],[x+a,y+h,z+b],[x-a,y+h,z-b],[.3,.31,.24],k);
  }
  function crossCard(x,y,z,w,h,k,angle=0){card(x,y,z,w,h,k,angle);card(x,y,z,w,h,k,angle+Math.PI*.5)}
  function actor(x,z,type='mio',lying=false){
   if(type.startsWith('villager-withered')){if(sprites.ready(type)){actors.push({x,z,type,h:.49,heading:Math.PI});return}type='villager';lying=true}
   if((type==='villager'&&lying)||type==='villager-crouch'){const v=type==='villager-crouch'?'villager-crouch':'villager-fallen';if(sprites.ready(v)){actors.push({x,z,type:v,h:v==='villager-crouch'?.93:.49,heading:Math.PI});return}type='villager';lying=true}
   if(type.startsWith('mio-')&&sprites.ready(type)){actors.push({x,z,type,h:type==='mio-rift'?1.30:1.48,heading:Math.PI,y:type==='mio-rift'?-.04:-.17});return}
   if(type.startsWith('mio-'))type='mio';
   if(type==='soumei'&&sprites.ready('soumei')){actors.push({x,z,type,h:1.86,heading:Math.PI});return}
   if(type==='mio'&&!lying&&sprites.ready('mio')){actors.push({x,z,type,h:1.59,heading:Math.PI,y:name==='road-rift'?-.25:0});return}
   const skin=type==='villager'?[.44,.39,.29]:[.64,.53,.44], cloth=type==='mio'?[.13,.18,.24]:type==='soumei'?[.64,.60,.49]:[.27,.22,.16];
   if(lying){orb(x,.22,z,.26,.18,.68,cloth);orb(x,.22,z-.72,.16,.15,.17,skin);return}
   tube(x,0,z,.115,.7,[.12,.13,.15],.1);tube(x,.65,z,.27,.6,cloth,.18);orb(x,1.46,z,.145,.19,.15,skin);orb(x,1.55,z+.055,.16,.16,.15,[.065,.052,.039]);box(x-.27,.75,z,.12,.48,.13,cloth);box(x+.27,.75,z,.12,.48,.13,cloth);
   if(type==='mio'){box(x,.54,z,.46,.34,.26,[.13,.15,.20]);t([x-.19,1.24,z-.14],[x+.19,1.24,z-.14],[x,1.04,z-.17],[.71,.71,.65],4);box(x,1.02,z-.16,.055,.14,.025,[.40,.12,.10])}
  }
  function scarecrow(x,z,h=1.7,heading=Math.PI){
   if(sprites.ready('scarecrow')){actors.push({x,z,h,type:'scarecrow',heading});return}
   box(x-.13,0,z,.14,h*.43,.17,wood);box(x+.13,0,z,.14,h*.43,.17,wood);
   box(x,h*.41,z,.44,h*.37,.21,[.25,.22,.17],4);box(x,h*.67,z,1.16,.12,.16,wood,4);orb(x,h*.87,z,.16,.21,.15,[.35,.28,.15],4);tube(x,h*1.045,z,.26,.035,[.45,.33,.15],.26);tube(x,h*1.07,z,.145,.12,[.46,.34,.17],.10);
  }
  function ground(col=dirt,k=32){q([-80,-.03,-35],[-80,-.03,extent+10],[80,-.03,extent+10],[80,-.03,-35],col,k)}
  const warped=['road-warning','road-wrath','road-collapse','road-rift','road-aftershock'].includes(name)||name.startsWith('road-loop');
  const center=z=>north?pathCenter('north',z):warped?Math.sin(z*.19)*(.35+Math.min(1.1,Math.max(0,z)*.025)):0;
  function road(width=1.4,k=30){for(let z=-35;z<extent;z+=1.5){
   const edge=(v,sign)=>center(v)+sign*(width+(field?.33*(1-smooth(1.1,3.7,Math.abs(v-FIELD_MEET)))-.055*smooth(42,75,v):0)+.055*Math.sin(v*1.9+sign)+.025*Math.cos(v*3.1));
   q([edge(z,-1),0,z],[edge(z+1.5,-1),0,z+1.5],[edge(z+1.5,1),0,z+1.5],[edge(z,1),0,z],[.33,.33,.30],k);
  }}
  function fissure(start=.7,end=20,peak=3.5){
   const edge=(z,side)=>center(z)+.09*Math.sin(z*7)+.16*Math.sin(z*2.1)+side*((north?.025+.13*smooth(start,peak,z):.13)+.56*Math.max(0,1-Math.abs(z-peak)/8));
   for(let z=start;z<end;z+=.22){const e=z+.22;
    q([edge(z,-1),.023,z],[edge(e,-1),.023,e],[edge(e,1),.023,e],[edge(z,1),.023,z],[.004,.002,.006],8);
    for(const sign of [-1,1]){
     const a=edge(z,sign),b=edge(e,sign),w=.06+rand()*.09;
     q([a,.026,z],[b,.026,e],[b+sign*w,.029,e],[a+sign*w,.029,z],[.12,.073,.071],31);
     if(rand()<.24){t([a,.031,z],[a+sign*(.2+rand()*.36),.034,z+.48],[a+sign*.06,.031,z+.18],[.009,.005,.008],8);box(a+sign*(.18+rand()*.48),0,z,.12+rand()*.15,.035+rand()*.055,.13,[.12,.11,.11],30)}
    }
   }
  }
  function rice(dry=false){for(let i=0;i<(north?3900:field?3100:1350);i++){
   let z=-10+rand()*(north?355:field?138:76),x=center(z)+(i%2?-1:1)*((name.startsWith('field')?.68:1.65)+rand()*14),h=(name.startsWith('field')?.63:.44)+rand()*.42;
   if(field){const row=i%20,side=row%2?-1:1;x=side*(1.03+Math.floor(row/2)*.87+(rand()-.5)*.12);z=-8+Math.floor(i/20)*.90+(rand()-.5)*.16;h=(.43+rand()*.24)*(1-.22*smooth(45,78,z));}
   if(textures.props.ready){crossCard(x,-.015,z,h*1.05,h,dry||(field&&Math.sin(i*13.43)>.86&&z>56)?41:40,rand()*Math.PI);continue}
   for(let a=0;a<3;a++){const dx=(rand()-.5)*.6,dz=(rand()-.5)*.6;t([x-.025,0,z],[x+.025,0,z],[x+dx,h,z+dz],dry?[.34,.27,.13]:grass,1)}
  }}
  function pole(x,z,tilt=0){
   const bend=y=>x+tilt*Math.pow(y/6,1.65),top=bend(6);
   for(let j=0;j<8;j++){const y=j*.75,yy=y+.75,a=bend(y),b=bend(yy);
    for(const side of [-1,1])q([a-.075,y,z+side*.075],[a+.075,y,z+side*.075],[b+.075,yy,z+side*.075],[b-.075,yy,z+side*.075],stone,4);
    for(const side of [-1,1])q([a+side*.075,y,z-.075],[a+side*.075,y,z+.075],[b+side*.075,yy,z+.075],[b+side*.075,yy,z-.075],stone,4);
   }
   box(top,5.8,z,1.2,.12,.12,wood);if(name==='real')box(x-.55,5.5,z,.3,.14,.26,[.96,.82,.51],8);
   return {x:top,z}
  }
  function wires(a,b){for(const side of [-.39,.39])for(let j=0;j<16;j++){const f=j/16,g=(j+1)/16,curve=t=>[a.x+(b.x-a.x)*t+side,5.84-(north?.62+.76*smooth(75,280,(a.z+b.z)/2):warped?1.05:.62)*4*t*(1-t),a.z+(b.z-a.z)*t],p=curve(f),r=curve(g);
    q(p,r,[r[0],r[1]-.023,r[2]],[p[0],p[1]-.023,p[2]],[.055,.038,.036],8)
   }}
  function hut(x,z,modern=false){let col=modern?[.56,.52,.48]:wood;box(x,0,z,3,2.1,3,col,modern?34:33);t([x-1.75,2.1,z-1.75],[x+1.75,2.1,z-1.75],[x,3.2,z-1.75],wood);q([x-1.75,2.1,z-1.75],[x,3.2,z-1.75],[x,3.2,z+1.75],[x-1.75,2.1,z+1.75 ],[.15,.15,.14],35);q([x,3.2,z-1.75],[x+1.75,2.1,z-1.75],[x+1.75,2.1,z+1.75],[x,3.2,z+1.75 ],[.15,.15,.14],35);box(x,0,z-1.51,.65,1.5,.04,[.07,.06,.04]);if(modern)box(x-.86,1,z-1.54,.6,.57,.02,[.91,.72,.35],8)}
  function minka(x,z,angle,scale=1,haunted=false){
   const ca=Math.cos(angle),sa=Math.sin(angle),point=(a,b,c)=>[x+(a*ca+c*sa)*scale,b*scale,z+(c*ca-a*sa)*scale];
   const face=(a,b,c,d,col,k=4)=>q(point(...a),point(...b),point(...c),point(...d),col,k);
   function block(a,b,c,w,h,d,col,k=4){const l=a-w/2,r=a+w/2,f=c-d/2,g=c+d/2,y=b+h;
    face([l,b,f],[r,b,f],[r,y,f],[l,y,f],col,k);face([r,b,f],[r,b,g],[r,y,g],[r,y,f],col,k);face([r,b,g],[l,b,g],[l,y,g],[r,y,g],col,k);face([l,b,g],[l,b,f],[l,y,f],[l,y,g],col,k);face([l,y,f],[r,y,f],[r,y,g],[l,y,g],col,k)}
   const beam=[.125,.086,.057],plaster=[.30,.27,.21],tiles=[.115,.12,.115];
   block(0,0,0,4.5,2.15,3.25,plaster,34);block(0,2.15,0,3.62,1.55,3.05,plaster,34);
   for(const y of [.16,2.10,2.31,3.65])block(0,y,-1.66,4.52,.11,.11,beam,33);
   for(const a of [-2.12,-.9,.9,2.12])block(a,0,-1.66,.12,2.14,.12,beam,33);
   for(const a of [-1.72,-.66,0,.66,1.72])block(a,2.2,-1.56,.10,1.48,.12,beam,33);
   block(0,.06,-1.68,.92,1.72,.07,[.055,.044,.036]);
   for(const y of [.82,2.62])for(const a of [-1.09,1.09]){
    if(!haunted){block(a,y,-1.69,.66,.54,.08,[.07,.065,.056]);for(let j=-1;j<=1;j++)block(a+j*.19,y,-1.745,.04,.54,.04,beam);continue}
    // Every front/rear window is a recessed black aperture with the same
    // photographic eye as the shrine. Side walls have their own eyes.
    const d=y>2?1.58:1.69,w=.77,h=.54;
    for(const sign of [-1,1]){
     const f=sign*d,outer=sign*(d+.055),inside=sign*(d+.035);
     face([a-w/2,y,f],[a+w/2,y,f],[a+w/2,y+h,f],[a-w/2,y+h,f],[.014,.009,.010],8);
     face([a-w*.48,y+.135,inside],[a+w*.48,y+.135,inside],[a+w*.48,y+.395,inside],[a-w*.48,y+.395,inside],[.23,.19,.17],46);
     for(const yy of [y,y+h-.06])block(a,yy,outer,w,.06,.045,beam,33);
     for(const xx of [a-w/2,a+w/2])block(xx,y,outer,.05,h,.045,beam,33);
    }
   }
   if(haunted)for(const y of [.82,2.62])for(const sign of [-1,1])for(const zz of [-.64,.64]){
    const xx=sign*(y>2?1.85:2.29),w=.76,h=.53;
    face([xx,y,zz-w/2],[xx,y,zz+w/2],[xx,y+h,zz+w/2],[xx,y+h,zz-w/2],[.012,.009,.010],8);
    const inside=xx+sign*.025;
    face([inside,y+.13,zz-w*.48],[inside,y+.13,zz+w*.48],[inside,y+.39,zz+w*.48],[inside,y+.39,zz-w*.48],[.23,.19,.17],46);
    for(const yy of [y,y+h-.06])block(xx,yy,zz,.045,.06,w,beam,33);
    for(const zframe of [zz-w/2,zz+w/2])block(xx,y,zframe,.045,h,.05,beam,33);
   }
   for(let side of [-1,1]){
    const e=2.22*side;
    face([0,4.55,-1.92],[e,3.71,-1.92],[e,3.71,1.92],[0,4.55,1.92],tiles,35);
    face([0,2.48,-1.91],[2.53*side,2.1,-1.91],[2.53*side,2.1,1.91],[0,2.48,1.91],tiles,35);
    for(let j=0;j<8;j++){const zz=-1.9+j*.54;face([0,4.575,zz],[e,3.735,zz],[e,3.735,zz+.045],[0,4.575,zz+.045],[.145,.14,.13],4)}
   }
   for(const zz of [-1.62,1.62])t(point(-1.81,3.7,zz),point(1.81,3.7,zz),point(0,4.54,zz),beam,4);
  }
  function jizo(x,z){if(textures.props.ready){crossCard(x,0,z,1.18,1.3,42);return}box(x,0,z,.65,.19,.55,stone,4);tube(x,.19,z,.23,.75,stone,.17);orb(x,1.04,z,.2,.24,.19,stone,4);box(x,.51,z-.17,.25,.32,.09,[.29,.105,.085],4);orb(x-.12,.29,z-.1,.13,.045,.18,[.16,.23,.12],4)}
  function torii(z){const red=[.30,.115,.075];for(let x of [-1.55,1.55]){tube(x,0,z,.18,3.5,red,.16,44);tube(x,0,z,.21,.35,stone,.21,36)}box(0,2.8,z,3.9,.19,.23,red,44);box(0,3.5,z,4.5,.25,.35,red,44);box(0,3.74,z,4.7,.13,.42,wood,33);box(0,2.95,z,.35,.5,.15,red,44)}
  function shrineHall(z){
   const dark=[.13,.10,.08], timber=[.21,.15,.10], tile=[.10,.12,.12];
   box(0,0,z,5.4,.28,4.8,stone,36);box(0,.28,z,4.8,.14,4.0,dark,33);
   for(let i=0;i<4;i++)box(0,.025+i*.075,z-3.35+i*.23,2.65,.075,.75,stone,36);
   box(0,.41,z,4.1,2.2,3.4,dark,33);
   // Recessed entrance, paired panels and projecting veranda.
   box(0,.42,z-1.72,1.7,2.03,.035,[.018,.016,.014],8);
   for(let x of [-1.86,-.92,.92,1.86])box(x,.38,z-1.8,.14,2.32,.14,timber,33);
   for(let x of [-1.56,1.56]){box(x,1.05,z-1.76,.67,.75,.04,[.045,.038,.026],8);for(let j=-2;j<=2;j++)box(x+j*.108,1.05,z-1.81,.035,.75,.035,timber,33)}
   box(0,.44,z-2.25,4.8,.12,1.2,timber,33);
   for(let x of [-2.12,2.12])box(x,.48,z-2.55,.18,2.3,.18,timber,33);
   for(let x of [-1,1])box(x,.52,z-2.65,.9,.06,.10,timber,33);
   box(0,2.57,z,5.3,.19,4.6,timber,33);
   // Shallow upward-curved eaves built as tiered sections rather than the farmhouse roof.
   for(let side of [-1,1])for(let j=0;j<8;j++){const a=j/8,b=(j+1)/8;
    const roof=t=>[side*(.04+2.9*t),3.94-1.23*t+.20*Math.pow(t,4)];
    const A=roof(a),B=roof(b);q([A[0],A[1],z-2.85],[B[0],B[1],z-2.85],[B[0],B[1],z+2.85],[A[0],A[1],z+2.85],tile,35);
   }
   for(const dz of [-2.35,2.35])t([-2.35,2.72,z+dz],[2.35,2.72,z+dz],[0,3.93,z+dz],timber,33);
   box(0,3.92,z,.22,.12,6.0,timber,35);
   box(0,.55,z-2.32,1.14,.42,.55,timber,33);
   for(let i=0;i<8;i++)box(-.48+i*.14,.98,z-2.32,.055,.035,.57,timber,33);
  }
  function villageHut(x,z,scale=1){
   const w=3.8*scale,d=3.1*scale,h=1.92*scale;
   box(x,0,z,w,h,d,[.19,.15,.10],33);
   box(x,0,z-d/2-.025,.85*scale,1.55*scale,.04,[.031,.027,.021],8);
   box(x-1.15*scale,.76*scale,z-d/2-.03,.57*scale,.44*scale,.05,[.048,.035,.024],8);
   const e=w*.61,ridge=h+1.35*scale,f=z-d*.66,b=z+d*.66;
   q([x-e,h,f],[x,ridge,f],[x,ridge,b],[x-e,h,b],[.23,.19,.12],37);
   q([x,ridge,f],[x+e,h,f],[x+e,h,b],[x,ridge,b],[.23,.19,.12],37);
   t([x-e,h,z-d/2],[x+e,h,z-d/2],[x,ridge,z-d/2],[.19,.14,.09],33);
   t([x-e,h,z+d/2],[x+e,h,z+d/2],[x,ridge,z+d/2],[.19,.14,.09],33);
   for(const a of [-.45,.45])box(x+a*w,0,z-d/2,.12,.18*scale+h-.18,.12,[.21,.15,.08],33);
  }
  function forest(){for(let i=0;i<95;i++){let x=(i%2?-1:1)*(2.7+rand()*19),z=-8+rand()*67,r=.18+rand()*.36,h=5+rand()*10;tube(x,0,z,r,h,wood,r*.7,38);if(textures.props.ready){crossCard(x,h*.47,z,h*.6,h*.65,43,rand()*3.14);crossCard(x,h*.78,z,h*.48,h*.48,43,rand()*3.14)}else orb(x,h,z,2.2,1.6,2.4,[.085,.14,.09])}}
  function room(open=false,traditional=false,priest=false,hall=false){
   const floor=traditional?[.56,.48,.28]:[.55,.43,.30],wall=traditional?[.57,.52,.39]:[.65,.56,.43];
   box(0,-.1,3,7,.1,12,floor,33);box(-3.5,0,3,.18,3,12,wall,4);box(3.5,0,3,.18,3,12,wall,4);box(0,3,3,7,.15,12,wall);box(-2.15,0,9,2.7,3,.15,wall);box(2.15,0,9,2.7,3,.15,wall);box(0,2.2,9,1.6,.8,.15,wall);box(0,0,-3,7,3,.15,wall);
   if(!open)box(0,0,9,1.6,2.2,.14,wood,4);
   if(hall){return}
   if(traditional){for(let i=-3;i<=3;i+=2)box(i,.01,3,.025,.02,12,wood);box(0,0,4.5,1.7,.45,.8,wood,4);if(priest)actor(0,5.4,'soumei')}
   else{box(-2.25,0,3,1.5,.55,2.7,wood);box(-2.25,.54,3,1.5,.18,2.7,[.81,.80,.73],8);box(-2.25,.7,4,.9,.12,.44,[.7,.69,.65],8);box(2.2,0,3,1.6,.75,.7,wood,4);box(2.78,0,6,.6,2,1.8,wood,4);for(let i=0;i<5;i++)box(2.5,.25+i*.32,6,.05,.2,1.4,[.3+i*.05,.30,.21]);box(2.25,.77,3,.32,.16,.24,[.16,.17,.18]);
    for(let shelf=0;shelf<4;shelf++)for(let i=0;i<7;i++){const c=[[.39,.29,.22],[.25,.28,.30],[.45,.39,.27],[.29,.19,.16]][i%4];box(2.48,.3+shelf*.39,5.25+i*.20,.16,.23+((i+shelf)%3)*.055,.155,c,4)}
    tube(2.0,.75,3.1,.035,.43,wood);box(2.0,1.17,3.1,.32,.18,.32,[.88,.63,.35],8);
    box(-2.5,.8,4.05,1.0,.13,.4,[.71,.61,.45],4);}
  }
  try{
   if(name.startsWith('room')||name==='house'||name==='house-empty'||name==='house-wait'){ground(grass,5);road();for(let z=13;z<70;z+=19)pole(1.6,z);rice();room(name==='room-open',name.startsWith('house'),name==='house',name==='room-hall');if(name==='house-empty'||name==='house-wait'){/* priest hidden by closet viewpoint; no reveal until conversation */}}
   else if(name.startsWith('forest')||name.startsWith('tree')){ground(dirt,37);forest();if(name.startsWith('tree')){tube(0,0,10,1.75,17,[.22,.16,.10],.8,38);for(let i=0;i<9;i++){let a=i*Math.PI*2/9;const root=(r,h,side=0)=>[Math.cos(a)*r+Math.sin(a)*side,h,10+Math.sin(a)*r-Math.cos(a)*side];q(root(1.3,1.35,-.37),root(3.1,.42,-.23),root(5,.045,0),root(3.1,.4,.25),wood,38);q(root(1.3,1.35,.37),root(3.1,.4,.25),root(5,.045,0),root(3.1,.42,-.23),wood,38)}for(let i=0;i<12;i++){let a=i*Math.PI/6,b=a+Math.PI/6;q([1.8*Math.cos(a),2,10+1.8*Math.sin(a)],[1.8*Math.cos(b),2,10+1.8*Math.sin(b)],[1.8*Math.cos(b),2.23,10+1.8*Math.sin(b)],[1.8*Math.cos(a),2.23,10+1.8*Math.sin(a)],[.64,.54,.33],4)}for(let i=0;i<15;i++){const a=i*Math.PI*2/15,rad=2.5+rand()*3.5;orb(Math.cos(a)*rad,.06,10+Math.sin(a)*rad,.55+rand()*.45,.22+rand()*.22,.60,[.19,.24,.16],36)}
   for(let i=0;i<6;i++){const a=i*Math.PI/3;t([Math.cos(a)*1.8,2.2,10+Math.sin(a)*1.8],[Math.cos(a)*2.1,1.5,10+Math.sin(a)*2.1],[Math.cos(a+.2)*2,2.1,10+Math.sin(a+.2)*2],[.72,.70,.59],8)}
   for(let i=0;i<17;i++){let x=(rand()-.5)*5,z=5+rand()*3;orb(x,.01,z,.3,.02,.2,[.14,.035,.023],8)}if(name==='tree-blood')orb(.65,.025,5,1.15,.025,.72,[.29,.026,.021],8)}if(name.startsWith('tree')&&name!=='tree-blood')actor(.6,5.8,'soumei');if(name==='forest'&&!sprites.ready('soumei'))actor(.6,18,'soumei')}
   else if(name.startsWith('village')){ground([.36,.29,.21],31);road(1.1,31);rice(true);
   for(let i=0;i<280;i++){const x=(i%2?-1:1)*(1.4+rand()*9),z=rand()*58;const col=[.12,.085,.05];t([x,.003,z],[x+.08,.004,z+.64],[x+.18,.003,z+.25],col,8)}for(let i=0;i<8;i++){villageHut((i%2?-1:1)*(4+rand()*3),8+i*5,.85+rand()*.34);actor((i%2?-1:1)*(i<2?1.15+i*.3:1.65+rand()*.65),4.2+i*2.6,'villager-withered-'+['a','b','c','d'][i%4],true)}actor(-2.2,5.5,'villager-withered-c',true);actor(2.3,7.5,'villager-withered-d',true);tube(2.1,.01,8,.23,.12,[.27,.18,.11],.28,33);orb(2.1,.12,8,.21,.035,.21,[.04,.026,.018],8)}
   else if(name.startsWith('shrine')){ground(dirt,37);road(1.1,36);torii(7);shrineHall(18);jizo(-2.2,9);for(let i=0;i<30;i++)jizo((i%2?-1:1)*(1.85+rand()*2.5),3+i*.85);forest();if(name==='shrine-statue')jizo(0,3.5)}
   else{ground(name.startsWith('field')?[.095,.18,.22]:grass,name.startsWith('field')?39:32);road(name.startsWith('field')?.48:1.4,name.startsWith('field')?32:30);rice();let prev=null;for(let z=8;z<(north||field?extent:80);z+=15){const p=pole(center(z)+1.85,z,north?Math.sin(z*.74)*2.35*smooth(75,280,z):warped?Math.sin(z*.74)*(.4+Math.min(z*.03,1.1)):0);if(prev)wires(prev,p);prev=p}
    // One mesh for every phase of the walk. The geometry is ordered in space,
    // not spawned on a dialogue or scene-name change.
    if(north){
     const groups=[{z:105,n:1,side:-1},{z:136,n:2,side:1},{z:164,n:3},{z:197,n:4},{z:224,n:5},{z:250,n:7},{z:280,n:9},{z:310,n:9}];
     for(const group of groups){for(let i=0;i<group.n;i++){
      const z=group.z+(rand()-.5)*11,side=group.side|| (i%2?-1:1),a=smooth(100,285,z);
      const x=center(z)+side*(5.3+rand()*(10-4*a));
      minka(x,z,(rand()-.5)*(.32+2.15*a),.76+rand()*.47);
      const num=1+Math.floor(a*3.5);for(let j=0;j<num;j++){const zz=z+(rand()-.5)*10,xx=center(zz)+(rand()<.5?-1:1)*(1.9+rand()*6.8);scarecrow(xx,zz,1.45+rand()*.48,rand()*Math.PI*2)}
     }}
     for(let z=105;z<329;z+=7.8){const a=smooth(100,285,z),side=Math.sin(z*1.7)>0?1:-1;scarecrow(center(z)+side*(2.2+rand()*4.0),z+rand()*2,1.5+rand()*.3,Math.PI*(1-a)+rand()*a*6.28)}
     for(let i=0;i<12;i++){const a=i*Math.PI*2/12,z=NORTH_TRAP+Math.sin(a)*8.8;scarecrow(center(z)+Math.cos(a)*5.7,z,1.65+rand()*.3,a+Math.PI)}

    }
    if(field){
     // Reflections become more irregular and the narrow mud bank becomes damaged
     // toward the fixed rupture. Small dark wet seams lead into the opening.
     for(let i=0;i<42;i++){const z=53+i*.66,a=smooth(53,FIELD_TRAP,z),x=(rand()-.5)*.56;t([x,.014,z],[x+.015+a*.06,.014,z+.10],[x+(.14+rand()*.12)*a,.014,z+.31],[.019,.014,.019],8)}
     const z=FIELD_TRAP;for(let i=0;i<28;i++){const a=i*Math.PI*2/28,b=(i+1)*Math.PI*2/28,r=.72+.085*Math.sin(a*7),r2=.72+.085*Math.sin(b*7);t([.05,.028,z],[.05+Math.cos(a)*r,.028,z+Math.sin(a)*.60],[.05+Math.cos(b)*r2,.028,z+Math.sin(b)*.60],[.095,.074,.059],39)}
    }
    if(name==='junction'){
      for(let i=0;i<3;i++){const x=i===0?12:i===1?-12:-7,z=i===2?23:8,w=i===1?.45:1.1;const a=[-w,.025,2],b=[w,.025,2],d=[x-w,.025,z],e=[x+w,.025,z];q(a,b,e,d,[.3,.28,.24],4)}
      hut(3.4,3.5);torii(17);
    }
    if(name==='scarecrows'){scarecrow(-2.8,10,1.82,Math.PI);scarecrow(3.2,13,1.72,Math.PI)}
    if(name==='scarecrows'||name==='junction'){for(let i=0;i<32;i++){const x=(name==='junction'?1:(i%2?-1:1))*(1.85+rand()*7),z=3+rand()*40;scarecrow(x,z,1.55+rand()*.38,(rand()-.5)*6.28)}}
    if(name==='mio-road'||name==='field-mio' )actor(.35,4,'mio');
    if(name==='field-mio-grab')actor(.10,2.65,'mio-paddy');
    if(name==='field-player-grab')actor(.12,2.6,'mio');
    if(name==='field-mio-grab'||name==='field-player-grab'||name==='field-underwater'){for(let i=0;i<18;i++){const a=i*Math.PI*2/18,b=a+.35;t([0,.024,2.65],[Math.cos(a)*.65,.025,2.65+Math.sin(a)*.52],[Math.cos(b)*.62,.025,2.65+Math.sin(b)*.51],[.095,.074,.059],39)}}
    if(name.startsWith('road-loop')||['road-wrath','road-collapse','road-rift','road-aftershock'].includes(name)){
     const dense=name==='road-loop-dense'||name==='road-loop-journey',loop=name.startsWith('road-loop'),count=dense?23:loop?11:6;
     if(name==='road-loop-journey')minka(LOOP_SHED.x,LOOP_SHED.z,LOOP_SHED.angle,LOOP_SHED.scale,true);
     const clusters=name==='road-loop-journey'?[14,23,32,42,56,69]:dense?[7,14,19,34,46,58]:[11,24,43];
     for(let i=0;i<count;i++){
      const z=clusters[i%clusters.length]+(rand()-.5)*(dense?12:9),side=rand()<.5?-1:1,
      x=center(z)+side*(4.7+rand()*(dense?10:7));
      minka(x,z,(rand()-.5)*(dense?2.8:1.8),.78+rand()*.48,loop);
      for(let j=0;j<(dense?4:2);j++){const zz=z+(rand()-.5)*13,xx=center(zz)+(rand()<.5?-1:1)*(1.75+rand()*6.2);scarecrow(xx,zz,1.48+rand()*.45,rand()*6.28)}
     }
    }
    if(name==='road-warning'){scarecrow(-3.8,21,1.8,Math.PI);pole(2.4,19,1.65)}
    if(name==='road-warning'||name==='road-wrath'||name==='road-collapse'||name==='road-aftershock'){for(let i=0;i<11;i++){const z=3+i*5,x=(i%2?-1:1)*(2.8+i*.12);tube(x,0,z,.08,2.5+i*.15,[.23,.19,.15]);box(x,2.1+i*.15,z,1.2,.12,.15,wood);if(i>3)box(x+.35,0,z+.3,.6,.07,.65,[.09,.065,.06])}}
    if(name==='road-rift'||name==='road-collapse'||name==='road-aftershock')fissure();if(name==='road-rift'||name==='road-collapse')actor(center(2.6)+.06,2.6,'mio-rift')
    if(name==='road-lost'||name==='road-stranger')actor(.1,11,'villager');
    if(name==='real'||name==='streetlight'){for(let i=0;i<8;i++)hut((i%2?-1:1)*(5+rand()*4),35+i*4,true);box(0,.6,33,.7,.35,.04,[.95,.88,.61],8)}
   }
   const buf=gl.createBuffer(),count=R.arr.length/12;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(R.arr),gl.STATIC_DRAW);return {buf,count,actors};
  }finally{R.arr=old}
 }
 function draw(name,P,effect,tick=0,journey=null){
  if(name==='black'||name==='memory')return;
  if(name.startsWith('house')){
   gl.clearColor(.012,.012,.018,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
   const pos={...P,pz:P.pz+1.15};gl.uniform3f(U.eye,pos.px,1.65,pos.pz);gl.uniform1f(U.yaw,pos.yaw);gl.uniform1f(U.pitch,pos.pitch);gl.uniform1f(U.aspect,c.width/c.height);gl.uniform3f(U.forward,Math.sin(pos.yaw)*Math.cos(pos.pitch),Math.sin(pos.pitch),Math.cos(pos.yaw)*Math.cos(pos.pitch));gl.uniform1f(U.lamp,1);gl.uniform1f(U.red,0);gl.uniform1f(U.skyAnger,0);
   gl.uniform1f(materialUniform.endingDay,0);gl.uniform1f(materialUniform.endingRoom,0);ctx['farmhouse-interior'].draw(1);
   if(name==='house')ctx['farmhouse-interior'].drawPriest({x:pos.px,z:pos.pz,yaw:pos.yaw,pitch:pos.pitch,lamp:true});
   guideZ=null;return;
  }const meshName=journey?landscapeFor(journey.kind):name==='road-loop'||name==='road-loop-dense'?'road-loop-journey':name;const key=['mio','scarecrow','mio-rift','mio-paddy','mio-mud','mio-cry','soumei','villager-fallen','villager-crouch','villager-withered-a','villager-withered-b','villager-withered-c','villager-withered-d'].map(x=>Number(sprites.ready(x))).join('')+Number(textures.props.ready);let m=cache.get(meshName);if(!m||m.key!==key){if(m)gl.deleteBuffer(m.buf);m=build(meshName);m.key=key;cache.set(meshName,m)}
  const sky=endingSky(name);if(journey)sky.anger=journey.anger;
  const room=name.startsWith('room')||name.startsWith('house'),day=name.startsWith('village'),forest=name.startsWith('forest')||name.startsWith('tree'),warp=effect==='rift'||effect==='quake';
  const rescue=['road-collapse','road-rift','field-mio-grab'].includes(name),rescueBlend=journey?(journey.rescueBlend||0):rescue?1:0;const eyeY=effect==='submerged'?.35:effect==='kneel'?.85:1.65-(journey?.kind==='north'?(rescueBlend*(.43+.45*(journey.sink/.665))): .23*rescueBlend);
  let yaw=P.yaw+(warp?Math.sin(tick*13)*(name==='road-collapse'?.085:.018):0),pitch=P.pitch-.12*rescueBlend+(warp?Math.cos(tick*17)*(name==='road-collapse'?.06:.013):0);
  gl.clearColor(.018,.024,.042,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  if(!room||name==='room-open')R.drawSky({yaw,pitch,...sky,photo:name!=='real',time:tick,buf:m.buf});else{gl.useProgram(program);gl.uniform1f(U.skyAnger,0);gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);for(let [n,size,offset] of [['p',3,0],['n',3,12],['col',3,24],['uv',2,36],['kind',1,44]]){let loc=gl.getAttribLocation(program,n);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,48,offset)}}
  for(const [name,unit] of [['materials',1],['props',2]]){const a=textures[name],k=name==='materials'?'endingMaterials':'endingProps';gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,a.texture);gl.uniform1i(materialUniform[k],unit);gl.uniform1f(materialUniform[k+'Ready'],a.ready?1:0)}gl.uniform1f(materialUniform.endingTime,tick);gl.uniform1f(materialUniform.endingDay,day?1:0);gl.uniform1f(materialUniform.endingRoom,room?1:0);gl.activeTexture(gl.TEXTURE0+3);gl.bindTexture(gl.TEXTURE_2D,eyeTexture.texture);gl.uniform1i(materialUniform.endingEye,3);gl.uniform1f(materialUniform.endingEyeReady,eyeTexture.ready?1:0);gl.activeTexture(gl.TEXTURE0+4);gl.bindTexture(gl.TEXTURE_2D,riftTexture.texture);gl.uniform1i(materialUniform.endingRift,4);gl.uniform1f(materialUniform.endingRiftReady,riftTexture.ready?1:0);gl.activeTexture(gl.TEXTURE0);gl.uniform3f(U.eye,P.px,eyeY,P.pz);gl.uniform1f(U.yaw,yaw);gl.uniform1f(U.pitch,pitch);gl.uniform1f(U.aspect,c.width/c.height);gl.uniform3f(U.forward,Math.sin(yaw),Math.sin(pitch),Math.cos(yaw));gl.uniform1f(U.lamp,forest?0:room||day?1:P.lamp?1:0);gl.uniform1f(U.red,0);gl.drawArrays(gl.TRIANGLES,0,m.count);
  if(journey?.kind==='north')riftVisual.draw(activeRifts(journey,P),tick);
  const stumble=journey?.kind==='north'&&journey.mode==='rescue'&&journey.trap?.age<.36;
  const companion=journey&&journey.mode!=='gone'?[{
   x:journey.x,z:journey.z,type:journey.mode==='waiting'&&sprites.ready('mio-cry')?'mio-cry':journey.mode==='rescue'?(journey.kind==='north'?(stumble?'mio':'mio-rift'):sprites.ready('mio-mud')?'mio-mud':'mio-paddy'):'mio',
   h:journey.mode==='waiting'&&sprites.ready('mio-cry')?.86:journey.mode==='rescue'?(journey.kind==='north'?(stumble?1.59-.24*smooth(0,.36,journey.trap.age):1.30):1.48):1.59,heading:journey.heading,
   y:journey.mode==='rescue'?(journey.kind==='north'?-.04-journey.sink:-.17):journey.mode==='follow'?Math.sin(journey.gait*Math.PI/2)*.009*Math.min(1,journey.pace):journey.mode==='waiting'?Math.sin(journey.time*3.5)*.008:0,
   lean:stumble?.22*Math.sin(Math.PI*journey.trap.age/.36):0,pace:journey.pace,gait:journey.gait,ambient:journey.mode==='waiting'?.34:undefined
  }]:[];
  let guide=[];if(name==='forest'&&sprites.ready('soumei')){
   const delta=guideZ===null?0:P.pz-guideZ;guideZ=P.pz;guideGait+=Math.abs(delta)*2.2;
   guide=[{x:.35,z:P.pz+3.4,type:'soumei',h:1.86,heading:Math.abs(delta)>.002?(delta>=0?0:Math.PI):Math.PI,y:Math.sin(guideGait)*.008,pace:Math.abs(delta)*20,gait:guideGait}];
  }else{guideZ=null;guideGait=0}
  const enemy=journey?.enemy&&journey.enemy.phase!=='left'?[{...journey.enemy,type:'wanderer',h:1.81,ambient:.37}]:[];
  const actors=journey?.kind==='north'&&journey.encroach>0?m.actors.map((o,i)=>encroachedScarecrow(journey,o,i)):m.actors;
  // Draw the near companion last (shader anchor is used by scene regression tests).
  const visibleActors=day?actors.map((o,i)=>o.type.startsWith('villager-withered')?{...o,h:o.h*(1+.022*Math.sin(tick*2.4+i*1.7))}:o):actors;
  if(enemy.length&&ctx.wanderer.drawVisitor(enemy[0],{px:P.px,pz:P.pz,yaw,pitch,lamp:P.lamp},eyeY))enemy.length=0;
  sprites.draw(visibleActors.concat(enemy,guide,companion),P,{yaw,pitch,eyeY,day});
 }
 return Object.freeze({draw});
}
