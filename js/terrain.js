// Feature owns its private state. Only the API below is shared.
export const dependencies = ["renderer"];
export function init(ctx){
ctx.renderer.quad([-1.4,0,-100],[-1.4,0,450],[1.4,0,450],[1.4,0,-100],[.3,.3,.3],0);
for(let side of [-1,1]){ctx.renderer.quad([side*1.4,0,-100],[side*1.4,0,450],[side*1.65,-.20,450],[side*1.65,-.20,-100],[.23,.19,.13],6);ctx.renderer.quad([side*1.65,-.20,-100],[side*1.65,-.20,450],[side*160,-.20,450],[side*160,-.20,-100],[.17,.30,.38],5);}
function box(x,y,z,w,h,d,col,k=2){let a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],C=[c[0],y+h,c[2]],E=[e[0],y+h,e[2]];ctx.renderer.quad(a,b,B,A,col,k);ctx.renderer.quad(b,c,C,B,col,k);ctx.renderer.quad(c,e,E,C,col,k);ctx.renderer.quad(e,a,A,E,col,k);ctx.renderer.quad(A,B,C,E,col,k)}
// Fixed cultivated rice clumps, curved narrow leaves.
for(let z=-36;z<240;z+=.34){for(let side of [-1,1])for(let j=0;j<30;j++){let x=side*(1.77+j*.50+(ctx.renderer.rnd()-.5)*.065),zz=z+(ctx.renderer.rnd()-.5)*.065,h=.73+ctx.renderer.rnd()*.19;for(let k=0;k<6;k++){let ang=k*2.399+ctx.renderer.rnd()*.45,dx=Math.cos(ang),dz=Math.sin(ang),w=.009+ctx.renderer.rnd()*.008,lean=.20+ctx.renderer.rnd()*.20,hh=h*(.78+ctx.renderer.rnd()*.22),bx=x+(ctx.renderer.rnd()-.5)*.065,bz=zz+(ctx.renderer.rnd()-.5)*.065,color=[.09+ctx.renderer.rnd()*.065,.19+ctx.renderer.rnd()*.085,.065+ctx.renderer.rnd()*.045];let prev=null;for(let i=0;i<=3;i++){let t=i/3,off=lean*t*t,y=-.20+hh*(1.65*t-.72*t*t),ww=w*(i===3?.025:Math.sin(Math.PI*(.16+.84*t)));let a=[bx+dx*off-dz*ww,y,bz+dz*off+dx*ww],b=[bx+dx*off+dz*ww,y,bz+dz*off-dx*ww];if(prev)ctx.renderer.quad(prev[0],prev[1],b,a,color,1);prev=[a,b]}}}}
// Fixed distant paddy canopy, houses and power poles.
for(let z=-90;z<440;z+=10)for(let side of [-1,1])ctx.renderer.quad([side*16.05,.37,z],[side*100,.37,z],[side*100,.37,z+10],[side*16.05,.37,z+10],[.12,.25,.10],1);
for(let i=0;i<7;i++){let x=(i%2?1:-1)*(34+ctx.renderer.rnd()*72),z=96+ctx.renderer.rnd()*170,w=6+ctx.renderer.rnd()*5,d=7+ctx.renderer.rnd()*5,h=4;box(x,0,z,w,h,d,[.23,.24,.23]);let a=[x-w*.59,h,z-d*.6],b=[x+w*.59,h,z-d*.6],cc=[x+w*.59,h,z+d*.6],e=[x-w*.59,h,z+d*.6],A=[x,h+2,z-d*.6],B=[x,h+2,z+d*.6];ctx.renderer.quad(a,A,B,e,[.09,.12,.14]);ctx.renderer.quad(A,b,cc,B,[.09,.12,.14]);ctx.renderer.tri(a,b,A,[.18,.19,.19]);ctx.renderer.tri(e,cc,B,[.18,.19,.19]);ctx.renderer.quad([x-1,1.8,z-d/2-.015],[x+.3,1.8,z-d/2-.015],[x+.3,2.6,z-d/2-.015],[x-1,2.6,z-d/2-.015],[.49,.35,.15],3)}
for(let z=-30;z<400;z+=39){box(1.22,0,z,.26,9,.26,[.38,.39,.37],4);box(1.22,.12,z,.29,.3,.29,[.23,.25,.23],4);box(1.22,1.35,z,.267,.09,.267,[.18,.20,.20],2);box(1.22,1.52,z,.268,.25,.268,[.44,.43,.36],2);box(1.22,8.55,z,1.5,.12,.12,[.21,.24,.24]);for(let i=0;i<8;i++){let z0=z+i*39/8,z1=z+(i+1)*39/8,y0=8.6-.65*Math.sin(i*Math.PI/8),y1=8.6-.65*Math.sin((i+1)*Math.PI/8);ctx.renderer.quad([1.22,y0,z0],[1.25,y0,z0],[1.25,y1,z1],[1.22,y1,z1],[.12,.15,.17])}}
// A continuous fixed mountain skyline.
for(let layer=0;layer<3;layer++)for(let i=0;i<120;i++){let a=i*Math.PI*2/120,b=(i+1)*Math.PI*2/120,R=370+layer*100;let h=t=>22+layer*9+13*Math.sin(t*3+layer)+8*Math.sin(t*7+layer*2)+3*Math.sin(t*17);ctx.renderer.quad([Math.sin(a)*R,-1,Math.cos(a)*R],[Math.sin(b)*R,-1,Math.cos(b)*R],[Math.sin(b)*R,h(b),Math.cos(b)*R],[Math.sin(a)*R,h(a),Math.cos(a)*R],[.035+layer*.012,.059+layer*.012,.071+layer*.015],3)}
const count=ctx.renderer.arr.length/12,buf=ctx.renderer.gl.createBuffer();ctx.renderer.gl.bindBuffer(ctx.renderer.gl.ARRAY_BUFFER,buf);ctx.renderer.gl.bufferData(ctx.renderer.gl.ARRAY_BUFFER,new Float32Array(ctx.renderer.arr),ctx.renderer.gl.STATIC_DRAW);ctx.renderer.arr=null;for(let [name,size,offset] of [['p',3,0],['n',3,3],['col',3,6],['uv',2,9],['kind',1,11]]){let loc=ctx.renderer.gl.getAttribLocation(ctx.renderer.program,name);ctx.renderer.gl.enableVertexAttribArray(loc);ctx.renderer.gl.vertexAttribPointer(loc,size,ctx.renderer.gl.FLOAT,false,48,offset*4)}let U={};for(let n of ['eye','yaw','pitch','aspect','forward','lamp','red','skyAnger'])U[n]=ctx.renderer.gl.getUniformLocation(ctx.renderer.program,n);
return Object.freeze({
    get U(){return U;},
    get box(){return box;},
    get buf(){return buf;},
    get count(){return count;}
});
}
