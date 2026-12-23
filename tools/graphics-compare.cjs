// Local-only screenshot and timing harness, used in CI with two checked-out
// game versions; no test hooks are shipped in the deployed game.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const out=process.env.GRAPHICS_OUT||'graphics-results';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const reports=[];
 for(const [name,port,quality] of [['after',8762,'medium'],['before',8761,'medium'],['after-low',8762,'low'],['after-high',8762,'high']].filter(x=>!process.env.CASE||x[0]===process.env.CASE)){
  const context=await browser.newContext({viewport:{width:640,height:480},deviceScaleFactor:1});
  const page=await context.newPage();const errors=[],warnings=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(name+' PAGE ERROR: '+e.message)});
  page.on('response',r=>{if(r.status()>=400)console.log(name+' HTTP '+r.status()+' '+r.url())});
  page.on('console',msg=>{if(msg.type()==='error'||msg.type()==='warning'){warnings.push(msg.text().slice(0,250));console.log(name+' CONSOLE '+msg.text().slice(0,300));}});
  await page.addInitScript(()=>{
    const nativeRAF=window.requestAnimationFrame.bind(window);
    
    let q=[],stamp=0;window.ksFrozen=true;
    window.requestAnimationFrame=function(fn){if(window.ksFrozen){q.push(fn);return q.length;}return nativeRAF(fn);};
    window.ksStep=function(){const a=q;q=[];stamp+=50;for(const f of a)f(stamp);};
    window.ksUnfreeze=function(){window.ksFrozen=false;const a=q;q=[];for(const f of a)nativeRAF(f);};
    const p=WebGLRenderingContext.prototype,b=p.bufferData,d=p.drawArrays,bind=p.bindBuffer,del=p.deleteBuffer;
    let serial=0,active=null;const sizes=new Map(),ids=new WeakMap();window.ksStats={calls:0,vertices:0,bytes:0,peakBytes:0};
    p.bindBuffer=function(target,buf){if(target===this.ARRAY_BUFFER){active=buf;if(buf&&!ids.has(buf))ids.set(buf,++serial);}return bind.call(this,target,buf)};
    p.bufferData=function(target,data,usage){if(target===this.ARRAY_BUFFER&&active){sizes.set(ids.get(active),typeof data==='number'?data:data?.byteLength||0);window.ksStats.bytes=[...sizes.values()].reduce((a,b)=>a+b,0);window.ksStats.peakBytes=Math.max(window.ksStats.peakBytes,window.ksStats.bytes);}return b.call(this,target,data,usage)};
    p.deleteBuffer=function(buf){if(buf)sizes.delete(ids.get(buf));return del.call(this,buf)};
    p.drawArrays=function(mode,start,count){window.ksStats.calls++;window.ksStats.vertices+=count;return d.call(this,mode,start,count)};
  });
  const now=Date.now();
  await page.goto('http://127.0.0.1:'+port+'/?dev=1&quality='+quality,{waitUntil:'domcontentloaded',timeout:120000});
  try{await page.waitForFunction(()=>!!window.__ksRegistry,null,{timeout:90000,polling:250});}catch(e){console.log(name+' boot diagnostics '+JSON.stringify({errors,warnings}));await page.screenshot({path:out+'/'+name+'-boot-failed.png',timeout:15000}).catch(()=>{});reports.push({name,quality,errors:[...errors,e.message],warnings});fs.writeFileSync(out+'/measurements.json',JSON.stringify(reports,null,2));await context.close();if(name==='before')continue;throw e;}
  const startupMs=Date.now()-now;
  await page.waitForTimeout(1200);await page.evaluate(()=>window.ksStep());
  const set=async ({stage=2,z=0,yaw=0,pitch=-.05,enemyZ=4,mode=1,phase=0,lamp=true,heading=null,red=0,shed=false}={})=>{
   await page.evaluate(v=>{
    const r=window.__ksRegistry,P=r.get('player-state'),S=r.get('story'),W=r.get('wanderer'),H=r.get('shed-event');
    Object.assign(P,{px:0,pz:v.z,yaw:v.yaw,pitch:v.pitch,lamp:v.lamp,active:false});
    Object.assign(S,{stage:v.stage,red:v.red});Object.assign(W,{ex:0,ez:v.enemyZ,mode:v.mode,phase:v.phase});H.shedVisible=v.shed;H.inside=false;H.escaped=false;
    window.__ksHeading=v.heading;
    for(const x of ['menu','hud','pause','lamp','run','joy','sub','event','grain','enterShed','hideControls'])document.getElementById(x).style.display='none';
   },{stage,z,yaw,pitch,enemyZ,mode,phase,lamp,heading,red,shed});
   await page.evaluate(()=>{window.ksStep();window.ksStep()});await page.waitForTimeout(120);
  };
  const screenshot=async(label)=>{
   // Same-task readPixels, before WebGL default framebuffer is discarded.
   const data=await page.evaluate(()=>{window.ksStep();const c=document.getElementById('c'),g=c.getContext('webgl'),w=c.width,h=c.height;
    const bytes=new Uint8Array(w*h*4);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,bytes);
    const out=document.createElement('canvas');out.width=w;out.height=h;const x=out.getContext('2d'),im=x.createImageData(w,h);
    for(let y=0;y<h;y++)im.data.set(bytes.subarray(y*w*4,(y+1)*w*4),(h-y-1)*w*4);
    x.putImageData(im,0,0);return out.toDataURL('image/png');});
   fs.writeFileSync(out+'/'+name+'-'+label+'.png',Buffer.from(data.split(',')[1],'base64'));console.log('Captured '+name+' '+label);
  };
  await set({z:0,pitch:-.09});await screenshot('road');
  const measure=await page.evaluate(()=>{
    const stats=window.ksStats,g=document.getElementById('c').getContext('webgl');
    g.finish();const a={calls:stats.calls,vertices:stats.vertices},times=[];
    for(let i=0;i<5;i++){const t=performance.now();window.ksStep();g.finish();times.push(performance.now()-t);}
    const sorted=times.slice().sort((a,b)=>a-b),total=times.reduce((x,y)=>x+y,0);
    return {measurement:'five synchronous software-rendered frames (gl.finish), not device FPS',samples:times.length,fps:times.length*1000/Math.max(1,total),medianMs:sorted[Math.floor(sorted.length/2)],p95Ms:sorted.at(-1),drawCallsPerFrame:(stats.calls-a.calls)/times.length,verticesPerFrame:(stats.vertices-a.vertices)/times.length,bufferBytes:stats.bytes,peakBufferBytes:stats.peakBytes};
  });
  console.log(name+' road measurement '+JSON.stringify(measure));
  if(quality==='medium'){
   await set({stage:3,enemyZ:4,mode:1,pitch:-.1,red:1});await screenshot('enemy-front');
   if(name==='after'){const active=await page.evaluate(()=>{const gl=document.getElementById('c').getContext('webgl'),p=gl.getParameter(gl.CURRENT_PROGRAM);return !!gl.getUniformLocation(p,'heading')});assert.ok(active,'3D actor shader must be active, not atlas fallback');}
   await set({stage:3,enemyZ:4,mode:0,phase:.9,pitch:-.1,red:1,heading:{x:1,z:0}});await screenshot('enemy-side');
   await set({stage:3,enemyZ:4,mode:0,phase:.9,pitch:-.1,red:1,heading:{x:0,z:1}});await screenshot('enemy-rear');
   await set({stage:4,enemyZ:3.5,mode:2,phase:1.6,pitch:-.1,red:1});await screenshot('enemy-run');
   await set({stage:3,enemyZ:2.15,mode:1,pitch:-.16,red:1});await screenshot('enemy-close');
   // Inspect the reaching arms and stance/suspension through one complete run cycle.
   if(name==='after'||name==='before')for(let i=0;i<6;i++){
    const phase=i*2*Math.PI/.86/6;
    await set({stage:4,enemyZ:3.1,mode:2,phase,pitch:-.14,red:1});await screenshot('run-front-'+i);
    await set({stage:4,enemyZ:3.1,mode:2,phase,pitch:-.14,red:1,heading:{x:1,z:0}});await screenshot('run-side-'+i);
   }
   await set({stage:3,enemyZ:14,mode:0,phase:1.1,pitch:0,red:1});await screenshot('enemy-far');
   await set({stage:3,enemyZ:4,mode:1,pitch:-.1,red:1,lamp:false});await screenshot('enemy-dark');
   await set({stage:3,z:-19,yaw:Math.PI*.8,pitch:0,enemyZ:39,shed:true,red:1});await screenshot('shed');
  }
  const info=await page.evaluate(()=>{const r=window.__ksRegistry,g=r.get('renderer').gl,c=r.get('renderer').c;return {terrainVertices:r.get('terrain').count,canvas:[c.width,c.height],glError:g.getError(),renderer:g.getParameter(g.RENDERER),version:g.getParameter(g.VERSION)}});
  reports.push({name,quality,startupMs,...measure,...info,errors,warnings:warnings.slice(0,12)});
  console.log(JSON.stringify(reports.at(-1)));fs.writeFileSync(out+'/measurements.json',JSON.stringify(reports,null,2));
  if(name!=='before'){assert.equal(errors.length,0,name+' JS exceptions: '+errors.join('; '));assert.notEqual(info.glError,1282,name+' GL INVALID_OPERATION');}
  await context.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
