const {chromium}=require('playwright');
const assert=require('assert/strict'), fs=require('fs'), cp=require('child_process');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chromium',args:['--no-sandbox']});
 try{
  const page=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   window.calls=[]; window.saved='';
   const record=(method,body,extra)=>{calls.push({method,body});return Object.assign({errMsg:method+':ok'},extra||{});};
   window.xhs={launchOptions:{miniToolEnv:{buildVersion:9552001}},miniTool:{
    getStorage:async()=>({errMsg:'getStorage:ok',data:sessionStorage.getItem('mockSave')||''}),
    setStorage:async({key,data})=>{if(key!=='d30_proto_v1')throw Error('wrong key');window.saved=data;sessionStorage.setItem('mockSave',data);return {errMsg:'setStorage:ok'};},
    share:async p=>record('share',p), postNote:async p=>record('postNote',p),
    writeTempFile:async p=>record('writeTempFile',p,{filePath:p.data.startsWith('data:video/mp4')?'xhs://tmp/video':'xhs://tmp/photo'}),
    interactionOpenApi:async p=>record('interactionOpenApi',p,{routed:true}),
    saveImageToPhotosAlbum:async p=>record('saveImageToPhotosAlbum',p)
   }};
  });
  const url=process.env.APOC_URL||'http://127.0.0.1:8951';
  await page.goto(url);
  await page.evaluate(()=>start());
  await page.locator('#apoc-xhs-trigger').waitFor();
  assert.equal(await page.evaluate(()=>S.day),1);
  await page.waitForFunction(()=>!!window.saved);
  await page.reload();
  await page.locator('#apoc-xhs-trigger').waitFor();
  assert.equal(await page.evaluate(()=>S.day),1);
  await page.screenshot({path:'apocalypse-xhs-dist/phone-game.png'});
  await page.locator('#apoc-xhs-trigger').tap();
  const status=page.locator('#apoc-xhs-panel [role=status]');
  async function tap(id,expect){
   await page.locator('[data-xhs-action="'+id+'"]').tap();
   await page.waitForFunction((e)=>document.querySelector('#apoc-xhs-panel [role=status]').textContent.includes(e),expect);
  }
  assert.deepEqual(await page.evaluate(()=>calls),[]);
  await tap('publish-image','已交给小红书处理');
  await tap('comment','评论编辑器');
  await page.locator('#apoc-xhs-panel textarea').fill('想探索地下避难所。');
  await tap('wish','评论编辑器'); await tap('follow','关注');
  await tap('share','分享'); await tap('save-image','相册');
  await tap('publish-video','已交给小红书处理');
  const video=await page.evaluate(()=>calls.find(x=>x.method==='writeTempFile'&&x.body.data.startsWith('data:video/mp4')).body.data);
  fs.writeFileSync('apocalypse-xhs-dist/proof.mp4',Buffer.from(video.split(',')[1],'base64'));
  cp.execFileSync('ffmpeg',['-v','error','-xerror','-i','apocalypse-xhs-dist/proof.mp4','-f','null','-']);
  assert.equal(await page.locator('[data-xhs-action="rank"],[data-xhs-action="reward"]').count(),0);
  await page.evaluate(()=>{closeSheet();S.day=30;S.ap=3;S.health=100;S.inv.food=200;S.inv.water=200;S.inv.power=200;S.inv.med=100;S.def=100;beginSurvival5();render();});
  assert.deepEqual(await page.evaluate(()=>[S.phase5,S.day]),['survival',31]);
  await page.evaluate(()=>{S.survived5=29;S.day=60;advanceSurvival5(()=>.95);render();});
  assert.deepEqual(await page.evaluate(()=>[S.ended,S.result5.days,S.result5.won]),[true,30,true]);
  await page.locator('#apoc-xhs-trigger').tap();
  await tap('publish-image','已交给小红书处理');
  assert.ok(await page.evaluate(()=>calls.filter(x=>x.method==='postNote').at(-1).body.content.includes('完成求生')));
  assert.deepEqual(errors,[]);
  const web=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await web.goto(url);await web.evaluate(()=>start());assert.equal(await web.locator('#apoc-xhs-trigger').count(),0);
  console.log('PASS offline V0.5 start, save/reload, both chapters, day 60 win, images, comments, wish, tip/rank gates, MP4, no-host fallback.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
