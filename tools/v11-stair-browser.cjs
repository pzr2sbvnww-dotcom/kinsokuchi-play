const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const dir='v11-stair-results';fs.mkdirSync(dir,{recursive:true});const all={};
 try{
 for(const variant of ['after'])for(const quality of variant==='before'?['medium']:['medium']){
  const page=await browser.newPage({viewport:{width:390,height:694},deviceScaleFactor:1});
  const errors=[],http=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))http.push(r.status()+' '+r.url())});
  await page.addInitScript(()=>{
   let q=[],stamp=0;window.requestAnimationFrame=f=>(q.push(f),q.length);window.ksStep=()=>{let a=q;q=[];stamp+=50;a.forEach(f=>f(stamp))};
   const gl=WebGLRenderingContext.prototype,old=gl.useProgram,draw=gl.drawElements,arr=gl.drawArrays,loc=gl.getUniformLocation,unif=gl.uniform1f,skins=new WeakSet(),names=new WeakMap();let prog=null;
   window.ksMaps={};window.ksStats={skin:0,drawCalls:0,vertices:0,indices:0};
   gl.useProgram=function(p){prog=p;return old.call(this,p)};
   gl.getUniformLocation=function(p,n){let l=loc.call(this,p,n);if(l){names.set(l,n);if(n==='blenderSkin')skins.add(p)}return l};
   gl.uniform1f=function(l,v){if(l&&['ksShedReady','ksSkinReady','ksHairReady','ksMudReady','ksBrightness','ksReach','ksRelief','ksReflection','ksGroundColor'].includes(names.get(l)))window.ksMaps[names.get(l)]=v;return unif.call(this,l,v)};
   gl.drawElements=function(...a){window.ksStats.drawCalls++;window.ksStats.indices+=a[1];if(prog&&skins.has(prog))window.ksStats.skin++;return draw.apply(this,a)};
   gl.drawArrays=function(...a){window.ksStats.drawCalls++;window.ksStats.vertices+=a[2];return arr.apply(this,a)};
  });
  const model=page.waitForResponse(r=>r.url().includes('wanderer-v6.ksw')&&r.status()===200,{timeout:90000});
  await page.goto('http://127.0.0.1:'+(variant==='before'?8763:8762)+'/?dev=1&quality='+quality,{waitUntil:'domcontentloaded'});
  await model;await page.waitForFunction(()=>!!window.__ksRegistry,{timeout:90000});await page.waitForTimeout(1600);
  if(variant==='after')assert.ok(await page.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('earth-cedar-v7.jpg'))));
  await page.evaluate(()=>{
    document.querySelector('#devTuningToggle').click();
    const select=document.querySelector('#devTuningStage');select.value='house';select.onchange();
    const u=document.querySelector('#devTune-width');u.value='.55';u.oninput();document.querySelector('#devTuneSave').click();
    if(!document.querySelector('#devTuneStatus').textContent.includes('保存済み'))throw Error('save');
  });
  await page.reload({waitUntil:'load'});await page.waitForFunction(()=>!!window.__ksRegistry);
  await page.waitForTimeout(1100);
  for(const id of ['living','wide','guest','kitchen','lower','stairs','closeup','archive','backroom','crawlers','escape','closed','open','approach','near','before']){
    const result=await page.evaluate(id=>{
     const r=window.__ksRegistry,P=r.get('player-state'),S=r.get('story'),E=r.get('interior-event');
     Object.assign(S,{stage:6,red:1});r.get('shed-event').escaped=true;P.active=false;
     E.testStart(id==='wide'?'living':id==='escape'?'exit':id);
     P.lamp=true; for(const el of document.querySelectorAll('body>*:not(canvas)'))el.style.display='none';
     if(id==='lower')Object.assign(P,{px:5.81,pz:5.29,yaw:Math.PI,pitch:-.16});
     if(id==='closeup'){E.testStart('crawlers');for(let i=0;i<51;i++)E.update(.05);Object.assign(P,{px:17.62,pz:1.26,yaw:-Math.PI/2,pitch:-.71})}
     if(id==='crawlers')for(let i=0;i<40;i++)E.update(.05);
     if(id==='escape'){Object.assign(P,{px:5.8,pz:7.7,yaw:Math.PI,pitch:-.32});for(let i=0;i<53;i++)E.update(.05)}
     if(id==='closed'||id==='open'){
       Object.assign(P,{px:-1.26,pz:2.05,yaw:-Math.PI/2,pitch:-.25});E.update(.05);
       if(id==='open'){document.querySelector('#houseAction').click();for(let i=0;i<10;i++)E.update(.05)}
     }
     if(['approach','near','before'].includes(id)){
       S.stage=id==='before'?5:7;Object.assign(P,{px:0,pz:id==='before'?3.8:id==='near'?201.8:190,yaw:0,pitch:.1});
     }
     window.ksStep();const input=document.getElementById('devTune-width');
     if(id==='living'&&input.value!=='0.55')throw Error('restore '+input.value);
     if(id==='wide'){input.value='1.3';input.oninput()}
     window.ksStats={skin:0,drawCalls:0,vertices:0,indices:0};window.ksStep();
     const c=document.getElementById('c'),gl=c.getContext('webgl'),bytes=new Uint8Array(c.width*c.height*4);
     gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
     let light=0;for(let i=0;i<bytes.length;i+=4)light+=bytes[i]+bytes[i+1]+bytes[i+2];
     return {id,phase:E.phase,err:gl.getError(),stats:window.ksStats,light,img:c.toDataURL()};
    },id);
    fs.writeFileSync(dir+'/'+id+'.png',Buffer.from(result.img.split(',')[1],'base64'));delete result.img;console.log(result);all[id]=result;
    assert.equal(result.err,0);assert.equal(result.stats.skin,0);
  }
  assert.notEqual(all.closed.light,all.open.light);assert.ok(all.near.light>0);assert.ok(all.wide.light>all.living.light);
  assert.ok(all.crawlers.stats.vertices>all.archive.stats.vertices+20000);
  assert.ok(all.escape.stats.vertices>all.living.stats.vertices+18000);
  assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
  await page.close();
 }
 console.log('PASS V11 house, shared stair, light spread, persisted values, ambush and descent');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});