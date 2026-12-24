(function(root,doc){
 'use strict';
 const conf=root.GV_XHS_GAME;
 if(!conf||!root.xhs||!root.xhs.miniTool)return;
 const canvas=doc.createElement('canvas');canvas.width=720;canvas.height=1280;
 let data=null, poster='', serial=0;
 const open=doc.createElement('button');open.type='button';open.id='gv-xhs-open';open.textContent='分享成绩';
 const layer=doc.createElement('div');layer.id='gv-xhs-layer';layer.hidden=true;
 const content=doc.createElement('section');content.setAttribute('role','dialog');content.setAttribute('aria-modal','true');content.setAttribute('aria-label','游戏战报');
 const close=doc.createElement('button');close.type='button';close.textContent='返回游戏';
 const image=doc.createElement('img');image.alt='本机游戏成绩卡片';
 const actions=doc.createElement('div');
 content.appendChild(close);content.appendChild(image);content.appendChild(actions);layer.appendChild(content);
 doc.body.appendChild(open);doc.body.appendChild(layer);
 function clean(v,n){return String(v==null?'':v).trim().slice(0,n);}
 function snapshot(){
  const r=typeof root.GV_GAME_RESULT==='function'?root.GV_GAME_RESULT():{};
  const rows=Array.isArray(r.stats)?r.stats:[];
  return {title:conf.title,headline:clean(r.headline,20)||'挑战记录',stats:(rows.length>4?rows.slice(0,3).concat(rows.slice(-1)):rows).map((item)=>({label:clean(item.label,10),value:clean(item.value,18)}))};
 }
 function draw(g,d,t){
  g.setTransform(g.canvas.width/360,0,0,g.canvas.height/640,0,0);
  g.fillStyle=conf.bg;g.fillRect(0,0,360,640);
  g.fillStyle=conf.alt;g.beginPath();g.moveTo(0,384);g.lineTo(360,170);g.lineTo(360,640);g.lineTo(0,640);g.fill();
  g.fillStyle=conf.light;g.globalAlpha=.2;g.beginPath();g.arc(266,226-18*t,65,0,Math.PI*2);g.fill();g.globalAlpha=1;
  for(let i=0;i<8;i++){
   const x=84+i*29,y=340-i*9+(i%3-1)*7;
   g.fillStyle=i%2?conf.accent:conf.light;
   if(conf.mode==='climb'){g.fillRect(x,y+(1-t)*i,22,6);g.fillRect(x+4,y+(1-t)*i+6,16,3);}
   else{g.save();g.translate(x,y-t*i*2);g.rotate(.45);g.fillRect(-8,-8,16,16);g.restore();}
  }
  g.fillStyle=conf.light;g.fillRect(25,40,19,3);g.font='12px sans-serif';g.fillText('GAMEVADO  /  '+conf.mark,52,46);
  g.fillStyle='#fff8ec';g.font='bold 37px sans-serif';g.fillText(d.title,25,105);
  g.fillStyle=conf.light;g.font='bold 20px sans-serif';g.fillText(d.headline,25,409);
  d.stats.forEach((row,i)=>{const x=25+(i%2)*164,y=456+Math.floor(i/2)*66;g.font='13px sans-serif';g.fillStyle='#e5dddb';g.fillText(row.label,x,y);g.font='bold 21px sans-serif';g.fillStyle='#fff8ec';g.fillText(row.value,x,y+27,146);});
  g.fillStyle=conf.light;g.font='12px sans-serif';g.fillText('原创街机 · 本机战报',25,610);
 }
 const api=root.GameVadoXhsOps.create({authorName:'综艺大赏',fullscreen:true,rankEnabled:false,rewardEnabled:false});
 function hide(){serial++; layer.hidden=true;open.focus();}
 open.addEventListener('click',async()=>{
  doc.dispatchEvent(new Event('gv:xhs:opened'));const token=++serial;data=snapshot();while(actions.firstChild)actions.removeChild(actions.firstChild);
  draw(canvas.getContext('2d'),data,0);poster=canvas.toDataURL('image/png');image.src=poster;layer.hidden=false;close.focus();
  const section=doc.createElement('div');actions.appendChild(section);
  const report=data, src=poster;
  try {
   const result=await root.GameVadoXhsOps.mount(section,api,{
    getSummary:()=>({title:report.title+' · '+report.headline,content:report.stats.map(x=>x.label+' '+x.value).join('｜')||report.headline}),
    getImage:()=>src,
    getVideo:async()=>{const v=await root.GameVadoStreetVideo.create({drawFrame:(g,t)=>draw(g,report,t)});return {video:root.GameVadoStreetVideo.toDataUri(v.bytes),cover:src};}
   });
   if(token===serial&&!result)section.textContent='当前客户端暂不支持互动。';
  }catch(e){if(token===serial)section.textContent='当前客户端暂不支持互动。';}
 });
 close.addEventListener('click',hide);
 layer.addEventListener('click',e=>{if(e.target===layer)hide()});
 root.addEventListener('keydown',e=>{if(!layer.hidden&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();hide()}},true);
})(window,document);
