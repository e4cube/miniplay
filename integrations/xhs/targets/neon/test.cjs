const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const {chromium}=require('playwright');
const base=process.env.NEON_URL||'http://127.0.0.1:8949';
const proof=process.env.NEON_PROOF||'neon-ops-dist/proof';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    window.calls=[];window.files={};window.writes=[];
    const old=JSON.stringify({version:1,level:1,unlocked:2,score:1777});
    localStorage.setItem('neon-rain-v1',old);
    const methods={getStorage:({key})=>key==='neon-rain-v1'?old:null,setStorage:(p)=>{writes.push(p);},
     postNote:(p)=>({errMsg:'postNote:ok'}),interactionOpenApi:()=>({errMsg:'interactionOpenApi:ok',routed:true}),share:()=>({errMsg:'share:ok'}),
     saveImageToPhotosAlbum:()=>({errMsg:'saveImageToPhotosAlbum:ok'}),
     writeTempFile:(p)=>{const filePath='xhs://tmp/file'+Object.keys(files).length;files[filePath]=p.data;return {errMsg:'writeTempFile:ok',filePath};},
     getRankList:()=>{throw Error('榜单应禁用')},rewardAuthor:()=>{throw Error('赞赏应禁用')}};
    window.xhs={launchOptions:{miniToolEnv:{buildVersion:9552001}},miniTool:{}};
    Object.keys(methods).forEach(name=>{xhs.miniTool[name]=async p=>{calls.push({name,p:name==='writeTempFile'?null:p});return methods[name](p);};});
  });
  await page.goto(base,{waitUntil:'networkidle'});
  await page.waitForFunction(()=>window.neonRain?.getState().artReady);
  assert.equal(await page.evaluate(()=>neonRain.getState().score),1777);
  assert.equal(await page.evaluate(()=>neonRain.getState().unlocked),2);
  assert.deepEqual(await page.evaluate(()=>writes),[]);
  await page.locator('#continue').tap();
  assert.equal(await page.evaluate(()=>neonRain.getState().level),1);
  if(await page.locator('#start').isVisible())await page.locator('#start').tap();
  await page.locator('#touch-menu').tap();
  await page.locator('#neon-ops').waitFor({state:'visible'});
  assert.equal(await page.locator('[data-xhs-action="rank"],[data-xhs-action="reward"]').count(),0);
  assert.deepEqual(await page.evaluate(()=>calls.filter(x=>['postNote','share','interactionOpenApi'].includes(x.name))),[]);
  const status=page.locator('#neon-ops [role=status]');
  async function tap(id,expected){
    await page.locator('[data-xhs-action="'+id+'"]').tap();
    await page.waitForFunction(expect=>document.querySelector('#neon-ops [role=status]').textContent.includes(expect),expected,{timeout:25000});
  }
  await tap('publish-image','已交给小红书处理');
  await tap('comment','评论编辑器');
  await page.locator('#neon-ops textarea').fill('雨中追车玩法');
  await tap('wish','评论编辑器');
  await tap('follow','关注');
  await tap('share','分享');
  await tap('save-image','相册');
  await tap('publish-video','已交给小红书处理');
  const clips=await page.evaluate(()=>Object.values(files));
  const mp4=clips.find(s=>s.startsWith('data:video/mp4'));
  const poster=clips.find(s=>s.startsWith('data:image/png'));
  assert.ok(mp4&&poster);
  fs.writeFileSync(proof+'/neon-live-preview.mp4',Buffer.from(mp4.split(',')[1],'base64'));
  fs.writeFileSync(proof+'/neon-poster.png',Buffer.from(poster.split(',')[1],'base64'));
  const check=JSON.parse(cp.execFileSync('ffprobe',['-v','error','-show_streams','-of','json',proof+'/neon-live-preview.mp4']));
  assert.equal(check.streams[0].codec_name,'h264');assert.equal(+check.streams[0].duration,3.75);
  cp.execFileSync('ffmpeg',['-v','error','-xerror','-i',proof+'/neon-live-preview.mp4','-f','null','-']);
  assert.equal(await page.evaluate(()=>neonRain.getState().score),1777);
  await page.locator('#close-mobile-options').tap();
  assert.equal(await page.locator('#mobile-options').evaluate(d=>d.open),false);
  assert.deepEqual(errors,[]);
  const bare=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await bare.goto(base);await bare.waitForFunction(()=>neonRain.getState().artReady);
  assert.equal(await bare.locator('#neon-ops').isVisible(),false);
  console.log('PASS voice-free original game, old SDK save, no startup publishing, image/post/comment/wish/follow/card/save/video, gated features, no-bridge fallback, H.264');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
