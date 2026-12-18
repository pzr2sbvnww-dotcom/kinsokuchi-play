// Render transient gravitational distortions in world space using the shared
// terrain shader. A tiny streaming mesh is separate from the cached road.
export function createRiftVisual(R){
 const {gl,program}=R,buffer=gl.createBuffer(),attributes=[['p',3,0],['n',3,12],['col',3,24],['uv',2,36],['kind',1,44]].map(([name,size,offset])=>[gl.getAttribLocation(program,name),size,offset]);
 function draw(rifts,time){
  if(!rifts.length)return;
  const old=R.arr;R.arr=[];
  try{
   for(const o of rifts){
    const {x,z,rx,rz,seed,major}=o,at=(u,v,y)=>[x+u*rx,y,z+v*rz],base=[.08,.07,.08];
    // Enlarged, continuous surface, with UVs for the distorted ground texture.
    R.quad(at(-1.27,-1.27,.036),at(1.27,-1.27,.036),at(1.27,1.27,.036),at(-1.27,1.27,.036),base,45);
    // Twisted, tapered ash and torn folds of space rise and curl into the core.
    // Their width and height are modulated by the same appearance envelope.
    const strands=major?7:3;
    for(let i=0;i<strands;i++){
     const a=seed*.17+i*2*Math.PI/strands-time*(.74+i*.013),h=(major?.39:.19)*o.strength;
     const point=(t,side)=>{const angle=a+2.9*t+.11*Math.sin(time*2+i+t*11),r=1.04-.87*t,width=(.014+.037*Math.sin(Math.PI*t))*side;
      return at(Math.cos(angle)*(r+width),Math.sin(angle)*(r+width),.044+h*Math.sin(Math.PI*t)*(.65+.35*Math.sin(i*4.3)**2));};
     for(let k=0;k<9;k++){const t=k/9,u=(k+1)/9;
      R.quad(point(t,-1),point(t,1),point(u,1),point(u,-1),base,47);
     }
    }
    // Small airborne fragments converge on the center rather than hovering.
    for(let i=0;i<(major?22:7);i++){
     const f=((time*.64+i*.173+seed*.013)%1+1)%1,a=i*2.399+time*(1.1+f),r=1.23*(1-f),y=.045+Math.sin(Math.PI*f)*(major?.76:.34)*o.strength,d=(major?.027:.015)*(1-f);
     R.tri(at(Math.cos(a)*r-d,Math.sin(a)*r,y),at(Math.cos(a)*r+d,Math.sin(a)*r+d,y+.025),at(Math.cos(a)*r,Math.sin(a)*r-d,y+.065),[.19,.125,.11],8);
    }
   }
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(R.arr),gl.DYNAMIC_DRAW);
   for(const [loc,size,offset] of attributes){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,48,offset)}
   gl.drawArrays(gl.TRIANGLES,0,R.arr.length/12);
  }finally{R.arr=old}
 }
 return {draw};
}
