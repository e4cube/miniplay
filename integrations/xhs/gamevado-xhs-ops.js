(function(root){
 'use strict';
 const minimum={share:9530,saveImageToPhotosAlbum:9420,postNote:9430,interactionOpenApi:9490,getRankList:9510,getMyRank:9510,submitScore:9510,rewardAuthor:9533};
 const rankMethods=['getRankList','getMyRank','submitScore'];
 function fail(message,code){const error=new Error(message);error.code=code;throw error;}
 function trim(value,max){return Array.from(typeof value==='string'?value.trim():'').slice(0,max).join('');}
 function asVersion(o){
  const v=o&&o.miniToolEnv&&o.miniToolEnv.buildVersion;
  return /^[1-9]\d{6,}$/.test(String(v))&&Number.isSafeInteger(Number(v))?Math.floor(Number(v)/1000):0;
 }
 function media(ref,kind){
  const mime=kind==='video'?'video/mp4':'image/(png|jpeg|webp|gif)';
  if(typeof ref==='string'&&ref.length<=16*1024*1024){
   if(new RegExp('^data:'+mime+';base64,[a-z0-9+/]+={0,2}$','i').test(ref))return {data:ref};
   if(/^(?:(?:xhs|xhsfile|wxfile|ttfile):\/\/)?[\w.-][\w.\/-]*$/i.test(ref)&&!/(^|\/)\.\.(\/|$)/.test(ref))return {path:ref};
  }
  return fail('请选择小工具生成的'+(kind==='video'?'本地 MP4':'本地图像')+'。','MEDIA');
 }
 function timed(p,ms,timeout){
  let id;
  return Promise.race([p,new Promise((_,reject)=>{id=setTimeout(()=>reject(timeout),ms);})])
   .then(v=>{clearTimeout(id);return v;},e=>{clearTimeout(id);throw e;});
 }
 function create(config){
  const options=config||{}, xhs=root.xhs, api=xhs&&xhs.miniTool;
  const board=options.board===undefined?1:options.board;
  if(!Number.isInteger(board)||board<1||board>5)fail('榜单编号须为 1 至 5。','BOARD');
  let version=0,start,busy=false,rankDenied=false,rewardDenied=false,cache={},uploadStateUnknown=false;
  const has=n=>!!api&&typeof api[n]==='function';
  const author=trim(options.authorName,32);
  async function startOnce(){
   if(!start)start=(async()=>{
    version=asVersion(xhs&&xhs.launchOptions);
    if(!version&&has('getLaunchOptions')){
     try{version=asVersion(await timed(Promise.resolve().then(()=>api.getLaunchOptions()),2000));}catch(e){}
    }
   })();
   return start;
  }
  function enabled(name){
   if(!version||version<(minimum[name]||0)||!has(name))return false;
   if(name==='share')return options.fullscreen===true;
   if(rankMethods.indexOf(name)>=0)return options.rankEnabled===true&&!rankDenied;
   if(name==='rewardAuthor')return options.rewardEnabled===true&&!rewardDenied;
   return true;
  }
  async function capabilities(){
   await startOnce();
   return {inHost:!!api,version,comment:enabled('interactionOpenApi'),postImage:enabled('postNote'),
    postVideo:enabled('postNote'),saveImage:enabled('saveImageToPhotosAlbum'),shareCard:enabled('share'),
    rank:enabled('getRankList'),submitScore:enabled('submitScore'),myRank:enabled('getMyRank'),reward:enabled('rewardAuthor')};
  }
  async function invoke(name,args){
   if(!enabled(name))fail('当前版本或发布配置不支持此功能。','UNAVAILABLE');
   let result;
   try{result=await timed(Promise.resolve().then(()=>api[name](args)),name==="postNote"?180000:30000);}
   catch(e){
    const code=Number(e&&e.errCode);
    if(rankMethods.indexOf(name)>=0&&(code===1005||code===10003))rankDenied=true;
    if(name==='rewardAuthor'&&code===10003)rewardDenied=true;
    if(name==='submitScore'&&(code===2004||!code))uploadStateUnknown=true;
    if(code===2002)fail('榜单正在准备，请稍后再试。',code);
    if(code===2004)fail('成绩提交结果待确认，请先查看我的名次。',code);
    if(code===1005||code===10003)fail('当前小工具未获此项权限。',code);
    if(code===15503)fail('今天的分享次数已用完。',code);
    fail('未能确认操作结果。可能已取消、未授权或当前场景不支持。',code||'UNCONFIRMED');
   }
   if(!result||result.errMsg!==name+':ok'){
    if(name==='submitScore')uploadStateUnknown=true;
    fail('小红书未确认操作结果。','UNCONFIRMED');
   }
   return result;
  }
  async function action(fn){
   if(busy)fail('已有操作在进行，请返回后再试。','BUSY');
   busy=true;
   try{await startOnce();return await fn();}
   finally{busy=false;}
  }
  async function localRef(ref,kind,needsPath){
   const parsed=media(ref,kind);
   if(parsed.path)return parsed.path;
   if(needsPath||parsed.data.length>250000){
    if(!enabled('writeTempFile')){
     if(needsPath)fail('客户端不能生成评论用临时图片。','UNAVAILABLE');
     return parsed.data;
    }
    const temp=await invoke('writeTempFile',{data:parsed.data});
    if(!temp.filePath)fail('未生成临时文件。','MEDIA');
    return temp.filePath;
   }
   return parsed.data;
  }
  function check(name){if(!enabled(name)) fail('当前版本或发布配置不支持此功能。','UNAVAILABLE');}
  function comment(o){return action(async()=>{
   check('interactionOpenApi');
   const payload={action:'post_comment'}, content=trim(o.content,300);
   if(content)payload.content=content;
   if(o.image)payload.media_bean=[{media_type:'image',cover_image_url:await localRef(o.image,'image',true)}];
   if(!payload.content&&!payload.media_bean)fail('请填写文字或添加成果图片。','EMPTY');
   const result=await invoke('interactionOpenApi',{payload,saveToAlbum:false});
   if(result.routed!==true)fail('当前入口无法打开评论编辑器。','CONTEXT');
   return {status:'editor_routed',message:'已打开评论编辑器，发送前仍可编辑。'};
  });}
  function post(o,video){return action(async()=>{
   check('postNote');
   const body={title:trim(o.title,20),content:trim(o.content,1000),pageType:video?'video_publish':'photo_publish',mediaInfo:{}};
   if(video){
    const item={video_url:await localRef(o.video,'video',false)};
    if(o.cover)item.cover_url=await localRef(o.cover,'image',false);
    body.mediaInfo.video_resources=item;
   }else body.mediaInfo.image_resources=[{url:await localRef(o.image,'image',false)}];
   await invoke('postNote',body);
   return {status:'host_acknowledged',message:'已交给小红书处理，是否发布及审核结果以 App 为准。'};
  });}
  function periods(o){const p=o&&o.period||'all';if(!/^(all|month|week|day)$/.test(p))fail('无效的榜单周期。','PERIOD');return p;}
  return {
   capabilities,comment,postImage:o=>post(o||{},false),postVideo:o=>post(o||{},true),
   followHelp:()=> '想看更多新玩法？点小工具右上角的菜单，使用小红书自带的「关注作者」入口。'+(author?'若未显示，可在小红书搜索「'+author+'」并进入主页。':''),
   wish:content=>{const value=trim(content,290);return value?comment({content:'新玩法许愿：'+value}):Promise.reject(new Error('请先写下你的玩法愿望。'));},
   shareCard:()=>action(async()=>{await invoke('share',{type:'card'});return {status:'host_acknowledged',message:'已发起分享，是否发送以小红书为准。'};}),
   saveImage:image=>action(async()=>{check('saveImageToPhotosAlbum');await invoke('saveImageToPhotosAlbum',{filePath:await localRef(image,'image',false)});return {status:'saved',message:'已保存到相册。'};}),
   reward:()=>action(async()=>{await invoke('rewardAuthor');return {status:'host_acknowledged',message:'赞赏流程已交给小红书，支付结果以 App 为准。'};}),
   submitScore:score=>action(async()=>{
    if(!Number.isFinite(score)||score< -1000000||score>1000000)fail('成绩超出允许范围。','SCORE');
    if(uploadStateUnknown)fail('上次提交状态待确认，请先查看我的名次。','PENDING');
    const result=await invoke('submitScore',{board,score});
    cache={};return {status:'score_acknowledged',score:result.score,message:'平台已接收成绩。'};
   }),
   rank:o=>action(async()=>{
    check('getRankList');const period=periods(o), memo=cache[period];
    if(memo&&Date.now()-memo.at<45000)return {status:'loaded',data:memo.data.slice()};
    let result;
    for(let i=0;i<3;i+=1){
     try{result=await invoke('getRankList',{board,period});break;}
     catch(e){if(e.code!==2002||i===2)throw e;await new Promise(r=>setTimeout(r,500*(i+1)));}
    }
    if(!Array.isArray(result.data))fail('小红书未返回榜单。','UNCONFIRMED');
    const data=result.data.filter(row=>row&&Number.isInteger(row.rank)&&Number.isFinite(row.score)).map(row=>({rank:row.rank,score:row.score,nickname:trim(row.nickname,40)||'小红书玩家'}));
    cache[period]={at:Date.now(),data};return {status:'loaded',data:data.slice()};
   }),
   myRank:o=>action(async()=>{
    const r=await invoke('getMyRank',{board,period:periods(o)});
    if(!/^(EXACT|OVER_LIMIT|NO_SCORE|NOT_PARTICIPATING)$/.test(r.status))fail('小红书未返回名次。','UNCONFIRMED');
    uploadStateUnknown=false;return {status:r.status,rank:r.rank,score:r.score};
   })
  };
 }
 root.GameVadoXhsOps={create};
})(window);
