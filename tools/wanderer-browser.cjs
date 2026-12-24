const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 fs.mkdirSync('wanderer-results',{recursive:true});
 for(const quality of ['low','medium','high']){
 const page=await browser.newPage({viewport:{width:640,height:480},deviceScaleFactor:1});
 const errors=[],httpErrors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))httpErrors.push(r.status()+' '+r.url())});
 await page.addInitScript(()=>{
  let q=[],stamp=0;window.requestAnimationFrame=f=>(q.push(f),q.length);window.ksStep=()=>{let a=q;q=[];stamp+=50;a.forEach(f=>f(stamp))};
  let prog=null;const gl=WebGLRenderingContext.prototype,old=gl.useProgram,draw=gl.drawElements,loc=gl.getUniformLocation,blenderPrograms=new WeakSet();
  gl.useProgram=function(p){prog=p;return old.call(this,p)};
  gl.getUniformLocation=function(p,n){let l=loc.call(this,p,n);if(l&&n==='blenderSkin')blenderPrograms.add(p);return l};
  window.ksDraws=0;gl.drawElements=function(...args){if(prog&&blenderPrograms.has(prog))window.ksDraws++;return draw.apply(this,args)};
 });
 const response=page.waitForResponse(r=>r.url().includes('wanderer-v3.ksw')&&r.status()===200,{timeout:90000});
 await page.goto('http://127.0.0.1:8762/?dev=1&quality='+quality,{waitUntil:'domcontentloaded'});
 await response;await page.waitForFunction(()=>!!window.__ksRegistry,{timeout:90000});await page.waitForTimeout(800);
 for(const [name,mode,phase,heading,lamp] of [['front',1,0,null,true],['side',0,1.5,{x:1,z:0},true],['back',0,1.9,{x:0,z:1},true],['run',2,2.1,null,true],['run2',2,3.7,null,true],['dark',1,0,null,false]].filter(x=>quality==='medium'||x[0]==='run')){
  let before=await page.evaluate(()=>window.ksDraws);
  const data=await page.evaluate(({mode,phase,heading,lamp})=>{
   const r=window.__ksRegistry,P=r.get('player-state'),S=r.get('story'),W=r.get('wanderer'),H=r.get('shed-event');Object.assign(P,{px:0,pz:0,yaw:0,pitch:-.13,lamp,active:false});
   Object.assign(S,{stage:mode===2?4:3,red:1});Object.assign(W,{ex:0,ez:3.3,mode,phase});H.shedVisible=false;H.inside=false;H.escaped=false;window.__ksHeading=heading;
   for(const x of ['menu','hud','pause','lamp','run','joy','sub','event','grain','enterShed','hideControls'])document.getElementById(x).style.display='none';
   window.ksStep();window.ksStep();const c=document.getElementById('c'),g=c.getContext('webgl'),bytes=new Uint8Array(c.width*c.height*4);g.readPixels(0,0,c.width,c.height,g.RGBA,g.UNSIGNED_BYTE,bytes);
   const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d'),im=x.createImageData(o.width,o.height);
   for(let y=0;y<o.height;y++)im.data.set(bytes.subarray(y*o.width*4,(y+1)*o.width*4),(o.height-y-1)*o.width*4);
   x.putImageData(im,0,0);return {img:o.toDataURL('image/png'),err:g.getError(),draws:window.ksDraws};
  },{mode,phase,heading,lamp});
  assert.ok(data.draws>before,quality+' '+name+' Blender shader drawElements must execute');assert.equal(data.err,0);
  fs.writeFileSync('wanderer-results/'+quality+'-'+name+'.png',Buffer.from(data.img.split(',')[1],'base64'));console.log('PASS',quality,name,data.draws);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);await page.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
