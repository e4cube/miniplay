'use strict';
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const path=require('path');const fs=require('fs');const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'/tmp/chromium',args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 try {
  await p.setContent('<button id="create">Generate</button><p id="result"></p>');
  for(const script of ['../../miniplay-pr18/public/play/street-downstairs/engine.js','../../miniplay-pr18/public/play/street-downstairs/map.js','video.js'])await p.addScriptTag({path:path.resolve(__dirname,script)});
  await p.evaluate(()=>{
   const s=window.Street.create();
   window.Street.build(s,'home',8,11);window.Street.unlock(s,3);window.Street.build(s,'road',7,12);
   window.Street.build(s,'shop',7,11);window.Street.next(s);
   const source=document.createElement('canvas');const map=window.StreetMap(source,window.Street);
   source.width=448;source.height=294;map.overview(s,0,false);
   document.getElementById('create').addEventListener('click',async()=>{
     try{
      const start=performance.now(); let count=0;
      const video=await window.GameVadoStreetVideo.create({
       drawFrame(ctx,t){
        ctx.fillStyle='#fff7e5';ctx.fillRect(0,0,224,400);
        ctx.fillStyle='#224c3a';ctx.font='bold 27px sans-serif';ctx.textAlign='center';ctx.fillText('楼下那条街',112,65);
        ctx.fillStyle='#b1c19c';ctx.fillRect(0,100,224,205);
        ctx.save();ctx.beginPath();ctx.rect(0,100,224,205);ctx.clip();
        const scale=.5+.20*t;ctx.drawImage(source,112-448*scale/2,200-294*scale/2,448*scale,294*scale);ctx.restore();
        ctx.fillStyle='#224c3a';ctx.font='bold 13px sans-serif';ctx.fillText('第 2 天 · 2 片区 · 我的街区',112,346);
        ctx.fillStyle='#e1b775';ctx.fillRect(22,369,180*t,4);
       },onProgress:()=>{count++;}
      });
      window.output=window.GameVadoStreetVideo.toDataUri(video.bytes);
      window.stats={elapsed:Math.round(performance.now()-start),count,bytes:video.bytes.length,width:video.width,height:video.height,duration:video.duration};
      document.getElementById('result').textContent='ok';
     }catch(e){document.getElementById('result').textContent=e.stack;}
   });
  });
  await p.locator('#create').tap(); await p.waitForFunction(()=>document.querySelector('#result').textContent!=='');
  assert.equal(await p.locator('#result').innerText(),'ok');
  const {data,stats}=await p.evaluate(()=>({data:window.output,stats:window.stats}));
  assert.match(data,/^data:video\/mp4;base64,/);
  assert.equal(stats.count,30);assert.ok(stats.bytes<4*1024*1024);
  fs.writeFileSync(path.join(__dirname,'street-mobile-proof.mp4'),Buffer.from(data.split(',')[1],'base64'));
  const abort=await p.evaluate(async()=>{let stopped=false;
    try{await window.GameVadoStreetVideo.create({drawFrame(){},signal:{get aborted(){return stopped;}},onProgress(){stopped=true;}});return false;}
    catch(e){return e.name==='AbortError';}
  });assert.equal(abort,true); console.log(JSON.stringify(stats));
 } finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
