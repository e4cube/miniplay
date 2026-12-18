'use strict';
window.StreetXhs = (() => {
 const x=window.xhs, api=x?.miniTool, key='street-diary-v4';
 let version=0, writable=false, pending=null, queue=Promise.resolve();
 const supports=(name,min=0)=>typeof api?.[name]==='function' && version>=min;
 function call(name,opts){
  return Promise.resolve().then(()=>api[name](opts));
 }
 function bounded(p){
  let timer;
  return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),2500);})]).finally(()=>clearTimeout(timer));
 }
 async function load(E){
  try {
   const build=l=>l?.miniToolEnv?.buildVersion;
   const parse=v=>/^[1-9]\d{6,}$/.test(String(v))&&Number.isSafeInteger(Number(v))?Math.floor(Number(v)/1000):0;
   version=parse(build(x?.launchOptions));
   if(!version&&supports('getLaunchOptions')) version=parse(build(await bounded(call('getLaunchOptions'))));
  } catch {}
  try {
   if(!supports('getStorage',9460)||!supports('setStorage',9460))return {state:E.create(),status:'存档不可用 · 本次仅试玩'};
   const r=await bounded(call('getStorage',{key}));
   if(r?.errMsg!=='getStorage:ok'||!('data' in r)) throw Error('unconfirmed');
   const state=r.data===''||r.data===null?E.create():JSON.parse(r.data);
   if(!E.validSave(state))throw Error('invalid');
   writable=true;
   return {state,status:'小红书本机自动存档'};
  } catch { return {state:E.create(),status:'旧档未能读取 · 本次仅试玩，不覆盖原进度'}; }
 }
 function save(state,notify){
  if(!writable)return;
  pending=JSON.stringify(state);notify('正在保存…');
  queue=queue.then(async()=>{
   if(pending===null)return;
   const data=pending;pending=null;
   try {
    if((await call('setStorage',{key,data}))?.errMsg!=='setStorage:ok')throw Error('unconfirmed');
    if(pending===null)notify('小红书本机自动存档');
   } catch { if(pending===null)notify('存档写入未确认 · 请勿关闭'); }
  });
 }
 function safeArea(){
  if(!supports('getWindowInfo',9490))return;
  call('getWindowInfo').then(info=>{
   const buttons=Object.values(info?.menuButtons||{}).filter(b=>b&&Number.isFinite(b.bottom));
   const top=Math.max(0,...buttons.map(b=>b.bottom));
   if(top>0&&top<180)document.documentElement.style.setProperty('--xhs-top',(top+4)+'px');
  }).catch(()=>{});
 }
 return {load,save,safeArea,flush:()=>bounded(queue).catch(()=>{})};
})();
