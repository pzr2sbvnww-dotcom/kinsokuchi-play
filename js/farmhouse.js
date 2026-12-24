// The old farmhouse has its own static geometry and distance-based appearance.
export const dependencies=["renderer","terrain"];
const FRONT=16,BACK=23;
export function revealAt(distance){const t=Math.max(0,Math.min(1,(37-distance)/29));return t*t*(3-2*t)}
export function init(ctx){
 const {gl,program,quad,tri}=ctx.renderer;
 const box=ctx.terrain.box,mid=(FRONT+BACK)/2;
 const wood=[.115,.073,.045],beam=[.066,.043,.030],plaster=[.225,.235,.23],stone=[.19,.205,.205],tile=[.075,.095,.11];
 const door=[.089,.055,.036],doorGrain=[.132,.087,.053];
 const timberPalette=[[.079,.050,.032],[.115,.075,.046],[.143,.095,.058],[.092,.068,.048],[.123,.079,.046],[.070,.047,.035]];
 const boardColor=n=>timberPalette[((Math.floor(n*997)%6)+6)%6];
 const B=(x,y,z,w,h,d,c,k=9)=>box(x,y,z,w,h,d,c,k);
 ctx.renderer.arr=[];
 // Raised stone foundation, cracked approach and wooden veranda.
 B(0,-.17,mid,9.8,.20,8.4,stone,12);B(0,.03,mid,9.1,.32,7.4,stone,12);
 for(let i=0;i<13;i++)B(-4.2+i*.7,.03,FRONT-.27,.66,.26,.42,[.24+(i%3)*.025,.24,.22],12);
 B(0,.08,FRONT-.72,3.2,.13,1.3,stone,12);B(0,.20,FRONT-.39,2.75,.15,.8,stone,12);
 B(0,.35,mid,8.9,2.75,7,plaster,11);
 // A full second storey with aged plaster, continuous timber framing and dark shoji.
 B(0,3.04,mid+.55,7.15,2.04,5.85,plaster,11);
 // A broad first-floor silhouette, with asymmetrical side wings and an inset upper floor.
 B(-3.85,.38,FRONT+.35,2.7,2.44,3.8,wood,9);
 B(3.92,.38,FRONT+.65,2.45,2.38,3.35,wood,9);
 for(const x of [-4.85,4.88])for(const y of [.47,1.34,2.65])B(x,y,FRONT-.32,.16,.13,2.65,beam);
 // Deep horizontal eaves physically separate the floors and cast a broad shadow.
 B(0,2.98,FRONT-.52,10.45,.20,1.65,beam,10);
 B(0,3.11,FRONT-.65,10.8,.10,1.7,tile,10);
 for(let i=0;i<27;i++)B(-5.15+i*.395,2.96,FRONT-1.40,.17,.13,.25,tile,10);
 for(const y of [3.02,4.95])B(0,y,FRONT+.35,7.35,.16,.24,beam);
 for(const x of [-3.45,-2.35,-1.2,0,1.2,2.35,3.45])B(x,3.02,FRONT+.32,.15,2.05,.20,beam);
 // One continuous band of closely spaced upper shoji, with fine mullions.
 B(0,3.70,FRONT+.22,6.18,.78,.09,[.085,.105,.11],13);
 for(let i=0;i<=24;i++){
  const x=-3.08+i*6.16/24;
  B(x,3.70,FRONT+.10,.034,.84,.075,beam);
 }
 for(const y of [3.69,4.08,4.47])B(0,y,FRONT+.09,6.28,.044,.08,beam);
 for(const x of [-3.15,3.15])B(x,3.69,FRONT+.08,.09,.88,.11,beam);
 for(const side of [-1,1])for(let z=FRONT+.3;z<BACK;z+=1.3)B(side*3.57,3.02,z,.15,2.03,.18,beam);
 // Sugi boards, weathered heavy posts and exposed lintels.
 for(let x=-4.35;x<=4.36;x+=.29){
  if(Math.abs(x)<.98)continue;
  const h=1.12;
  B(x,.35,FRONT-.045,.275,h,.095,boardColor(x),9);
 }
 for(const side of [-1,1]){
  for(let z=FRONT+.14;z<BACK;z+=.31)B(side*4.48,.35,z,.11,1.15,.29,boardColor(z+side*.13),9);
  for(let z=FRONT;z<=BACK+.01;z+=1.4)B(side*4.51,.28,z,.16,2.85,.18,beam);
 }
 for(const x of [-4.39,-3.2,-1.1,1.1,3.2,4.39])B(x,.27,FRONT-.12,.17,2.89,.21,beam);
 for(const y of [.34,1.45,2.79,3.06])B(0,y,FRONT-.13,9.02,.14,.20,beam);
 // Twin sliding doors: solid dark timber below and unglazed vertical lattice above.
 B(0,.28,FRONT-.19,2.13,2.47,.18,door,9);
 for(const x of [-.525,.525]){
  for(let j=0;j<5;j++)B(x-.406+j*.203,.32,FRONT-.305,.195,1.20,.05,boardColor(x+j*.029),9);
  // Dark recessed backing, not glass; slim timber slats on each sliding leaf.
  B(x,1.55,FRONT-.31,.96,.86,.035,[.025,.029,.03],9);
  for(let i=0;i<7;i++)B(x-.405+i*.135,1.55,FRONT-.405,.038,.86,.065,wood,9);
  B(x,1.52,FRONT-.42,1.015,.065,.075,beam);
  B(x,2.41,FRONT-.42,1.015,.065,.075,beam);
 }
 for(const x of [-1.065,0,1.065])B(x,.30,FRONT-.44,.055,2.43,.08,beam);
 for(const y of [.30,2.69])B(0,y,FRONT-.44,2.15,.055,.08,beam);
 for(const x of [-.085,.085])B(x,1.18,FRONT-.47,.035,.14,.035,[.14,.14,.12],12);
 // Narrow open timber transom above the sliding doors: no glass or luminous panel.
 // A recessed black void and evenly spaced vertical wooden bars read as a traditional ranma.
 B(0,2.43,FRONT-.325,1.93,.40,.025,[.025,.029,.03],9);
 for(const x of [-.94,.94])B(x,2.41,FRONT-.395,.065,.45,.075,beam);
 for(const y of [2.40,2.82])B(0,y,FRONT-.395,2.02,.055,.075,beam);
 for(let i=-7;i<=7;i++)B(i*.125,2.43,FRONT-.42,.038,.37,.06,wood,9);
 // Warm shoji, protected by dark wooden lattices. Light is separate material.
 for(const x of [-2.67,2.67]){
  B(x,1.02,FRONT-.18,2.35,1.41,.20,beam);
  quad([x-1.04,1.13,FRONT-.30],[x+1.04,1.13,FRONT-.30],[x+1.04,2.31,FRONT-.30],[x-1.04,2.31,FRONT-.30],[.205,.215,.195],13);
  for(let j=-4;j<=4;j++)B(x+j*.235,1.09,FRONT-.34,.047,1.26,.055,wood);
  for(let j=0;j<4;j++)B(x,1.12+j*.39,FRONT-.35,2.16,.046,.06,wood);
  for(const dx of [-1.10,1.10])B(x+dx,1.02,FRONT-.37,.12,1.43,.1,beam);
  B(x,1.02,FRONT-.38,2.34,.12,.10,beam);B(x,2.35,FRONT-.38,2.34,.12,.10,beam);
 }
 // Front-facing long roof, curved eaves and repeated overlapping kawara tile courses.
 const half=4.05,crown=6.72,eaves=5.12,depth=3.65;
 const roofY=d=>eaves+(crown-eaves)*Math.pow(Math.max(0,1-d/depth),1.25);
 for(const sign of [-1,1]){
  for(let row=0;row<12;row++){
   const aa=row*depth/12,bb=Math.min(depth,(row+1)*depth/12+.045);
   for(let col=0;col<33;col++){
    const x0=-half+col*2*half/33,x1=x0+2*half/33+.012,xm=(x0+x1)/2;
    const za=mid+sign*aa,zb=mid+sign*bb,ya=roofY(aa)+.016,yb=roofY(bb)+.016;
    const v=.76+.18*(.5+.5*Math.sin(col*19.6+row*13.7+sign*3));
    const c=tile.map(n=>n*v);
    quad([x0,ya,za],[xm,ya+.065,za],[xm,yb+.065,zb],[x0,yb,zb],c,10);
    quad([xm,ya+.065,za],[x1,ya,za],[x1,yb,zb],[xm,yb+.065,zb],c,10);
   }
  }
  B(0,eaves-.09,mid+sign*depth,8.3,.13,.16,beam);
  for(let col=0;col<25;col++){let x=-3.9+col*.325;B(x,eaves-.15,mid+sign*(depth-.08),.085,.13,.35,wood)}
 }
 // Gabled ends and layered ridge, including simple ornamental endcaps.
 for(const x of [-3.58,3.58]){
  tri([x,5.15,mid-depth+.55],[x,5.15,mid+depth-.55],[x,crown-.04,mid],plaster,11);
  B(x,5.08,mid,.16,.18,7.65,beam);
 }
 for(let i=0;i<33;i++)B(-3.96+i*.245,crown+.025,mid,.29,.12,.27,tile,10);
 B(0,crown+.136,mid,8.25,.075,.19,[.19,.20,.21],10);
 for(const x of [-4.05,4.05])B(x,crown,mid,.22,.40,.42,[.20,.21,.23],10);
 // Projecting entrance porch, pitched gable and visible supporting timber.
 B(0,.12,FRONT-1.0,3.35,.20,1.7,stone,12);
 for(const x of [-1.65,1.65])B(x,.36,FRONT-1.22,.20,2.20,.20,beam);
 B(0,2.70,FRONT-1.25,3.9,.18,.24,beam);
 tri([-2.05,2.75,FRONT-1.28],[2.05,2.75,FRONT-1.28],[0,3.57,FRONT-1.28],wood,9);
 B(0,3.54,FRONT-1.3,.26,.18,.4,tile,10);
 // A shallow entrance canopy and exposed supports.
 for(let i=0;i<16;i++){const x0=-2.4+i*.3;quad([x0,3.04,FRONT-.1],[x0+.29,3.04,FRONT-.1],[x0+.29,2.63,FRONT-1.08],[x0,2.63,FRONT-1.08],tile,10)}
 B(0,2.58,FRONT-1.08,4.85,.10,.15,beam);
 for(const x of [-2.3,2.3])B(x,.32,FRONT-.96,.14,2.25,.14,beam);
 const mesh=gl.createBuffer(),count=ctx.renderer.arr.length/12;
 gl.bindBuffer(gl.ARRAY_BUFFER,mesh);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(ctx.renderer.arr),gl.STATIC_DRAW);ctx.renderer.arr=null;
 const revealUniform=gl.getUniformLocation(program,'houseReveal');
 function draw(p){
  const distance=Math.hypot(p.x,FRONT-p.z);
  gl.useProgram(program);gl.uniform1f(revealUniform,revealAt(distance));gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
  for(const [name,size,offset] of [['p',3,0],['n',3,3],['col',3,6],['uv',2,9],['kind',1,11]]){const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,48,offset*4)}
  gl.drawArrays(gl.TRIANGLES,0,count);
 }
 return Object.freeze({draw});
}
