const {chromium}=require('playwright');
const path=require('node:path'),assert=require('node:assert/strict');
const acorn=require('acorn');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chromium',args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errs=[];page.on('pageerror',e=>errs.push(String(e)));
 await page.setContent('<meta name="viewport" content="width=device-width"><main id="mount"></main>');
 for(const f of ['gamevado-xhs-ops.js','gamevado-xhs-panel.js']){
  acorn.parse(fs.readFileSync(path.join(__dirname,f),'utf8'),{ecmaVersion:2017});
  await page.addScriptTag({path:path.join(__dirname,f)});
 }
 assert.equal(await page.evaluate(()=>GameVadoXhsOps.mount(document.querySelector('#mount'),GameVadoXhsOps.create())),null);
 await page.evaluate(()=>{
  window.calls=[];window.rankDeny=false;window.rankSlow=1;window.pendingScore=false;
  const api={};
  for(const func of ['postNote','writeTempFile','interactionOpenApi','share','getRankList','getMyRank','submitScore','rewardAuthor','saveImageToPhotosAlbum']){
   api[func]=async p=>{
    calls.push({func,p});
    const r={errMsg:func+':ok'};
    if(func==='writeTempFile')r.filePath='xhs://tmp/media';
    if(func==='interactionOpenApi')r.routed=true;
    if(func==='getRankList'){
     if(rankDeny)throw {errCode:1005};
     if(rankSlow-- >0)throw {errCode:2002};
     r.data=[{rank:1,score:8,nickname:'<img src=x>'}];
    }
    if(func==='getMyRank')Object.assign(r,{status:'EXACT',score:8,rank:1});
    if(func==='submitScore'){if(pendingScore)throw {errCode:2004};r.score=p.score;}
    return r;
   };
  }
  window.xhs={launchOptions:{miniToolEnv:{buildVersion:9552001}},miniTool:api};
  window.ops=GameVadoXhsOps.create({authorName:'GameVado',fullscreen:true,rankEnabled:true,rewardEnabled:true});
  return GameVadoXhsOps.mount(document.querySelector('#mount'),ops,{
   getSummary:()=>({title:'成果',content:'建了 8 处设施'}),getImage:()=> 'data:image/png;base64,AA==',
   getVideo:()=>({video:'data:video/mp4;base64,AAAA'}),getScore:()=>8
  });
 });
 assert.deepEqual(await page.evaluate(()=>calls),[]);
 async function tap(id){
  await page.locator('[data-xhs-action="'+id+'"]').tap();
  await page.waitForFunction(()=>document.querySelector('[role=status]').textContent!=='处理中…');
 }
 for(const id of ['publish-image','comment','save-image','publish-video','follow','share','rank','my-rank','submit-score','reward'])await tap(id);
 assert.equal(await page.locator('#mount li').innerText(),'1 · <img src=x> · 8');
 await page.locator('textarea').fill('海边码头');await tap('wish');
 const calls=await page.evaluate(()=>window.calls);
 assert.deepEqual(calls.find(x=>x.func==='share').p,{type:'card'});
 const posts=calls.filter(x=>x.func==='postNote');
 assert.equal(posts[0].p.pageType,'photo_publish');assert.equal(posts[1].p.pageType,'video_publish');
 assert.equal(posts[1].p.mediaInfo.video_resources.video_url,'data:video/mp4;base64,AAAA');
 const comments=calls.filter(x=>x.func==='interactionOpenApi');
 assert.deepEqual(comments[0].p,{payload:{action:'post_comment',content:'建了 8 处设施',media_bean:[{media_type:'image',cover_image_url:'xhs://tmp/media'}]},saveToAlbum:false});
 assert.deepEqual(comments[1].p,{payload:{action:'post_comment',content:'新玩法许愿：海边码头'},saveToAlbum:false});
 assert.deepEqual(calls.filter(x=>x.func==='getRankList').map(x=>x.p),[{board:1,period:'all'},{board:1,period:'all'}]);
 assert.equal(await page.evaluate(async()=>{
  try{await ops.postVideo({video:'https://example.com/demo.mp4'});}catch(e){return e.code;}
 }),'MEDIA');
 assert.equal(await page.evaluate(async()=>{
  window.rankDeny=true;
  try{await ops.rank({period:'day'});}catch(e){return e.code;}
 } ),1005);
 assert.equal(await page.evaluate(async()=> (await ops.capabilities()).rank),false);
 assert.deepEqual(await page.evaluate(async()=>{
  window.pendingScore=true;
  const e=GameVadoXhsOps.create({rankEnabled:true});
  const capture=async f=>{try{await f();return null;}catch(x){return x.code;}};
  return [await capture(()=>e.submitScore(8)),await capture(()=>e.submitScore(8))];
 }),[2004,'PENDING']);
 assert.deepEqual(await page.evaluate(async()=>{
  window.xhs.launchOptions.miniToolEnv.buildVersion=9480001;
  const a=await GameVadoXhsOps.create({fullscreen:true,rankEnabled:true,rewardEnabled:true}).capabilities();
  return [a.postVideo,a.comment,a.shareCard,a.rank,a.reward];
 }),[true,false,false,false,false]);
 assert.deepEqual(errs,[]);
 console.log('PASS ES2017 syntax, mobile action UI, no bridge, click-only, mock media+comment+share+rank+reward, limits and denials');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
