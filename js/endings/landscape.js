import {createEndingSprites} from './sprites.js';
// Small, lazy-built scene meshes. The existing renderer owns the GPU program.
// No original terrain or room buffers are mutated.
export const dependencies=['renderer','terrain'];
export function init(ctx){
 const R=ctx.renderer,{gl,program,c}=R,U=ctx.terrain.U,cache=new Map(),sprites=createEndingSprites(R);
 const dirt=[.22,.18,.13],wood=[.23,.17,.11],stone=[.37,.39,.36], grass=[.16,.24,.12];
 function build(name){
  const old=R.arr;R.arr=[];const actors=[];let seed=1983;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const q=R.quad,t=R.tri;
  function box(x,y,z,w,h,d,col,k=2){const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],cc=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],C=[cc[0],y+h,cc[2]],E=[e[0],y+h,e[2]];q(a,b,B,A,col,k);q(b,cc,C,B,col,k);q(cc,e,E,C,col,k);q(e,a,A,E,col,k);q(A,B,C,E,col,k)}
  function tube(x,y,z,r,h,col,top=r*.8){for(let i=0;i<12;i++){let a=i*Math.PI/6,b=(i+1)*Math.PI/6;q([x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[x+top*Math.cos(b),y+h,z+top*Math.sin(b)],[x+top*Math.cos(a),y+h,z+top*Math.sin(a)],col,4)}}
  function orb(x,y,z,rx,ry,rz,col,k=2){for(let lat=0;lat<8;lat++)for(let i=0;i<12;i++){let a=-Math.PI/2+lat*Math.PI/8,b=a+Math.PI/8,u=i*Math.PI/6,v=u+Math.PI/6;const f=(l,o)=>[x+rx*Math.cos(l)*Math.cos(o),y+ry*Math.sin(l),z+rz*Math.cos(l)*Math.sin(o)];q(f(a,u),f(a,v),f(b,v),f(b,u),col,k)}}
  function actor(x,z,type='mio',lying=false){
   if(type==='mio'&&!lying&&sprites.ready('mio')){actors.push({x,z,type,h:1.59,heading:Math.PI,y:name==='road-rift'?-.25:0});return}
   const skin=type==='villager'?[.44,.39,.29]:[.64,.53,.44], cloth=type==='mio'?[.13,.18,.24]:type==='soumei'?[.64,.60,.49]:[.27,.22,.16];
   if(lying){orb(x,.22,z,.26,.18,.68,cloth);orb(x,.22,z-.72,.16,.15,.17,skin);return}
   tube(x,0,z,.115,.7,[.12,.13,.15],.1);tube(x,.65,z,.27,.6,cloth,.18);orb(x,1.46,z,.145,.19,.15,skin);orb(x,1.55,z+.055,.16,.16,.15,[.065,.052,.039]);box(x-.27,.75,z,.12,.48,.13,cloth);box(x+.27,.75,z,.12,.48,.13,cloth);
   if(type==='mio'){box(x,.54,z,.46,.34,.26,[.13,.15,.20]);box(x,1.13,z-.135,.16,.14,.025,[.61,.60,.53]);box(x,1.03,z-.15,.045,.18,.025,[.40,.12,.10])}
  }
  function scarecrow(x,z,h=1.7,heading=Math.PI){
   if(sprites.ready('scarecrow')){actors.push({x,z,h,type:'scarecrow',heading});return}
   box(x-.13,0,z,.14,h*.43,.17,wood);box(x+.13,0,z,.14,h*.43,.17,wood);
   box(x,h*.41,z,.44,h*.37,.21,[.25,.22,.17],4);box(x,h*.67,z,1.16,.12,.16,wood,4);orb(x,h*.87,z,.16,.21,.15,[.35,.28,.15],4);
  }
  function ground(col=dirt,k=6){q([-80,-.03,-35],[-80,-.03,100],[80,-.03,100],[80,-.03,-35],col,k)}
  const warped=['road-warning','road-wrath','road-collapse','road-rift','road-aftershock'].includes(name);
  const center=z=>warped?Math.sin(z*.19)*(.35+Math.min(1.1,Math.max(0,z)*.025)):0;
  function road(width=1.4,k=0){for(let z=-35;z<100;z+=1.5){
   const edge=(v,sign)=>center(v)+sign*(width+.055*Math.sin(v*1.9+sign)+.025*Math.cos(v*3.1));
   q([edge(z,-1),0,z],[edge(z+1.5,-1),0,z+1.5],[edge(z+1.5,1),0,z+1.5],[edge(z,1),0,z],[.33,.33,.30],k);
  }}
  function fissure(){const edge=(z,side)=>center(z)+.09*Math.sin(z*7)+.16*Math.sin(z*2.1)+side*(.08+.42*Math.max(0,1-Math.abs(z-4)/8));
   for(let z=.7;z<18;z+=.28){const e=z+.28;q([edge(z,-1),.015,z],[edge(e,-1),.015,e],[edge(e,1),.015,e],[edge(z,1),.015,z],[.006,.004,.007],8);
    if(Math.floor(z*3)%7===0)t([edge(z,1),.018,z],[edge(z,1)+.60,.018,z+.83],[edge(z,1)+.10,.018,z+.12],[.012,.008,.011],8)}
  }
  function rice(dry=false){for(let i=0;i<1500;i++){let z=-10+rand()*76,x=center(z)+(i%2?-1:1)*((name.startsWith('field')?.66:1.62)+rand()*15),h=(name.startsWith('field')?.63:.45)+rand()*.42;for(let a=0;a<3;a++){const dx=(rand()-.5)*.6,dz=(rand()-.5)*.6;t([x-.025,0,z],[x+.025,0,z],[x+dx,h,z+dz],dry?[.34,.27,.13]:grass,1)}}}
  function pole(x,z,tilt=0){
   const a=x-.075,b=x+.075,top=x+tilt;for(let side of [-1,1])q([a,0,z+side*.075],[b,0,z+side*.075],[top+.075,6,z+side*.075],[top-.075,6,z+side*.075],stone,4);
   for(let side of [-1,1])q([x+side*.075,0,z-.075],[x+side*.075,0,z+.075],[top+side*.075,6,z+.075],[top+side*.075,6,z-.075],stone,4);
   box(top,5.8,z,1.2,.12,.12,wood);if(name==='real')box(x-.55,5.5,z,.3,.14,.26,[.96,.82,.51],8)}
  function hut(x,z,modern=false){let col=modern?[.56,.52,.48]:wood;box(x,0,z,3,2.1,3,col,4);t([x-1.75,2.1,z-1.75],[x+1.75,2.1,z-1.75],[x,3.2,z-1.75],wood);q([x-1.75,2.1,z-1.75],[x,3.2,z-1.75],[x,3.2,z+1.75],[x-1.75,2.1,z+1.75],[.15,.15,.14]);q([x,3.2,z-1.75],[x+1.75,2.1,z-1.75],[x+1.75,2.1,z+1.75],[x,3.2,z+1.75],[.15,.15,.14]);box(x,0,z-1.51,.65,1.5,.04,[.07,.06,.04]);if(modern)box(x-.86,1,z-1.54,.6,.57,.02,[.91,.72,.35],8)}
  function jizo(x,z){box(x,0,z,.65,.19,.55,stone,4);tube(x,.19,z,.23,.75,stone,.17);orb(x,1.04,z,.2,.24,.19,stone,4);box(x,.51,z-.17,.25,.32,.09,[.29,.105,.085],4);orb(x-.12,.29,z-.1,.13,.045,.18,[.16,.23,.12],4)}
  function torii(z){const red=[.30,.115,.075];for(let x of [-1.55,1.55]){tube(x,0,z,.18,3.5,red);tube(x,0,z,.21,.35,stone)}box(0,2.8,z,3.9,.19,.23,red,4);box(0,3.5,z,4.5,.25,.35,red,4);box(0,3.74,z,4.7,.13,.42,wood,4);box(0,2.95,z,.35,.5,.15,red,4)}
  function forest(){for(let i=0;i<90;i++){let x=(i%2?-1:1)*(2.7+rand()*19),z=-8+rand()*67,r=.18+rand()*.36,h=5+rand()*10;tube(x,0,z,r,h,wood);orb(x,h,z,2.2,1.6,2.4,[.085,.14,.09])}}
  function room(open=false,traditional=false,priest=false,hall=false){
   const floor=traditional?[.56,.48,.28]:[.55,.43,.30],wall=traditional?[.57,.52,.39]:[.65,.56,.43];
   box(0,-.1,3,7,.1,12,floor,4);box(-3.5,0,3,.18,3,12,wall,4);box(3.5,0,3,.18,3,12,wall,4);box(0,3,3,7,.15,12,wall);box(-2.15,0,9,2.7,3,.15,wall);box(2.15,0,9,2.7,3,.15,wall);box(0,2.2,9,1.6,.8,.15,wall);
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
   else if(name.startsWith('forest')||name.startsWith('tree')){ground();forest();if(name.startsWith('tree')){tube(0,0,10,1.75,17,[.22,.16,.10],.8);for(let i=0;i<9;i++){let a=i*Math.PI*2/9;t([0,1.1,10],[Math.cos(a)*5,.02,10+Math.sin(a)*5],[Math.cos(a+.12)*2,0,10+Math.sin(a+.12)*2],wood)}for(let i=0;i<12;i++){let a=i*Math.PI/6,b=a+Math.PI/6;q([1.8*Math.cos(a),2,10+1.8*Math.sin(a)],[1.8*Math.cos(b),2,10+1.8*Math.sin(b)],[1.8*Math.cos(b),2.23,10+1.8*Math.sin(b)],[1.8*Math.cos(a),2.23,10+1.8*Math.sin(a)],[.64,.54,.33],4)}for(let i=0;i<15;i++){const a=i*Math.PI*2/15,rad=2.5+rand()*3.5;orb(Math.cos(a)*rad,.12,10+Math.sin(a)*rad,.55+rand()*.45,.22+rand()*.22,.60,[.13,.21,.11],4)}
   for(let i=0;i<6;i++){const a=i*Math.PI/3;t([Math.cos(a)*1.8,2.2,10+Math.sin(a)*1.8],[Math.cos(a)*2.1,1.5,10+Math.sin(a)*2.1],[Math.cos(a+.2)*2,2.1,10+Math.sin(a+.2)*2],[.72,.70,.59],8)}
   for(let i=0;i<17;i++){let x=(rand()-.5)*5,z=5+rand()*3;orb(x,.01,z,.3,.02,.2,[.14,.035,.023],8)}if(name==='tree-blood')orb(.65,.025,5,1.15,.025,.72,[.29,.026,.021],8)}if(name!=='tree-blood'&&name!=='forest-empty')actor(.6,name.startsWith('tree')?5:8,'soumei')}
   else if(name.startsWith('village')){ground([.36,.29,.21],6);road(1.1,6);rice(true);
   for(let i=0;i<280;i++){const x=(i%2?-1:1)*(1.4+rand()*9),z=rand()*58;const col=[.12,.085,.05];t([x,.003,z],[x+.08,.004,z+.64],[x+.18,.003,z+.25],col,8)}for(let i=0;i<8;i++){hut((i%2?-1:1)*(4+rand()*3),8+i*5);actor((rand()-.5)*5,4+i*3,'villager',true)}}
   else if(name.startsWith('shrine')){ground();road(1.1,6);torii(7);hut(0,18);for(let i=0;i<30;i++)jizo((i%2?-1:1)*(1.85+rand()*2.5),3+i*.85);forest();if(name==='shrine-statue')jizo(0,3.5)}
   else{ground(name.startsWith('field')?[.12,.19,.22]:grass,5);road(name.startsWith('field')?.48:1.4);rice();for(let z=8;z<80;z+=15)pole(center(z)+1.85,z,warped?Math.sin(z*.74)*(.4+Math.min(z*.03,1.1)):0);
    if(name==='junction'){
      for(let i=0;i<3;i++){const x=i===0?12:i===1?-12:-7,z=i===2?23:8,w=i===1?.45:1.1;const a=[-w,.025,2],b=[w,.025,2],d=[x-w,.025,z],e=[x+w,.025,z];q(a,b,e,d,[.3,.28,.24],4)}
      hut(3.4,3.5);torii(17);
    }
    if(name==='scarecrows'||name==='junction'){for(let i=0;i<32;i++){const x=(name==='junction'?1:(i%2?-1:1))*(1.85+rand()*7),z=3+rand()*40;scarecrow(x,z,1.55+rand()*.38,(rand()-.5)*6.28)}}
    if(name==='mio-road'||name==='field-mio'||name==='field-grab')actor(.35,4,'mio');
    if(name==='field-grab'||name==='field-underwater'){for(let i=0;i<5;i++)tube(-.4+i*.15,0,2.6,.045,.34,[.28,.22,.16]);orb(-.15,.18,2.9,.17,.13,.15,[.36,.31,.25])}
    if(name.startsWith('road-loop')){for(let i=0;i<(name==='road-loop-dense'?28:10);i++){const z=4+i*(name==='road-loop-dense'?2.3:5.5),x=(i%2?-1:1)*(3.5+(i%3)*1.2);hut(x,z);for(let j=0;j<(name==='road-loop-dense'?5:2);j++)scarecrow((j%2?-1:1)*(2.1+j*.9),z+j*.48,1.62,(j%2)*Math.PI)}}
    if(name==='road-warning'||name==='road-wrath'||name==='road-collapse'||name==='road-aftershock'){for(let i=0;i<11;i++){const z=3+i*5,x=(i%2?-1:1)*(2.8+i*.12);tube(x,0,z,.08,2.5+i*.15,[.23,.19,.15]);box(x,2.1+i*.15,z,1.2,.12,.15,wood);if(i>3)box(x+.35,0,z+.3,.6,.07,.65,[.09,.065,.06])}}
    if(name==='road-rift'||name==='road-collapse'||name==='road-aftershock')fissure();if(name==='road-rift')actor(center(5)+.42,5,'mio')
    if(name==='road-lost'||name==='road-stranger')actor(.1,11,'villager');
    if(name==='real'||name==='streetlight'){for(let i=0;i<8;i++)hut((i%2?-1:1)*(5+rand()*4),35+i*4,true);box(0,.6,33,.7,.35,.04,[.95,.88,.61],8)}
   }
   const buf=gl.createBuffer(),count=R.arr.length/12;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(R.arr),gl.STATIC_DRAW);return {buf,count,actors};
  }finally{R.arr=old}
 }
 function draw(name,P,effect,tick=0){
  if(name==='black')return;const key=Number(sprites.ready('mio'))+''+Number(sprites.ready('scarecrow'));let m=cache.get(name);if(!m||m.key!==key){if(m)gl.deleteBuffer(m.buf);m=build(name);m.key=key;cache.set(name,m)}
  const wrath=name==='road-warning'||name==='road-wrath'||name==='road-collapse'||name==='road-aftershock'||name.startsWith('road-loop');
  const room=name.startsWith('room')||name.startsWith('house'),day=name.startsWith('village'),forest=name.startsWith('forest')||name.startsWith('tree'),warp=effect==='rift'||effect==='quake';
  let yaw=P.yaw+(warp?Math.sin(tick*13)*(name==='road-collapse'?.085:.018):0),pitch=P.pitch+(warp?Math.cos(tick*17)*(name==='road-collapse'?.06:.013):0);
  const crimson=name==='road-warning'?.14:name==='road-wrath'?.31:name==='road-collapse'?.43:name==='road-aftershock'?.24:name.startsWith('road-loop')?.19:0;
  gl.clearColor(day?.32:crimson||.018,day?.26:crimson*.16||.030,day?.19:crimson*.19||.064,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  if(!day&&(!room||name==='room-open'))R.drawSky({yaw,pitch,red:name==='real'?0:1,buf:m.buf});else{gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);for(let [n,size,offset] of [['p',3,0],['n',3,12],['col',3,24],['uv',2,36],['kind',1,44]]){let loc=gl.getAttribLocation(program,n);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,48,offset)}}
  gl.uniform3f(U.eye,P.px,effect==='submerged'?.35:effect==='kneel'?.85:1.65,P.pz);gl.uniform1f(U.yaw,yaw);gl.uniform1f(U.pitch,pitch);gl.uniform1f(U.aspect,c.width/c.height);gl.uniform3f(U.forward,Math.sin(yaw),Math.sin(pitch),Math.cos(yaw));gl.uniform1f(U.lamp,forest?0:room||day?1:P.lamp?1:0);gl.uniform1f(U.red,0);gl.drawArrays(gl.TRIANGLES,0,m.count);
  const companion=['road-companion','road-warning','road-wrath','road-collapse','field-companion'].includes(name)&&sprites.ready('mio')?[{x:name==='field-companion'?.05:.36,z:P.pz+2.8,type:'mio',h:1.59,heading:0,y:Math.sin(tick*7)*.018}]:[];
  sprites.draw(m.actors.concat(companion),P,{yaw,pitch,eyeY:effect==='submerged'?.35:effect==='kneel'?.85:1.65,day});
 }
 return Object.freeze({draw});
}
