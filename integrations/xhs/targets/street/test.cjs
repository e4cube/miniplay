const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chromium',args:['--no-sandbox']});
 try {
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   window.calls=[];
   window.xhs={launchOptions:{miniToolEnv:{buildVersion:9552001}},miniTool:{
    getStorage:async()=>({errMsg:'getStorage:ok',data:''}),
    setStorage:async()=>({errMsg:'setStorage:ok'}),
    writeTempFile:async({data})=>({errMsg:'writeTempFile:ok',filePath:data.startsWith('data:video/mp4')?'xhs://tmp/video':'xhs://tmp/photo'}),
    share:async p=>{calls.push(p);return {errMsg:'share:ok'};},
    postNote:async p=>{calls.push(p);return {errMsg:'postNote:ok'};},
    interactionOpenApi:async p=>{calls.push(p);return {errMsg:'interactionOpenApi:ok',routed:true};}
   }};
  });
  await p.goto(process.env.STREET_URL||'http://127.0.0.1:8950');
  await p.locator('#shareProgress').tap();
  await p.locator('#poster').waitFor({state:'visible'});
  assert.equal(await p.locator('#poster').evaluate(img=>img.naturalWidth),1440);
  assert.deepEqual(await p.evaluate(()=>calls),[]);
  await p.locator('[data-xhs-action="publish-image"]').tap();
  await p.waitForFunction(()=>calls.some(x=>x.pageType==='photo_publish'));
  await p.locator('[data-xhs-action="share"]').tap();
  await p.waitForFunction(()=>calls.some(x=>x.type==='card'));
  await p.locator('[data-xhs-action="publish-video"]').tap();
  await p.waitForFunction(()=>calls.some(x=>x.pageType==='video_publish'));
  const video=await p.evaluate(()=>calls.find(x=>x.pageType==='video_publish'));
  assert.equal(video.mediaInfo.video_resources.video_url,'xhs://tmp/video');
  assert.deepEqual(errors,[]);
  console.log('PASS street V0.4 poster, note, card, MP4 with shared module');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
