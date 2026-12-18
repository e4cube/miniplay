(function (root, doc) {
  'use strict';
  const host = doc.querySelector('#neon-ops');
  const menu = doc.querySelector('#mobile-options');
  const quick = doc.querySelector('#neon-ops-complete');
  const game = doc.querySelector('#game');
  if (!host || !menu || !game || !root.GameVadoXhsOps || !root.neonRain) return;
  const ops = root.GameVadoXhsOps.create({authorName:'综艺大赏', fullscreen:true, rankEnabled:false, rewardEnabled:false});
  let shot = null;
  const districts = ['雨巷夜市','地下暗流','天际防线'];
  function canvas(w,h) {
    const c = doc.createElement('canvas'); c.width=w; c.height=h; return c;
  }
  function capture() {
    const s = root.neonRain.getState();
    if (!s.artReady) throw new Error('街区还在载入，请稍后再试。');
    const frame=canvas(game.width,game.height);
    frame.getContext('2d').drawImage(game,0,0);
    const district=districts[s.level]||districts[0];
    const score=Number.isFinite(s.score)?Math.max(0,Math.floor(s.score)):0;
    return {frame,district,score,outcome:s.state==='complete'?'区域突破':s.state==='dead'?'本次行动结束':'行动快照'};
  }
  function getShot(){if(!shot)shot=capture();return shot;}
  function summary(){
    const s=getShot();
    return {title:'霓雨街区 · '+s.district,content:'《霓雨街区》｜'+s.district+' · '+s.outcome+'｜得分 '+s.score};
  }
  function render(ctx,s,p){
    const w=ctx.canvas.width,h=ctx.canvas.height;
    const grad=ctx.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,'#0d2d39');grad.addColorStop(.55,'#081424');grad.addColorStop(1,'#231728');
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    ctx.textBaseline='top';ctx.fillStyle='#91f2ce';ctx.font='bold '+Math.round(w*.08)+'px sans-serif';ctx.fillText('霓雨街区',w*.08,h*.075);
    ctx.fillStyle='#a1bcc7';ctx.font=Math.round(w*.039)+'px monospace';ctx.fillText('NEON RAIN // FIELD REPORT',w*.08,h*.145);
    const x=w*.075,y=h*.26,bw=w*.85,bh=bw*9/16,z=1+p*.075;
    ctx.save();ctx.beginPath();ctx.rect(x,y,bw,bh);ctx.clip();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(s.frame,x-bw*(z-1)*.60,y-bh*(z-1)*.45,bw*z,bh*z);ctx.restore();
    ctx.strokeStyle='#67c8b8';ctx.lineWidth=Math.max(1,w/380);ctx.strokeRect(x,y,bw,bh);
    ctx.fillStyle='#bde5dd';ctx.font='bold '+Math.round(w*.065)+'px sans-serif';ctx.fillText(s.district,w*.08,h*.59);
    ctx.fillStyle='#92b9c9';ctx.font=Math.round(w*.047)+'px sans-serif';ctx.fillText(s.outcome+' / SCORE',w*.08,h*.698);
    ctx.fillStyle='#fff5d8';ctx.font='bold '+Math.round(w*.10)+'px monospace';ctx.fillText(String(s.score),w*.08,h*.755);
    ctx.fillStyle='#63cbbf';ctx.fillRect(w*.08,h*.904,w*.84*(.25+.75*p),Math.max(1,w*.008));
    ctx.fillStyle='#a4b1c4';ctx.font=Math.round(w*.038)+'px monospace';ctx.fillText('GAMEVADO',w*.08,h*.927);
  }
  function poster(){
    const c=canvas(720,1280);render(c.getContext('2d'),getShot(),0);
    return c.toDataURL('image/png');
  }
  async function video(){
    const s=getShot(), cover=poster();
    const clip=await root.GameVadoStreetVideo.create({drawFrame:(ctx,p)=>render(ctx,s,p)});
    return {video:root.GameVadoStreetVideo.toDataUri(clip.bytes),cover};
  }
  function refreshShot(){shot=null;try{shot=capture();}catch(e){}}
  doc.querySelector('#touch-menu').addEventListener('click',refreshShot);
  quick.addEventListener('click',function(){
    refreshShot();
    if(!menu.open)menu.showModal();
    host.scrollIntoView({block:'nearest'});
  });
  ops.capabilities().then(function(c){
    if(!c.inHost)return;
    return root.GameVadoXhsOps.mount(host,ops,{getSummary:summary,getImage:poster,getVideo:video}).then(function(group){
      if(!group)return;
      host.hidden=false;
      const button=host.querySelector('[data-xhs-action="publish-video"]');
      if(button)button.textContent='发布动态战报';
      function update(){
        const s=root.neonRain.getState();quick.hidden=!s.artReady||(s.state!=='complete'&&s.state!=='dead');
      }
      update();root.setInterval(update,300);
    });
  }).catch(function(){host.hidden=true;quick.hidden=true;});
})(window,document);
