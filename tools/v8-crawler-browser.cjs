const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const dir='v8-crawler-results';fs.mkdirSync(dir,{recursive:true});const all={};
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
  const scenes=[
   {name:'road',road:true,pitch:-.39},
   {name:'mud',road:true,z:4.15,pitch:-.76},
   {name:'road-dark',road:true,pitch:-.39,lamp:false},
   {name:'house',house:true,z:8,pitch:.02},
   {name:'entry',house:true,z:13.3,pitch:-.09},
   {name:'hall',house:true,floor:1,z:.16,pitch:-.28},
   {name:'wall',house:true,floor:1,x:0,z:2.23,yaw:1.29,pitch:-.07},
   {name:'tatami',house:true,floor:1,x:-2.06,z:4.06,yaw:-1.25,pitch:-.69},
   {name:'archive',house:true,floor:2,x:20.32,z:3.05,pitch:-.28},
   {name:'run',distance:2.8,mode:2,phase:1.45,pitch:-.10},
  ];
  scenes.push({name:'north',pitch:-.12},{name:'retry',floor:2,house:true});
  if(variant==='after')scenes.push({name:'trio',house:true,floor:2,x:22.9,z:4.25,yaw:.12,pitch:-.16},{name:'indoor',house:true,floor:1,z:3.3,yaw:Math.PI,pitch:-.09});
  for(const scene of scenes.filter(s=>['north','retry'].includes(s.name))){
   const data=await page.evaluate(async s=>{
    const r=window.__ksRegistry,P=r.get('player-state'),S=r.get('story'),W=r.get('wanderer'),H=r.get('shed-event');
    if(s.floor)r.get("interior-event").testStart(s.floor===2?"archive":"explore");
    Object.assign(P,{px:s.x??0,pz:s.z??0,yaw:s.yaw??0,pitch:s.pitch??0,lamp:s.lamp!==false,active:false});
    Object.assign(S,{stage:s.floor?6:s.house?5:s.road?2:s.shed||s.mode===2?4:3,red:1});
    Object.assign(W,{ex:s.shed||s.road||s.house?100:0,ez:s.shed||s.road||s.house?100:s.distance,mode:s.mode??1,phase:s.phase??0});
    H.shedVisible=!!s.shed;H.inside=!!s.inside;H.hidePhase=3;H.escaped=false;window.__ksHeading=s.heading??null;
    for(const id of ['menu','hud','pause','lamp','run','joy','sub','event','grain','enterShed','hideControls']){const e=document.getElementById(id);if(e)e.style.display='none';}
    const E=r.get('interior-event');
    if(s.name==='trio'){E.testStart('crawlers');for(let i=0;i<44;i++)E.update(.05);if(E.phase!=='return-downstairs')throw Error(E.phase)}
    if(s.name==='indoor'){E.testStart('chase');Object.assign(P,{px:0,pz:3.3,yaw:Math.PI,pitch:-.09,lamp:true,active:false})}
    window.ksStep();window.ksStats={skin:0,drawCalls:0,vertices:0,indices:0};window.ksStep();
    if(s.name==='north'){
      const {createJourney}=await import('/js/endings/journey.js');
      const j=createJourney('north');j.mode='gone';j.enemy={phase:'running',pace:5.43,x:0,z:3.15,gait:1.3,heading:Math.PI};P.lamp=true;P.pz=0;P.px=0;W.ex=100;
      window.ksStats.skin=0;r.get('ending-landscape').draw('road-loop',P,null,1.5,j);
      if(!window.ksStats.skin)throw Error('missing north rig');
    }
    if(s.name==='retry'){
      E.testStart('crawlers');P.px+=.1;
      for(let i=0;i<125&&E.phase!=='caught';i++)E.update(.05);
      if(E.phase!=='caught')throw Error('no catch');
      for(let i=0;i<65&&W.captureTime>=0;i++)W.stepCapture(.05);
      if(E.phase!=='return-downstairs'||P.px!==23.15)throw Error('no retry');
      P.px=19.05;P.pz=6.67;E.update(.05);document.querySelector('#houseAction').click();
      if(E.floor!==1||E.phase!=='approach-corridor')throw Error('no exit');window.ksStep()
    }
    const c=document.getElementById('c'),g=c.getContext('webgl'),bytes=new Uint8Array(c.width*c.height*4);
    g.readPixels(0,0,c.width,c.height,g.RGBA,g.UNSIGNED_BYTE,bytes);
    const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const ctx=o.getContext('2d'),im=ctx.createImageData(o.width,o.height);
    for(let y=0;y<o.height;y++)im.data.set(bytes.subarray(y*o.width*4,(y+1)*o.width*4),(o.height-y-1)*o.width*4);
    ctx.putImageData(im,0,0);
    let total=0,count=0;for(let y=Math.floor(o.height*.25);y<o.height*.75;y++)for(let x=Math.floor(o.width*.25);x<o.width*.75;x++){let j=(y*o.width+x)*4;total+=.2126*im.data[j]+.7152*im.data[j+1]+.0722*im.data[j+2];count++;}
    return {img:o.toDataURL('image/png'),err:g.getError(),stats:window.ksStats,maps:window.ksMaps,mean:total/count,shedVertices:r.get('shed-geometry').shedCount};
   },scene);
   const key=variant+'-'+quality+'-'+scene.name;
   if(scene.name==='indoor')assert.ok(data.stats.skin>0);
   if(scene.name==='trio')assert.ok(data.stats.vertices>24000);
   fs.writeFileSync(dir+'/'+key+'.png',Buffer.from(data.img.split(',')[1],'base64'));delete data.img;all[key]=data;console.log(key,JSON.stringify(data));
   assert.equal(data.err,0,key+' GL error');if(!scene.shed&&!scene.road&&!scene.house)assert.ok(data.stats.skin>0,key+' actual authored model');
   if(variant==='after'){assert.equal(data.maps.ksShedReady,1,key+' both shed maps loaded');assert.equal(data.maps.ksMudReady,1,key+' mud texture loaded');if(!scene.shed&&!scene.road&&!scene.house){assert.equal(data.maps.ksSkinReady,1,key+' dermal map loaded');assert.equal(data.maps.ksHairReady,1,key+' hair map loaded');}}
  }
  assert.deepEqual(errors,[]);assert.deepEqual(http,[]);await page.close();
 }
 fs.writeFileSync(dir+'/stats.json',JSON.stringify(all,null,2));


 console.log('PASS live rig on north, capture, retry and stairs');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
