const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const dir='v8-crawler-results';fs.mkdirSync(dir,{recursive:true});const all={};
 try{
 for(const variant of ['before','after'])for(const quality of variant==='before'?['medium']:['low','medium','high']){
  const page=await browser.newPage({viewport:{width:640,height:480},deviceScaleFactor:1});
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
  if(variant==='after')scenes.push({name:'trio',house:true,floor:2,x:22.9,z:4.25,yaw:.12,pitch:-.16},{name:'indoor',house:true,floor:1,z:3.3,yaw:Math.PI,pitch:-.09});
  for(const scene of scenes.filter(s=>quality==='medium'||['road','road-dark','hall','run','trio','indoor'].includes(s.name))){
   const data=await page.evaluate(s=>{
    const r=window.__ksRegistry,P=r.get('player-state'),S=r.get('story'),W=r.get('wanderer'),H=r.get('shed-event');
    if(s.floor)r.get("interior-event").testStart(s.floor===2?"archive":"explore");
    Object.assign(P,{px:s.x??0,pz:s.z??0,yaw:s.yaw??0,pitch:s.pitch??0,lamp:s.lamp!==false,active:false});
    Object.assign(S,{stage:s.floor?6:s.house?5:s.road?2:s.shed||s.mode===2?4:3,red:1});
    Object.assign(W,{ex:s.shed||s.road||s.house?100:0,ez:s.shed||s.road||s.house?100:s.distance,mode:s.mode??1,phase:s.phase??0});
    H.shedVisible=!!s.shed;H.inside=!!s.inside;H.hidePhase=3;H.escaped=false;window.__ksHeading=s.heading??null;
    for(const id of ['menu','hud','pause','lamp','run','joy','sub','event','grain','enterShed','hideControls']){const e=document.getElementById(id);if(e)e.style.display='none';}
    const E=r.get('interior-event');
    if(s.name==='trio'){E.testStart('crawlers');for(let i=0;i<39;i++)E.update(.05);if(E.phase!=='return-downstairs')throw Error(E.phase)}
    if(s.name==='indoor'){E.testStart('chase');Object.assign(P,{px:0,pz:3.3,yaw:Math.PI,pitch:-.09,lamp:true,active:false})}
    window.ksStep();window.ksStats={skin:0,drawCalls:0,vertices:0,indices:0};window.ksStep();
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
   if(scene.name==='trio')assert.ok(data.stats.vertices>all['after-'+quality+'-hall'].stats.vertices);
   fs.writeFileSync(dir+'/'+key+'.png',Buffer.from(data.img.split(',')[1],'base64'));delete data.img;all[key]=data;console.log(key,JSON.stringify(data));
   assert.equal(data.err,0,key+' GL error');if(!scene.shed&&!scene.road&&!scene.house)assert.ok(data.stats.skin>0,key+' actual authored model');
   if(variant==='after'){assert.equal(data.maps.ksShedReady,1,key+' both shed maps loaded');assert.equal(data.maps.ksMudReady,1,key+' mud texture loaded');if(!scene.shed&&!scene.road&&!scene.house){assert.equal(data.maps.ksSkinReady,1,key+' dermal map loaded');assert.equal(data.maps.ksHairReady,1,key+' hair map loaded');}}
  }
  if(variant==='after'&&quality==='medium'){
   const result=await page.evaluate(()=>{
    const r=window.__ksRegistry,S=r.get('story'),H=r.get('shed-event'),P=r.get('player-state');
    H.shedVisible=false;H.inside=false;S.stage=2;Object.assign(P,{px:0,pz:0,yaw:0,pitch:-.3,lamp:true,active:false});window.ksStep();
    document.getElementById('devTuningToggle').click();
    const adjust=(k,v)=>{const e=document.getElementById('devTune-'+k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));};
    const values={brightness:1.8,reach:1.6,relief:2,reflection:2.4,color:-.5,sway:.35};
    for(const [k,v] of Object.entries(values))adjust(k,v);
    window.ksStep();const applied={...window.ksMaps};
    S.stage=3;window.ksStep();const shared={...window.ksMaps};S.stage=5;window.ksStep();const separate={...window.ksMaps};
    S.stage=2;window.ksStep();const restored={...window.ksMaps},stored=JSON.parse(localStorage.getItem('ks-developer-stage-tuning-v2'));
    document.getElementById('devTuneReset').click();window.ksStep();
    return {applied,shared,separate,restored,stored,reset:{...window.ksMaps},panel:!document.getElementById('devTuningPanel').hidden};
   });
   for(const [key,v] of Object.entries({ksBrightness:1.8,ksReach:1.6,ksRelief:2,ksReflection:2.4,ksGroundColor:-.5})){
    assert.ok(Math.abs(result.applied[key]-v)<.001,key);assert.ok(Math.abs(result.restored[key]-v)<.001);
    assert.equal(result.shared[key],result.applied[key]);assert.equal(result.separate[key],key==='ksGroundColor'?0:1);assert.equal(result.reset[key],key==='ksGroundColor'?0:1);
   }
   assert.equal(result.stored.road.sway,.35);assert.equal(result.panel,true);console.log('PASS stage tuning',result);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(http,[]);await page.close();
 }
 fs.writeFileSync(dir+'/stats.json',JSON.stringify(all,null,2));
 assert.equal(all['after-medium-hall'].shedVertices,all['before-medium-hall'].shedVertices);
 for(const q of ['low','medium','high'])assert.ok(all['after-'+q+'-road'].mean>all['after-'+q+'-road-dark'].mean*1.3);
 console.log('PASS V8 material atlas, road beam, grouped tuning, farmhouse, all presets');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
