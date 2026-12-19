'use strict';
(()=>{
const E=window.Street,$=x=>document.getElementById(x),canvas=$('map'),M=window.StreetMap(canvas,E);
const KEY='street-downstairs-save-v2', OLD='street-downstairs-save-v1', fmt=x=>'¥'+x.toLocaleString('zh-CN'),D=$('dialog'), B=E.B;
let s=E.create(),saveBlocked=false,stored=true;
try{
 const raw=localStorage.getItem(KEY);
 if(raw!==null){
  const data=JSON.parse(raw);
  if(E.validSave(data))s=data;else saveBlocked=true;
 }else{
  const legacy=localStorage.getItem(OLD);
  if(legacy!==null)s=E.migrate(JSON.parse(legacy));
 }
}catch{saveBlocked=true;}
let overviewHit=null,posterUrl=null;
const cam={zoom:1,px:0,py:0};let dpr=1;
let mode='shop',cat='商业',area=s.owned.includes(s.view)?s.view:4,sel=null,kb=null,plan=null,notice='';
function save(){if(saveBlocked)return;try{s.view=area;localStorage.setItem(KEY,JSON.stringify(s));stored=true;}catch{stored=false;}}
const btn=(id,label,cls='btn')=>'<button class="'+cls+'" type="button" id="'+id+'">'+label+'</button>';
const closeBtn='<button data-close class="btn ghost" type="button">关闭</button>';
function info(){
 const q=$('info');q.className='info';plan=null;
 if(!sel){q.innerHTML='<span>'+(notice||'先选建筑，再点<strong>紧邻道路的空地</strong>。确认前不会扣钱。')+'</span>';return;}
 const a=E.at(s,sel.x,sel.y);
 if(a){const tenant=s.tiles.find(j=>j.resident&&j.x===a.x&&j.y===a.y);q.innerHTML='<span><strong>'+B[a.t][1]+'</strong>'+(B[a.t][8]?' · '+a.n+' / '+B[a.t][8]+' 户入住':'')+(tenant?' · 一楼为居民自建'+B[tenant.t][1]:'')+'<br>'+B[a.t][3]+'</span>'+btn('back','返回','btn ghost');$('back').onclick=clear;return;}
 if(!mode){q.innerHTML='<span>空地 · 选择一种设施开始放置。</span>';return;}
 const p=plan=E.preview(s,mode,sel.x,sel.y),b=B[mode];
 const metrics=E.R[mode]?'可达 '+p.served+' 户 · 新覆盖 '+p.extra+' 户':b[8]?'附近 '+p.amenities+' 类配套':b[3];
 q.classList.add(p.ok?'good':'bad');
 q.innerHTML='<span><strong>'+b[1]+' · '+fmt(p.cost)+'</strong><br>'+(p.ok?metrics:p.error)+'</span><div class="actions">'+btn('back','取消','btn ghost')+'<button class="btn" type="button" id="buy"'+(p.ok?'':' disabled')+'>确认建造</button></div>';
 $('back').onclick=clear;
 $('buy').onclick=()=>{const ans=E.build(s,mode,sel.x,sel.y);if(ans.ok){notice=b[1]+'建好了。';sel=null;save();render();}};
}
function clear(){sel=null;notice='';render();}
function tools(){
 for(const a of $('cats').children)a.setAttribute('aria-pressed',a.dataset.cat===cat?'true':'false');
 const o=$('tools'), shown=Object.entries(B).filter(([,b])=>b[2]===cat), change=o.dataset.cat!==cat;
 if(change){o.dataset.cat=cat;o.innerHTML=shown.map(([t,b])=>'<button class="build" type="button" title="'+b[3]+'" data-build="'+t+'"><span aria-hidden="true">'+b[0]+'</span><b>'+b[1]+'</b><em></em></button>').join('');}
 for(const a of o.children){
  const t=a.dataset.build,b=B[t],locked=!E.canBuildType(s,t);
  a.setAttribute('aria-pressed',t===mode?'true':'false');a.classList.toggle('locked',locked);
  a.lastElementChild.textContent=locked?b[9]+' 户解锁':fmt(b[4]);
 }
}
function render(){
 const st=E.stat(s), d=E.districts[area], built=s.tiles.filter(t=>!t.resident&&E.district(t.x,t.y)===area).length;
 $('stats').innerHTML=[['日','日期','第 '+s.day+' 天'],['¥','街区资金',fmt(s.cash)],['户','入住',st.people+' 户'],['心','满意度',s.mood+' / 100']].map(([mark,n,v])=>'<div><i aria-hidden="true">'+mark+'</i><span>'+n+'</span><strong>'+v+'</strong></div>').join('');
 $('areaName').textContent=d.name+' · '+s.owned.length+'/9 片区';$('areaTag').textContent=d.name;
 $('sceneKey').textContent='拖动地图 · 点击选地';
 canvas.setAttribute('aria-label','连续街区地图。方向键选地块，回车确认，按加减键缩放。');
 $('areaHint').textContent=built?('本片区 '+built+' 处设施 · '+s.owned.length+'/9 已解锁'):'道路可直接铺到相邻已解锁街区';
 $('proposal').textContent='居民来信'+(s.events.length?' '+s.events.length:'');
 $('news').textContent=s.logs[0]?.txt||'今天一切顺利。';
 $('save').textContent=saveBlocked?'暂无法读取存档 · 原记录未覆盖':stored?'本机自动存档 · 无真实广告':'存档写入失败 · 请勿刷新';tools();info();seasonBar(st);bonusBar();drawMap(performance.now());
}
const categories=[...new Set(Object.values(B).map(b=>b[2]))], common=['基础','商业','住宅'];
$('cats').innerHTML=common.map(c=>'<button type="button" data-cat="'+c+'">'+c+'</button>').join('');
$('categoryMenu').insertAdjacentHTML('beforeend',categories.filter(c=>!common.includes(c)).map(c=>'<option>'+c+'</option>').join(''));
function setCategory(next){
 if(!categories.includes(next))return;cat=next;
 if(B[mode]?.[2]!==cat)mode=Object.keys(B).find(t=>B[t][2]===cat);
 $('categoryMenu').value=common.includes(cat)?'':cat;
 notice='';render();
}
$('cats').onclick=ev=>{const el=ev.target.closest('[data-cat]');if(el)setCategory(el.dataset.cat);};
$('categoryMenu').onchange=ev=>{if(ev.target.value)setCategory(ev.target.value);else setCategory('商业');};
$('tools').onclick=ev=>{const el=ev.target.closest('[data-build]');if(!el)return;mode=el.dataset.build;const b=B[mode];notice=E.canBuildType(s,mode)?b[1]+' · '+b[3]:'入住达到 '+b[9]+' 户后解锁'+b[1]+'。';render();};
const local=()=>E.districts[area];
const fingers=new Map();let moved=false,firstPoint=null;
function drawerTab(build){
 $('buildPane').hidden=!build;$('managePane').hidden=build;$('info').hidden=!build;
 $('buildTab').setAttribute('aria-pressed',String(build));$('manageTab').setAttribute('aria-pressed',String(!build));
}
$('buildTab').onclick=()=>drawerTab(true);
$('manageTab').onclick=()=>drawerTab(false);
$('drawerClose').onclick=()=>{panel(true);$('panelToggle').focus();};
function panel(hidden){$('controlPanel').hidden=hidden;$('game').classList.toggle('tools-hidden',hidden);$('panelToggle').setAttribute('aria-expanded',String(!hidden));$('panelToggle').textContent=hidden?'打开工具':'收起工具';}
$('panelToggle').onclick=()=>panel(!$('controlPanel').hidden);
panel(matchMedia('(max-width: 900px)').matches);
function clampPan(){cam.px=Math.max(-canvas.width*cam.zoom,Math.min(canvas.width*cam.zoom,cam.px));cam.py=Math.max(-canvas.height*cam.zoom,Math.min(canvas.height*cam.zoom,cam.py));}
function point(e){const b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)*canvas.width/b.width,y:(e.clientY-b.top)*canvas.height/b.height};}
function zoomBy(f,x=canvas.width/2,y=canvas.height/2){const next=Math.max(.65,Math.min(4.4,cam.zoom*f)),r=next/cam.zoom;cam.px=(x-canvas.width/2)*(1-r)+cam.px*r;cam.py=(y-canvas.height/2)*(1-r)+cam.py*r;cam.zoom=next;clampPan();drawMap(performance.now());}
function select(p){if(p.district!=null){showDistrict(E.districts[p.district]);return;}area=E.district(p.x,p.y);sel=p;kb=null;notice='';drawerTab(true);panel(false);render();}
canvas.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;const p=point(e);if(!fingers.size){firstPoint=p;moved=false;}else moved=true;fingers.set(e.pointerId,p);canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId))return;const prev=fingers.get(e.pointerId),p=point(e),other=[...fingers.entries()].find(([id])=>id!==e.pointerId)?.[1];
 fingers.set(e.pointerId,p);
 if(other){const dd=Math.hypot(prev.x-other.x,prev.y-other.y);if(dd>5*dpr)zoomBy(Math.hypot(p.x-other.x,p.y-other.y)/dd,(p.x+other.x)/2,(p.y+other.y)/2);
 cam.px+=(p.x-prev.x)/2;cam.py+=(p.y-prev.y)/2;}
 else if(moved||Math.hypot(p.x-firstPoint.x,p.y-firstPoint.y)>5*dpr){const base=moved?prev:firstPoint;moved=true;cam.px+=p.x-base.x;cam.py+=p.y-base.y;}
 if(moved){clampPan();drawMap(performance.now());}
});
function finish(e,click){if(!fingers.has(e.pointerId))return;fingers.delete(e.pointerId);if(!fingers.size&&!moved&&click){const p=point(e),hit=overviewHit?.hit(p.x,p.y);if(hit)select(hit);}}
canvas.onpointerup=e=>finish(e,true);canvas.onpointercancel=canvas.onlostpointercapture=e=>finish(e,false);
canvas.addEventListener('wheel',e=>{e.preventDefault();const p=point(e);zoomBy(Math.exp(-Math.sign(e.deltaY)*.13),p.x,p.y);},{passive:false});
canvas.onkeydown=ev=>{
 const d=local(),p=kb??sel??{x:d.x*8+3,y:d.y*8+3},del={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[ev.key];
 if(del){ev.preventDefault();const x=p.x+del[0],y=p.y+del[1];if(x>=0&&y>=0&&x<E.W&&y<E.H&&s.owned.includes(E.district(x,y))){kb={x,y};drawMap(performance.now());}}
 else if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();select(p);}
 else if(ev.key==='+'||ev.key==='='){ev.preventDefault();zoomBy(1.24);}
 else if(ev.key==='-'){ev.preventDefault();zoomBy(1/1.24);}
};
canvas.onblur=()=>{kb=null;};
$('zoomIn').onclick=()=>zoomBy(1.27);$('zoomOut').onclick=()=>zoomBy(1/1.27);
function revokePoster(){if(posterUrl){URL.revokeObjectURL(posterUrl);posterUrl=null;}}
D.addEventListener('close',()=>{if(!D.open)revokePoster();});
function open(markup){revokePoster();D.innerHTML=markup;if(!D.open){window.frameElement?.scrollIntoView({block:'start'});D.showModal();}const close=D.querySelector('[data-close]');if(close)close.onclick=()=>D.close();}
function visit(d,newStreet=false){area=d.id;sel=null;kb=null;notice=newStreet?d.name+'已并入原街区，可以接着铺路。':'';D.close();if(newStreet)fit();save();render();}
function atlas(){
 open('<span class="section-label">24 × 24 · 9 个片区</span><h2>全区地图</h2><p>从梧桐路向外扩建。达到入住要求、接壤并付地价，即可解锁。切换片区不会消耗资金。</p><div class="districts">'+E.districts.map(d=>{
  const owned=s.owned.includes(d.id),state=E.land(s,d.id);
  return '<button type="button" data-dist="'+d.id+'" data-open="'+owned+'" data-current="'+(d.id===area)+'"><b>'+d.name+'</b><small>'+(owned?(d.id===area?'当前片区':'在同一地图上'):(state||'可解锁')+' · '+fmt(d.cost))+'</small></button>';
 }).join('')+'</div><menu>'+closeBtn+'</menu>');
 for(const el of D.querySelectorAll('[data-dist]'))el.onclick=()=>showDistrict(E.districts[el.dataset.dist]);
}
function showDistrict(d){if(s.owned.includes(d.id)){visit(d);return;}
  const error=E.land(s,d.id);
  open('<span class="section-label">片区扩张 · 64 格土地</span><h2>'+d.name+'</h2><p>解锁需要 '+d.pop+' 户入住和 '+fmt(d.cost)+' 地价。建造前，还要从相邻片区接一条路。</p>'+(error?'<p><strong>暂未满足：'+error+'。</strong></p>':'')+'<menu>'+(error?'':btn('purchase','支付 '+fmt(d.cost)+' 解锁'))+btn('mapBack','返回全区地图','btn ghost')+'</menu>');
  $('mapBack').onclick=atlas;if(!error)$('purchase').onclick=()=>{if(E.unlock(s,d.id))visit(d,true);else atlas();};
}
$('atlas').onclick=atlas;
 function fit(){cam.zoom=1;cam.px=cam.py=0;drawMap(performance.now());}
 $('overview').onclick=fit;
 $('shareProgress').onclick=()=>{
  const day=s.day, filename='street-day-'+day+'.png';
  open('<span class="section-label">建设成果 · 当前存档</span><h2>我的街区明信片</h2><p>可下载海报；支持图片分享的浏览器也可以打开系统分享面板。</p><img id="poster" alt="当前街区的全景建设成果海报" style="width:100%;display:block;border-radius:8px" hidden><p id="shareStatus" aria-live="polite">正在生成海报…</p><menu>'+btn('savePoster','保存海报')+btn('nativeShare','分享','btn ghost')+btn('copyProgress','复制进度码','btn ghost')+closeBtn+'</menu>');
  const img=$('poster'), download=$('savePoster'), share=$('nativeShare'), status=$('shareStatus');
  share.disabled=download.disabled=true;
  const snapshot=JSON.stringify({v:1,day,mood:s.mood,owned:s.owned,tiles:s.tiles.filter(a=>!a.resident).map(({x,y,t,n})=>({x,y,t,n}))});
  $('copyProgress').onclick=async()=>{try{await navigator.clipboard.writeText(snapshot);status.textContent='已复制街区布局与进度数据（不含资金或来信）。';}catch{const field=document.createElement('textarea');field.setAttribute('aria-label','可手动复制的进度码');field.value=snapshot;field.readOnly=true;field.style.width='100%';status.replaceChildren(field);field.select();}};
  const failed=()=>{if(img.isConnected&&D.open)status.textContent='海报没能生成，请关闭后再试。';};
  try{
  const q=E.stat(s),built=s.tiles.filter(a=>!a.resident&&a.t!=='road').length,street=document.createElement('canvas'),renderer=window.StreetMap(street,E);street.width=1440;street.height=960;renderer.overview(s,0,false);
  const poster=document.createElement('canvas');poster.width=1440;poster.height=1440;const g=poster.getContext('2d');
  g.fillStyle='#fff8e9';g.fillRect(0,0,1440,1440);g.fillStyle='#254c3a';g.textAlign='center';g.font='bold 68px sans-serif';g.fillText('楼下那条街 · 我的街区',720,102);g.font='32px sans-serif';g.fillText('从梧桐路出发，一起把街区建起来。',720,158);
  g.drawImage(street,48,190,1344,896);g.font='bold 40px sans-serif';g.fillText('第 '+s.day+' 天   ·   '+s.owned.length+'/9 片区   ·   '+built+' 处建筑',720,1160);g.font='36px sans-serif';g.fillText(q.people+' 户居民   ·   满意度 '+s.mood+'/100',720,1225);g.font='28px sans-serif';g.fillText('GameVado  |  gamevado.com',720,1340);
   poster.toBlob(blob=>{
    if(!img.isConnected||!D.open)return;
    if(!blob){failed();return;}
    try{
     const url=posterUrl=URL.createObjectURL(blob);img.src=url;img.hidden=false;download.disabled=false;
     download.onclick=()=>{const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();};
     let file;
     try{file=new File([blob],filename,{type:'image/png'});if(!navigator.share||!navigator.canShare?.({files:[file]}))file=null;}catch{file=null;}
     if(file){
      status.textContent='海报已生成。可以保存或分享。';share.disabled=false;
      share.onclick=async()=>{try{await navigator.share({files:[file],title:'楼下那条街 · 我的街区'});}catch(e){if(e.name!=='AbortError')status.textContent='直接分享失败，请先保存海报。';}};
     }else status.textContent='此浏览器不能直接分享图片。请下载海报，或在手机上长按图片保存。';
    }catch{failed();}
   },'image/png');
  }catch{failed();}
 };

