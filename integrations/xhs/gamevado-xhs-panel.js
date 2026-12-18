(function(root){
 'use strict';
 // Caller supplies only a public summary, generated media and optional final score.
 async function mount(node,ops,options){
  const cfg=options||{}, doc=node.ownerDocument, c=await ops.capabilities();
  if(!c.inHost)return null;
  const group=doc.createElement('section'), controls=doc.createElement('div'),
   heading=doc.createElement('h2'), status=doc.createElement('p'), results=doc.createElement('ul');
  heading.textContent='分享与互动';
  status.setAttribute('role','status');group.setAttribute('aria-label','小红书分享与互动');
  const buttons=[];
  let pending=false;
  function add(id,label,cap,handler){
   if(cap&&!c[cap])return;
   const b=doc.createElement('button');b.type='button';b.textContent=label;b.dataset.xhsAction=id;
   b.addEventListener('click',async()=>{
    if(pending)return;pending=true;status.textContent='处理中…';buttons.forEach(item=>item.el.disabled=true);
    try{status.textContent=(await handler()).message||'';}
    catch(e){status.textContent=e&&e.message||'未能完成。';}
    finally{
     pending=false;
     const supported=await ops.capabilities();
     buttons.forEach(item=>{item.el.disabled=false;if(item.cap&&!supported[item.cap])item.el.hidden=true;});
    }
   });
   buttons.push({el:b,cap});controls.appendChild(b);
  }
  const summary=()=>typeof cfg.getSummary==='function'?cfg.getSummary():{};
  const poster=()=>cfg.getImage();
  if(typeof cfg.getImage==='function'){
   add('publish-image','制作图文笔记','postImage',async()=>ops.postImage(Object.assign({},summary(),{image:await poster()})));
   add('comment','评论区晒成果','comment',async()=>ops.comment({content:summary().content,image:await poster()}));
   add('save-image','保存成果图片','saveImage',async()=>ops.saveImage(await poster()));
  }
  if(typeof cfg.getVideo==='function')add('publish-video','发布游戏视频','postVideo',async()=>{
   const clip=await cfg.getVideo();return ops.postVideo(Object.assign({},summary(),clip));
  });
  const wish=doc.createElement('textarea');
  if(c.comment){
   const label=doc.createElement('label');label.textContent='想在游戏里加什么玩法？';
   label.appendChild(wish);wish.maxLength=290;wish.rows=2;controls.appendChild(label);
   add('wish','去评论区许愿','comment',()=>ops.wish(wish.value));
  }
  add('follow','怎样关注作者？',null,()=>({message:ops.followHelp()}));
  add('share','分享小工具卡片','shareCard',()=>ops.shareCard());
  add('rank','查看公开排行榜','rank',async()=>{
   while(results.firstChild)results.removeChild(results.firstChild);
   const r=await ops.rank();
   for(const row of r.data.slice(0,20)){
    const li=doc.createElement('li');li.textContent=row.rank+' · '+row.nickname+' · '+row.score;results.appendChild(li);
   }
   return {message:r.data.length?'排行榜前 '+Math.min(20,r.data.length)+' 名':'当前没有上榜成绩。'};
  });
  add('my-rank','查看我的名次','myRank',async()=>{
   const r=await ops.myRank();return {message:r.status==='EXACT'?'第 '+r.rank+' 名，成绩 '+r.score:r.status==='OVER_LIMIT'?'排名 500 名以外。':'暂无本期公开成绩。'};
  });
  if(typeof cfg.getScore==='function')add('submit-score','公开提交本局成绩','submitScore',()=>ops.submitScore(cfg.getScore()));
  add('reward','打开赞赏面板','reward',()=>ops.reward());
  group.appendChild(heading);group.appendChild(controls);group.appendChild(status);group.appendChild(results);node.appendChild(group);
  return group;
 }
 root.GameVadoXhsOps.mount=mount;
})(window);
