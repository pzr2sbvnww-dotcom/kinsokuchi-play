const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const dir='road-night-results';fs.mkdirSync(dir,{recursive:true}); const all={};
 for(const variant of ['before','after'])for(const quality of variant==='before'?['medium']:['low','medium','high']){
 const page=await browser.newPage({viewport:{width:640,height:480},deviceScaleFactor:1});
 const errors=[],httpErrors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))httpErrors.push(r.status()+' '+r.url())});
 await page.addInitScript(()=>{
  let q=[],stamp=0;window.requestAnimationFrame=f=>(q.push(f),q.length);window.ksStep=()=>{let a=q;q=[];stamp+=50;a.forEach(f=>f(stamp))};
  let prog=null;const gl=WebGLRenderingContext.prototype,old=gl.useProgram,draw=gl.drawElements,arr=gl.drawArrays,loc=gl.getUniformLocation,blenderPrograms=new WeakSet();
  window.ksStats={skin:0,drawCalls:0,vertices:0,indices:0};
  gl.useProgram=function(p){prog=p;return old.call(this,p)};
  gl.getUniformLocation=function(p,n){let l=loc.call(this,p,n);if(l&&n==='blenderSkin')blenderPrograms.add(p);return l};
  gl.drawElements=function(...a){window.ksStats.drawCalls++;window.ksStats.indices+=a[1];if(prog&&blenderPrograms.has(prog))window.ksStats.skin++;return draw.apply(this,a)};
  gl.drawArrays=function(...a){window.ksStats.drawCalls++;window.ksStats.vertices+=a[2];return arr.apply(this,a)};
 });
 const model=variant==='before'?'wanderer-v3.ksw':'wanderer-v4.ksw';
 const response=page.waitForResponse(r=>r.url().includes(model)&&r.status()===200,{timeout:90000});
 await page.goto('http://127.0.0.1:'+(variant==='before'?8763:8762)+'/?dev=1&quality='+quality,{waitUntil:'domcontentloaded'});
 await response;await page.waitForFunction(()=>!!window.__ksRegistry,{timeout:90000});await page.waitForTimeout(1200);
 const scenes=[['road',2,1,0,0,0,true,-.22,null],['road-dark',2,1,0,0,0,false,-.22,null],['far',3,1,0,0,19,true,-.13,null],['front',3,1,0,0,3.3,true,-.13,null],['close',3,1,0,0,1.9,true,-.04,null],['side',3,0,1.5,0,3.3,true,-.13,{x:1,z:0}],['back',3,0,1.9,0,3.3,true,-.13,{x:0,z:1}],['run',4,2,2.1,0,3.3,true,-.13,null],['run2',4,2,3.7,0,3.3,true,-.13,null],['dark',3,1,0,0,3.3,false,-.13,null]];
 for(const [name,stage,mode,phase,x,z,lamp,pitch,heading] of scenes.filter(a=>quality==='medium'||['road','road-dark','run'].includes(a[0]))){
   const data=await page.evaluate(({stage,mode,phase,x,z,lamp,pitch,heading})=>{
    const r=window.__ksRegistry,P=r.get('player-state'),S=r.get('story'),W=r.get('wanderer'),H=r.get('shed-event');
    Object.assign(P,{px:0,pz:0,yaw:0,pitch,lamp,active:false});Object.assign(S,{stage,red:1});Object.assign(W,{ex:x,ez:z,mode,phase});H.shedVisible=false;H.inside=false;H.escaped=false;window.__ksHeading=heading;
    for(const x of ['menu','hud','pause','lamp','run','joy','sub','event','grain','enterShed','hideControls'])document.getElementById(x).style.display='none';
    window.ksStep();window.ksStats={skin:0,drawCalls:0,vertices:0,indices:0};window.ksStep();
    const c=document.getElementById('c'),g=c.getContext('webgl'),bytes=new Uint8Array(c.width*c.height*4);g.readPixels(0,0,c.width,c.height,g.RGBA,g.UNSIGNED_BYTE,bytes);
    const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const ctx=o.getContext('2d'),im=ctx.createImageData(o.width,o.height);
    for(let y=0;y<o.height;y++)im.data.set(bytes.subarray(y*o.width*4,(y+1)*o.width*4),(o.height-y-1)*o.width*4);
    ctx.putImageData(im,0,0);let sum=0,count=0,max=0,bright=0;for(let y=Math.floor(o.height*.56);y<Math.floor(o.height*.94);y++)for(let x=Math.floor(o.width*.30);x<Math.floor(o.width*.70);x++){const p=4*(y*o.width+x);let l=.2126*im.data[p]+.7152*im.data[p+1]+.0722*im.data[p+2];sum+=l;count++;max=Math.max(max,l);if(l>25)bright++;}
    return {img:o.toDataURL('image/png'),err:g.getError(),stats:window.ksStats,mean:sum/count,max,bright:bright/count};
   },{stage,mode,phase,x,z,lamp,pitch,heading});
   const key=variant+'-'+quality+'-'+name;
   fs.writeFileSync(dir+'/'+key+'.png',Buffer.from(data.img.split(',')[1],'base64'));delete data.img;all[key]=data;console.log(key,JSON.stringify(data));
   assert.equal(data.err,0,key+' GL errors');if(stage===3||stage===4)assert.ok(data.stats.skin>0,key+' actual 3D model draw');
 }
 assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);await page.close();
 }
 fs.writeFileSync(dir+'/stats.json',JSON.stringify(all,null,2));
 for(const q of ['low','medium','high']){
   const on=all['after-'+q+'-road'],off=all['after-'+q+'-road-dark'];
   assert.ok(on.mean>off.mean*2.0&&on.max>28,q+' beam visibly lights road and off is darker');
   assert.ok(off.mean<all['before-medium-road-dark'].mean*.65,q+' ambient reduced');
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
