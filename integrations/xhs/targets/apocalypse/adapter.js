(function(root,doc){
 'use strict';
 const x=root.xhs, api=x&&x.miniTool, key='d30_proto_v1';
 let writable=false, tail=Promise.resolve(), ops=null;
 function parse(raw){
  const o=JSON.parse(raw);
  return o&&o.inv&&typeof o.inv==='object'&&Number.isInteger(o.day)&&o.day>=1&&o.day<=61&&Array.isArray(o.logs)?o:null;
 }
 function timeout(p){let timer;return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('存档未确认')),2500);})])
 .then(v=>{clearTimeout(timer);return v;},e=>{clearTimeout(timer);throw e;});}
 async function load(fallback){
  if(!api)return fallback();
  if(typeof api.getStorage!=='function'||typeof api.setStorage!=='function')return fallback();
  try{
   const r=await timeout(Promise.resolve().then(()=>api.getStorage({key})));
   if(!r||r.errMsg!=='getStorage:ok'||!('data' in r))throw new Error('存档未确认');
   if(r.data!==''&&r.data!==null){const old=parse(r.data);if(!old)throw new Error('存档版本不兼容');writable=true;return old;}
   writable=true;return fallback();
  }catch(e){return fallback();}
 }
 function storageStatus(text){
  const el=doc.querySelector('#apoc-xhs-storage');
  if(el)el.textContent=text;storageStatus.last=text;
 }
 function write(value){
  if(!api)return;
  if(!writable){storageStatus('云端入口内的本机存档未确认；不会覆盖原小工具进度。');return;}
  tail=tail.then(async()=>{
   try{const r=await timeout(Promise.resolve().then(()=>api.setStorage({key,data:value})));
    if(!r||r.errMsg!=='setStorage:ok')throw new Error('写入未确认');
    storageStatus('小红书本机进度已保存');
   }catch(e){storageStatus('小红书存档未确认，建议暂不退出。');}
  });
 }
 function canvas(w,h){const c=doc.createElement('canvas');c.width=w;c.height=h;return c;}
 function report(s){
  const post=s.phase5==='survival', completed=s.ended&&s.result5;
  return {stage:completed?(s.result5.won?'完成求生':'本轮结束'):(post?'灾后求生':'灾前准备'),
   day:post?Math.min(30,Math.max(1,s.survived5+(completed?0:1))):Math.min(30,s.day),
   health:Math.max(0,Math.min(100,Math.round(s.health)||0)),
   safe:Math.max(0,Math.min(100,Math.round(s.def)||0))};
 }
 function draw(ctx,r,p){
  const w=ctx.canvas.width,h=ctx.canvas.height;
  ctx.setTransform(w/360,0,0,h/640,0,0);
  const grad=ctx.createLinearGradient(0,0,0,640);grad.addColorStop(0,'#6e8775');grad.addColorStop(.65,'#243c33');grad.addColorStop(1,'#121e1c');
  ctx.fillStyle=grad;ctx.fillRect(0,0,360,640);
  ctx.fillStyle='#d7b87c';ctx.beginPath();ctx.arc(269,216-13*p,42,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#31493e';
  [44,78,55,104,62,90,48,82,57,65,88,61].forEach((n,i)=>ctx.fillRect(i*31-7,310-n,29,n));
  ctx.fillStyle='#21382d';ctx.fillRect(0,307,360,333);
  ctx.fillStyle='#ad8a5c';ctx.beginPath();ctx.moveTo(205,300);ctx.lineTo(260,249);ctx.lineTo(316,300);ctx.lineTo(316,346);ctx.lineTo(205,346);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#593f2d';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(198,304);ctx.lineTo(260,246);ctx.lineTo(323,304);ctx.stroke();
  ctx.fillStyle='#ffe2a0';ctx.fillRect(221,304,22,20);ctx.fillStyle='#594336';ctx.fillRect(267,304,22,42);
  ctx.fillStyle='#ffdfab';ctx.font='13px sans-serif';ctx.fillText('GAMEVADO / SURVIVAL REPORT',24,44);
  ctx.fillStyle='#fff3dc';ctx.font='bold 35px sans-serif';ctx.fillText('末日前30天',24,94);
  ctx.fillStyle='#f4c985';ctx.font='bold 25px sans-serif';ctx.fillText(r.stage+' · 第 '+r.day+' / 30 天',24,398);
  ctx.fillStyle='#e1ead7';ctx.font='17px sans-serif';ctx.fillText('健康 '+r.health+' / 100',24,458);ctx.fillText('住所安全 '+r.safe+' / 100',24,535);
  ctx.fillStyle='#101e19';ctx.fillRect(24,472,306,9);ctx.fillRect(24,550,306,9);
  ctx.fillStyle='#b7ca9e';ctx.fillRect(24,472,306*r.health/100,9);ctx.fillRect(24,550,306*r.safe/100,9);
  ctx.fillStyle='#bdc6a9';ctx.font='13px sans-serif';ctx.fillText('虚构游戏战报 · 非现实求生建议',24,609);
 }
 function add(rootNode,s,getDialog){
  if(!api||!rootNode||!s||rootNode.querySelector('#apoc-xhs-trigger'))return;
  const row=doc.createElement('div');row.className='apoc-xhs-row';
  const button=doc.createElement('button');button.id='apoc-xhs-trigger';button.type='button';button.className='secondary';button.textContent=s.ended?'分享本轮生存报告':'生存战报与互动';
  const status=doc.createElement('small');status.id='apoc-xhs-storage';status.textContent=storageStatus.last||(!writable?'':'小红书本机存档');
  row.appendChild(button);row.appendChild(status);
  const wrap=rootNode.querySelector('.wrap');if(!wrap)return;wrap.appendChild(row);
  button.addEventListener('click',async()=>{
   const r=report(s), session=getDialog(), panel=session.querySelector('#apoc-xhs-panel');
   const poster=canvas(720,1280);draw(poster.getContext('2d'),r,0);
   const img=session.querySelector('#apoc-xhs-poster');img.src=poster.toDataURL('image/png');
   try{
    if(!ops)ops=root.GameVadoXhsOps.create({authorName:'综艺大赏',fullscreen:true,rankEnabled:false,rewardEnabled:false});
    await root.GameVadoXhsOps.mount(panel,ops,{
     getSummary:()=>({title:'末日前30天 · 生存报告',content:r.stage+'｜第 '+r.day+'/30 天｜健康 '+r.health+'｜住所安全 '+r.safe}),
     getImage:async()=>{await tail;return img.src;},
     getVideo:async()=>{await tail;const v=await root.GameVadoStreetVideo.create({drawFrame:(ctx,p)=>draw(ctx,r,p)});return {video:root.GameVadoStreetVideo.toDataUri(v.bytes),cover:img.src};}
    });
   }catch(e){panel.textContent='当前客户端互动暂不可用。';}
  });
 }
 root.ApocXhs={load,write,add};
})(window,document);
