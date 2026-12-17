// Independent, screen-space hiding interiors. No gameplay state or media downloads.
// The wood is generated once, from a deterministic longitudinal grain pattern.
export const PEEK_START=3, PEEK_SECONDS=10, PEEK_END=PEEK_START+PEEK_SECONDS, HIDE_EXIT=PEEK_END+6;
export const PEEK_TURN_START=PEEK_END-2;
const mix=(a,b,t)=>a+(b-a)*t;
const fract=n=>n-Math.floor(n);
function hash(x,y){return fract(Math.sin(x*127.1+y*311.7+27.19)*43758.5453123)}
function noise(x,y){
 const ix=Math.floor(x),iy=Math.floor(y),fx=fract(x),fy=fract(y),u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 return mix(mix(hash(ix,iy),hash(ix+1,iy),u),mix(hash(ix,iy+1),hash(ix+1,iy+1),u),v);
}
export function woodGrain(x,y){
 // Long, uneven fibres, broad growth rings and sparse closed knots.
 let warp=x+9*noise(x/37,y/138)+3*noise(x/13,y/49);
 let grain=noise(warp*1.2,y/85),fine=noise(warp*3.5,y/19);
 let rings=Math.pow(.5+.5*Math.sin(warp*.71+noise(x/20,y/180)*3),3);
 let knot=0;
 for(const [kx,ky] of [[75,135],[236,396],[325,246]]){
  const dx=(x-kx)/17,dy=(y-ky)/43,r=Math.hypot(dx,dy);
  if(r<2.7)knot+=Math.exp(-r*.92)*(.4+.6*Math.pow(.5+.5*Math.cos(r*11),4));
 }
 return Math.max(0,Math.min(1,.36+.30*grain+.12*fine-.18*rings-.37*knot+.025*(hash(x,y)-.5)));
}
function woodTexture(){
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=512;
 const g=canvas.getContext?.('2d');if(!g||!canvas.toDataURL)return '';
 const img=g.createImageData(canvas.width,canvas.height);
 for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
  const v=woodGrain(x,y),i=(y*canvas.width+x)*4;
  img.data[i]=30+97*v;img.data[i+1]=19+69*v;img.data[i+2]=13+46*v;img.data[i+3]=255;
 }
 g.putImageData(img,0,0);return 'url("'+canvas.toDataURL('image/jpeg',.82)+'")';
}
export function createHidingView(){
 const wood=woodTexture();
 function root(id,kind){
  const el=document.createElement('div');el.id=id;el.className='hiding-interior '+kind;el.style.display='none';
  el.setAttribute?.('aria-hidden','true');
  if(wood)el.style.setProperty?.('--hide-wood',wood);
  document.body.appendChild(el);return el;
 }
 function surface(parent,cls){const el=document.createElement('div');el.className=cls;parent.appendChild(el);return el}
 function shell(el){for(const name of ['left','right','ceiling','floor'])surface(el,'hide-surface hide-'+name)}
 const closet=root('archiveHideMask','hide-closet');
 const left=surface(closet,'hide-leaf hide-leaf-left'),right=surface(closet,'hide-leaf hide-leaf-right');
 for(const leaf of [left,right])surface(leaf,'hide-inset');
 // A fixed, jagged hole in the wood; moving the eye changes visibility, never the leaves.
 surface(closet,'hide-peek-shutter');
 shell(closet);surface(closet,'hide-top-rail');
 // Oshiiire has a different sliding front, track and wooden shelf overhead.
 const board=root('bedroomBoard','hide-oshiiire');
 const door=surface(board,'hide-sliding-door');
 for(let i=0;i<5;i++)surface(door,'hide-board-plank');
 const crack=surface(door,'hide-crack'),eye=surface(door,'hide-eye');crack.style.opacity='0';eye.style.opacity='0';
 surface(door,'hide-sliding-handle');shell(board);surface(board,'hide-shelf');
 function sync(){document.body.classList?.toggle('interior-hiding',closet.style.display==='block'||board.style.display==='block')}
 function showCloset(open){closet.style.display='block';closet.className='hiding-interior hide-closet'+(open?' is-peeking':'');sync()}
 function hideCloset(){closet.style.display='none';closet.className='hiding-interior hide-closet';sync()}
 function showBedroom(){board.style.display='block';sync()}
 function moveBoard(gap,rattle=0){door.style.transform='translateX('+gap.toFixed(3)+'%) translate('+(-rattle*.6).toFixed(2)+'px,'+rattle.toFixed(2)+'px)';board.style.setProperty?.('--board-gap',gap.toFixed(3)+'%')}
 function hideBedroom(){moveBoard(0);door.style.transform='';board.style.display='none';sync()}
 return {closet,board,door,crack,eye,showCloset,hideCloset,showBedroom,hideBedroom,moveBoard};
}