$('advance').onclick=()=>{const had=s.events.length,x=E.next(s);notice='日结 '+(x.net>=0?'+':'−')+fmt(Math.abs(x.net))+(s.events.length?' · 有 '+s.events.length+' 封居民来信':' · 账本可查看明细');save();render();if(!had&&s.events.length)letters();};
function letters(){
 open('<span class="section-label">邻里信箱 · 第 '+s.day+' 天</span><h2>居民来信</h2>'+(s.events.length?'<div class="letters">'+s.events.map(a=>'<button type="button" data-letter="'+a.id+'"><b>'+E.byId[a.id].title+'</b><br><small>第 '+a.day+' 天收到</small></button>').join('')+'</div>':'<p>暂时没有待处理的来信。不同设施、入住和扩建会带来新事件。</p>')+'<menu>'+closeBtn+'</menu>');
 for(const el of D.querySelectorAll('[data-letter]'))el.onclick=()=>letter(el.dataset.letter);
}
function letter(id){const e=E.byId[id],incoming=s.events.find(a=>a.id===id);if(!e||!incoming)return letters();
 open('<span class="section-label">居民来信 · 第 '+incoming.day+' 天</span><h2>'+e.title+'</h2><p>'+e.body+'</p><div>'+e.choices.map((c,i)=>'<button class="event-pick" type="button" data-choice="'+i+'"'+(s.cash<c.cost?' disabled':'')+'><strong>'+c.label+'</strong><small>'+c.desc+(s.cash<c.cost?' · 资金不足':'')+'</small></button>').join('')+'</div><p id="eventFeedback" aria-live="polite"></p><menu>'+btn('eventBack','返回信箱','btn ghost')+'</menu>');
 $('eventBack').onclick=letters;
 for(const el of D.querySelectorAll('[data-choice]'))el.onclick=()=>{
  const result=E.choose(s,id,Number(el.dataset.choice));
  if(!result){$('eventFeedback').textContent=id==='arrival'?'没有住宅空位，可先建住宅，或选另一个办理方式。':'自建位置已不可用，请选择另一个方案。';return;}
  D.close();sel=null;kb=null;
  if(result==='care'){cat='公共';mode='care';area=E.district(incoming.x,incoming.y);notice='选一块临路的空地，让托儿所覆盖提出申请的住户。';}
  else {notice=e.title+'已处理，结果可在账本查看。';}
  save();render();
 };
}
$('proposal').onclick=letters;
$('journal').onclick=()=>{const q=s.statement,h=document.createElement('div');for(const r of s.logs.slice(0,12)){const p=document.createElement('p');p.textContent='第 '+r.day+' 天 · '+r.txt;h.append(p);}
 open('<span class="section-label">每日结算</span><h2>街区账本</h2><p>'+(q?'住宅租金 '+fmt(q.rent)+'，营业与补助 '+fmt(q.sales)+'，居民地租 '+fmt(q.land)+'，运营成本 '+fmt(q.fees)+'。'+(q.bonus?' 另领试玩奖金 '+fmt(q.bonus)+'。':''):'今天还没结算。')+'</p><div id="loglines"></div><menu>'+closeBtn+'</menu>');$('loglines').append(h);
};
function seasonBar(st){
 const f=E.season(s,st), next=f.goals.find(g=>!g.done), done=f.goals.filter(g=>g.done).length;
 $('goalbar').dataset.phase=f.report?'done':f.ready?'ready':'grow';
 $('goalTitle').textContent=f.report?'一周目完成 · '+E.FEST[f.report.id].name:'第一届社区节';
 $('goalHint').textContent=f.report?'原小区可以继续经营':f.ready?'全部达标，居民等你定活动':done+'/'+f.goals.length+' 项达标 · '+next.name+' '+next.n+'/'+next.min+next.unit;
 $('goals').textContent=f.report?'经营报告':f.ready?'筹办社区节':'查看目标';
}
function goals(){
 const f=E.season(s);if(f.report)return report();
 open('<span class="section-label">一周目 · 社区节</span><h2>把九个片区连成一个小区</h2><p>片区开齐还不够。住户要能走到菜市、学校和公交站，小区账上也要能持续盈利。</p><ul class="goal-list">'+f.goals.map(g=>'<li data-done="'+g.done+'"><div><b>'+g.name+'</b><strong>'+g.n+' / '+g.min+' '+g.unit+'</strong></div><progress max="'+g.min+'" value="'+Math.min(g.n,g.min)+'" aria-label="'+g.name+'"></progress>'+(!g.done?'<small>'+g.hint+'</small>':'')+'</li>').join('')+'</ul><menu>'+(f.ready?btn('chooseFestival','选择社区节活动'):'')+closeBtn+'</menu>');
 if(f.ready)$('chooseFestival').onclick=festivalChoices;
}
function festivalChoices(){
 open('<span class="section-label">一周目 · 收官活动</span><h2>社区节办什么？</h2><p>三种活动都由居民一起筹办，不花街区资金。选定后会记录这一届活动和当时的经营成果。</p><div>'+Object.entries(E.FEST).map(([id,x])=>'<button class="event-pick" type="button" data-fest="'+id+'"><strong>'+x.icon+' '+x.name+'</strong></button>').join('')+'</div><menu>'+btn('goalBack','返回目标','btn ghost')+'</menu>');
 $('goalBack').onclick=goals;
 for(const b of D.querySelectorAll('[data-fest]'))b.onclick=()=>{if(E.holdFestival(s,b.dataset.fest)){sel=null;notice='社区节办成了。小区照常经营，原存档不重开。';save();render();report();}else goals();};
}
function report(){
 const f=E.season(s).report;if(!f)return goals();const x=E.FEST[f.id];
 const details=[['开放片区',f.areas+' / 9'],['入住家庭',f.people+' 户'],['餐饮买菜覆盖',f.supply+'%'],['托教覆盖',f.learning+'%'],['公交覆盖',f.bus+'%'],['满意度',f.mood+' / 100'],['居民自建设施',f.resident+' 处'],['举办时账面资金',fmt(f.cash)]];
 open('<span class="section-label">第 '+f.day+' 天 · 一周目经营报告</span><div class="festival-title"><span class="festival-icon" aria-hidden="true">'+x.icon+'</span><h2>'+x.name+'</h2><strong>第一届社区节办成了</strong></div><p>'+x.message+'</p><div class="report-grid">'+details.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div><p>这是办节当天的记录。关上报告后，居民、建筑和账本都还在。</p><menu><button data-close class="btn" type="button">留在小区继续经营</button></menu>');
}
function bonusBar(){
 const b=$('bonus'), n=E.previewBonus(s), q=s.statement;
 const claimed=q?.day===s.day-1&&q.bonus;
 $('bonusRow').hidden=!n&&!claimed;b.disabled=!n;
 b.textContent=n?'领取试玩奖金 +'+fmt(n):claimed?'已领取 +'+fmt(q.bonus):'';
}
$('bonus').onclick=()=>{const n=E.claimBonus(s);if(!n)return;sel=null;notice='试玩奖金 '+fmt(n)+' 已入账，不计入经营盈利。';save();render();};
$('goals').onclick=goals;
$('reset').onclick=()=>{open('<h2>重开小区？</h2><p>这会覆盖此浏览器里的当前进度和经营报告。原 V0.1 存档不会被删除。</p><menu>'+btn('resetOk','确认重开')+closeBtn+'</menu>');$('resetOk').onclick=()=>{s=E.create();saveBlocked=false;fit();mode='shop';cat='商业';area=4;sel=null;kb=null;notice='';D.close();save();render();};};
function drawMap(t){overviewHit=M.overview(s,t,false,{...cam,dpr,mode,sel,kb,plan});}
function resizeMap(){const box=canvas.getBoundingClientRect();if(!box.width||!box.height)return;const w=Math.max(1,Math.floor(box.width*(dpr=Math.min(devicePixelRatio||1,1.7)))),h=Math.max(1,Math.floor(box.height*dpr));if(w===canvas.width&&h===canvas.height)return;cam.px*=w/canvas.width;cam.py*=h/canvas.height;canvas.width=w;canvas.height=h;drawMap(performance.now());}
if(window.ResizeObserver)new ResizeObserver(resizeMap).observe(canvas);else window.addEventListener('resize',resizeMap);
resizeMap();render();let prev=-999;function loop(t){if(t-prev>95){prev=t;drawMap(t);}requestAnimationFrame(loop);}requestAnimationFrame(loop);
})();
