'use strict';
((root,factory)=>{const e=factory();if(typeof module==='object')module.exports=e;else root.Street=e;})(globalThis,()=>{
const W=24,H=24,key=(x,y)=>x+','+y, dirs=[[1,0],[-1,0],[0,1],[0,-1]];
const B={
 road:['🛣️','道路','基础','延伸通路，建筑须临路',25],
 home:['🏠','住宅','基础','可住 4 户，建成即入住 2 户',160,0,0,0,4],
 apt:['🏢','公寓','基础','可住 8 户，建成即入住 5 户',345,0,4,0,8,9],
 shop:['🥟','早餐店','商业','带来日常消费',130,5,5,5],
 market:['🛒','菜市场','商业','覆盖更大的生活圈',230,7,9,7,0,8],
 park:['🌳','小公园','公共','改善邻里环境',90,5,3,0],
 care:['🧸','托儿所','公共','满足托管需求',210,5,6,0],
 clinic:['➕','诊所','公共','邻里就医，增加预约收入',190,6,6,3,0,8],
 bus:['🚏','公交站','公共','改善通勤并有票价收入',145,7,5,2,0,8],
 school:['📚','小学','公共','扩大教育覆盖',285,8,9,0,0,14],
 court:['🏀','球场','公共','可举办街区联赛',125,5,4,1,0,10],
 library:['📖','阅览室','公共','为书友和学生提供空间',165,6,5,0,0,10]
};
const COST=Object.fromEntries(Object.entries(B).map(([k,v])=>[k,v[4]]));
const R=Object.fromEntries(Object.entries(B).filter(([,v])=>v[5]).map(([k,v])=>[k,v[5]]));
const districts=[
 ['青禾里',0,0,360,22],['松风街',1,0,180,12],['北站片区',2,0,440,27],
 ['柳荫巷',0,1,110,8],['梧桐路',1,1,0,0],['河畔新村',2,1,145,10],
 ['南门社区',0,2,390,24],['槐树湾',1,2,215,15],['东桥社区',2,2,470,30]
].map(([name,x,y,cost,pop],id)=>({id,name,x,y,cost,pop}));
const valid=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<W&&y>=0&&y<H;
const district=(x,y)=>Math.floor(x/8)+3*Math.floor(y/8);
const initial=()=>[...Array.from({length:8},(_,x)=>({x:x+8,y:12,t:'road'})),{x:10,y:11,t:'home',n:3},{x:12,y:13,t:'home',n:3}];
const create=()=>({v:2,day:1,cash:620,mood:62,wait:0,owned:[4],events:[],seen:{},flags:{},tiles:initial(),logs:[{day:1,txt:'新住户搬进梧桐路。建一家早餐店，等 8 户入住就能解锁柳荫巷。'}],statement:null});
const at=(s,x,y)=>s.tiles.find(a=>a.x===x&&a.y===y&&!a.resident);
const homes=s=>s.tiles.filter(a=>B[a.t]?.[8]);
const pop=s=>homes(s).reduce((n,h)=>n+h.n,0);
const canBuildType=(s,t)=>pop(s)>=(B[t]?.[9]||0);
function roadIndex(s){return new Set(s.tiles.filter(a=>a.t==='road').map(a=>key(a.x,a.y)));}
function links(index,x,y){return dirs.map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>index.has(key(a,b)));}
function reach(index,x,y,range){
 const q=links(index,x,y).map(([a,b])=>[a,b,1]), d=new Map(q.map(([a,b,k])=>[key(a,b),k]));
 for(let i=0;i<q.length;i++){const [a,b,k]=q[i];if(k>=range-1)continue;for(const [u,v] of links(index,a,b)){const j=key(u,v);if(!d.has(j)){d.set(j,k+1);q.push([u,v,k+1]);}}}
 return h=>links(index,h.x,h.y).some(([a,b])=>(d.get(key(a,b))??99)+1<=range);
}
function coverage(s){const ix=roadIndex(s),groups={};for(const a of s.tiles)if(R[a.t])(groups[a.t]??=[]).push(reach(ix,a.x,a.y,R[a.t]));return (t,h)=>groups[t]?.some(f=>f(h))||false;}
function stat(s){const serves=coverage(s), counts=Object.fromEntries(Object.keys(R).map(t=>[t,0]));let people=0, capacity=0, supply=0, learning=0, leisure=0, well=0;for(const h of homes(s)){people+=h.n;capacity+=B[h.t][8];for(const t of Object.keys(R))if(serves(t,h))counts[t]+=h.n;
 const food=serves('shop',h)||serves('market',h),study=serves('care',h)||serves('school',h),fun=serves('park',h)||serves('court',h)||serves('library',h);
 if(food)supply+=h.n;if(study)learning+=h.n;if(fun)leisure+=h.n;well+=h.n*(+food + +study + +fun + +serves('bus',h) + +serves('clinic',h));}
 return {people,capacity,supply,learning,leisure,well,...counts};}
function preview(s,t,x,y){
 const cost=COST[t],h=at(s,x,y),ix=roadIndex(s);let error='';
 if(!cost||!valid(x,y))error='先选一个地块';
 else if(!s.owned.includes(district(x,y)))error='先解锁这个片区';
 else if(h)error=h.t==='road'?'这里已经是道路':'这里已有建筑';
 else if(!canBuildType(s,t))error='达到 '+B[t][9]+' 户解锁';
 else if(!links(ix,x,y).length)error='须紧邻一条已连通的道路';
 else if(cost>s.cash)error='资金不足';
 if(!valid(x,y)||!B[t]||(!R[t]&&!B[t][8]))return {ok:!error,error,cost:cost??0,served:0,extra:0,amenities:0};
 const servedBy=coverage(s), targets=R[t]?homes(s).filter(reach(ix,x,y,R[t])):[];
 return {ok:!error,error,cost,targets,served:targets.reduce((n,j)=>n+j.n,0),extra:targets.filter(j=>!servedBy(t,j)).reduce((n,j)=>n+j.n,0),amenities:B[t][8]?Object.keys(R).filter(k=>servedBy(k,{x,y})).length:0};
}
function log(s,txt){s.logs.unshift({day:s.day,txt});s.logs=s.logs.slice(0,60);}
function build(s,t,x,y){const p=preview(s,t,x,y);if(!p.ok)return p;s.cash-=p.cost;s.tiles.push({x,y,t,...(B[t][8]?{n:t==='home'?2:5}:{})});log(s,'你建好了'+B[t][1]+'。');return p;}
function land(s,id){
 const d=districts[id];if(!d)return '片区不存在';
 if(s.owned.includes(id))return '';
 if(!s.owned.some(i=>Math.abs(d.x-districts[i].x)+Math.abs(d.y-districts[i].y)===1))return '先解锁相邻片区';
 if(pop(s)<d.pop)return '入住达到 '+d.pop+' 户';
 if(s.cash<d.cost)return '还差 ¥'+(d.cost-s.cash);
 return '';
}
function unlock(s,id){const d=districts[id];if(!d||s.owned.includes(id)||land(s,id))return false;s.cash-=d.cost;s.owned.push(id);log(s,d.name+'开放了。先从相邻片区把道路接进来。');return true;}
const has=(t)=>(s)=>s.tiles.some(a=>a.t===t), yes=()=>true, any=(...f)=>(s,q)=>f.some(g=>g(s,q));
const effect=(cash=0,mood=0,flag)=>s=>{s.cash+=cash;s.mood=Math.max(5,Math.min(100,s.mood+mood));if(flag)s.flags[flag]=true;};
const o=(label,desc,cost,run)=>({label,desc,cost,run});
function self(s,t,rent,h){if(!h)return false;const a=homes(s).find(j=>j.x===h.x&&j.y===h.y&&!j.converted);if(!a)return false;a.converted=true;s.tiles.push({x:a.x,y:a.y,t,resident:true,rent});effect(0,6)(s);return true;}
const events=[
 ['marketDay','周末早市',2,0,has('shop'),'早餐店门口排了长队。店主想在门前办一天早市，附近住户也想摆摊。',[o('划出摊位','收 ¥35 摊位费，满意度 +3',0,effect(35,3)),o('只保留早餐店','满意度 +1',0,effect(0,1))]],
 ['arrival','新住户看房',3,0,yes,'一对夫妻想搬过来，问小区能不能帮忙安排搬家。',[o('发搬家补贴','花 ¥45，让最多 3 户提前入住；至少要有一个空位',45,s=>{let n=3;if(!homes(s).some(h=>h.n<B[h.t][8]))return false;for(const h of homes(s)){const a=Math.min(n,B[h.t][8]-h.n);h.n+=a;n-=a;}effect(-45,5)(s);}),o('按普通流程入住','获 ¥20 订金',0,effect(20,0))]],
 ['careLetter','小林想自建托儿所',4,0,(s,q)=>s.wait>=3,'小林想把自家一楼腾出来做托儿所。住宅照常保留，之后每天给小区交 ¥12 地租。',[o('同意居民自建','免建造费 · 每日地租 ¥12 · 满意度 +6',0,(s,h)=>self(s,'care',12,h)),o('我自己选址建设','打开托儿所选址，确认建造再扣款',0,null),o('再等两天','两天后缺口仍在时再收来信',0,null)],'care'],
 ['rain','一场大雨',5,5,yes,'接连下雨，街边积水，住户发来消息说走路要绕一段。',[o('请师傅疏通','花 ¥35 · 满意度 +5',35,effect(-35,5)),o('组织邻居清沟','不花钱 · 满意度 −3',0,effect(0,-3))]],
 ['picnic','邻里野餐',5,0,has('park'),'家长想在小公园办野餐，邻居已经凑齐了桌椅。',[o('赞助公共餐桌','花 ¥50 · 满意度 +9',50,effect(-50,9)),o('让居民自筹','收 ¥18 场地费 · 满意度 +2',0,effect(18,2))]],
 ['grocer','阿陈想开社区菜铺',6,0,(s,q)=>q.people>=9&&q.people-q.market>=5,'阿陈想把自家一楼改成菜铺，方便邻居买菜。你不出钱，每天收 ¥16 地租。',[o('同意居民自建','免建造费 · 每日地租 ¥16 · 满意度 +6',0,(s,h)=>self(s,'market',16,h)),o('先不开','保留现状',0,effect())],'market'],
 ['shuttle','早高峰加班车',6,0,has('bus'),'有居民说早班车太挤。公交站问社区愿不愿意出一笔加班车补贴。',[o('加开早班车','花 ¥65 · 满意度 +8 · 此后每天多 ¥10 公交补助',65,effect(-65,8,'shuttle')),o('先调班次','满意度 +1',0,effect(0,1))]],
 ['health','社区义诊',7,0,has('clinic'),'诊所医生问能不能在周末做一次免费检查。',[o('补贴义诊','花 ¥55 · 满意度 +9',55,effect(-55,9)),o('免费提供场地','获 ¥22 社区协作款 · 满意度 +2',0,effect(22,2))]],
 ['welcome','新片区有人来问路',7,0,s=>s.owned.length>1,'搬家车开进了新片区。几位邻居说，最好立个路牌让送货的人找得到。',[o('装一组导向牌','花 ¥40 · 满意度 +5',40,effect(-40,5)),o('请住户群做地图','获 ¥25 社区协作款',0,effect(25,0))]],
 ['league','梧桐杯球赛',8,0,has('court'),'楼上的孩子拉了两支队伍，申请用球场办联赛。',[o('借场地给居民','获 ¥32 场地费 · 满意度 +3',0,effect(32,3)),o('赞助记分牌','花 ¥45 · 满意度 +10',45,effect(-45,10))]],
 ['books','楼下漂流书屋',8,0,(s,q)=>q.people>=12&&q.people-q.library>=4,'读书群已经筹到了一批书，愿意腾一楼做小阅览室，并承担日常打理。',[o('让居民自建','免建造费 · 每日地租 ¥10 · 满意度 +6',0,(s,h)=>self(s,'library',10,h)),o('让居民先办换书日','获 ¥20 社区协作款 · 满意度 +2',0,effect(20,2))],'library'],
 ['quiet','施工噪声投诉',9,7,(s,q)=>q.people>=12,'夜里有人搬货吵醒了邻居。留不留夜间施工时间？',[o('限制夜间施工','花 ¥30 · 满意度 +6',30,effect(-30,6)),o('继续赶工','获 ¥45 赶工补助 · 满意度 −5',0,effect(45,-5))]],
 ['schoolFair','校门口旧物集市',10,0,has('school'),'小学组织同学们把不用的书和玩具带来交换。',[o('赞助摊布和桌椅','花 ¥55 · 满意度 +9',55,effect(-55,9)),o('让家长班级自筹','获 ¥28 活动款 · 满意度 +2',0,effect(28,2))]],
 ['neighbors','老住户的邀请',11,0,(s,q)=>q.people>=16&&s.mood>=65,'住户评价很好，社区邀你做邻里开放日。',[o('开放住户活动室','获 ¥75 社区奖励 · 满意度 +4',0,effect(75,4)),o('做一场志愿活动','花 ¥25 · 满意度 +11',25,effect(-25,11))]]
].map(([id,title,day,repeat,when,body,choices,type])=>({id,title,day,repeat,when,body,choices,type}));
const byId=Object.fromEntries(events.map(e=>[e.id,e]));
function next(s){
 const q=stat(s), rent=q.people*8, sales=Object.keys(R).reduce((n,t)=>n+q[t]*(B[t][7]||0),0)+(s.flags.shuttle?10:0), land=s.tiles.reduce((n,a)=>n+(a.resident?a.rent||12:0),0),fees=s.tiles.reduce((n,a)=>n+(a.resident?0:B[a.t][6]||0),0);
 const net=rent+sales+land-fees;s.cash=Math.max(0,s.cash+net);s.day++;const drift=q.people?Math.round(q.well/q.people*3.4)-3:0;
 s.mood=Math.max(5,Math.min(100,s.mood+Math.max(-3,Math.min(4,drift))));
 s.profitRun=net>0?Math.min(7,(s.profitRun||0)+1):0;
 s.statement={day:s.day-1,rent,sales,land,fees,net};log(s,'本日结算 '+(net>=0?'+':'−')+'¥'+Math.abs(net)+' · '+q.people+' 户住在小区。');
 const serves=coverage(s);for(const h of homes(s))if(h.n<B[h.t][8]&&s.day%2===0&&(s.mood>=50||serves('shop',h)||serves('market',h)))h.n++;
 const st=stat(s);s.wait=st.people-st.care>=3?s.wait+1:0;
 if(s.events.length<4){for(const e of events){
  if(s.events.length>=4)break;
  if(s.day<e.day||(s.seen[e.id]??0)>s.day||!e.when(s,st)||s.events.some(a=>a.id===e.id))continue;
  const host=e.type?homes(s).find(h=>!h.converted&&!s.events.some(a=>a.x===h.x&&a.y===h.y)&&!serves(e.type,h)):null;
  if(e.type&&!host)continue;
  // Up to two new letters per day; the rest wait without getting lost.
  s.events.push({id:e.id,day:s.day,...(host?{x:host.x,y:host.y}:{})});
  log(s,'居民来信：'+e.title+'。');if(s.events.filter(a=>a.day===s.day).length>=2)break;
 }}
 return s.statement;
}
function choose(s,id,i){
 const j=s.events.findIndex(a=>a.id===id),e=byId[id],c=e?.choices[i];
 if(j<0||!c||c.cost>s.cash)return false;
 if(id==='careLetter'&&i===1)return 'care';
 if(c.run&&c.run(s,s.events[j])===false)return false;
 s.events.splice(j,1);
 s.seen[id]=id==='careLetter'&&i===2?s.day+2:(e.repeat?s.day+e.repeat:999999);
 if(id==='careLetter'&&i===0)s.wait=0;
 log(s,e.title+'：'+c.label+'。');return true;
}
function buildWithRequest(s,t,x,y){
 const result=build(s,t,x,y);if(!result.ok)return result;
 if(t==='care'){const ev=s.events.find(a=>a.id==='careLetter');if(ev&&coverage(s)('care',ev)){s.events=s.events.filter(a=>a!==ev);s.seen.careLetter=999999;s.wait=0;log(s,'托儿所开到了附近，小林撤回了自建申请。');}}
 return result;
}
const FEST={
 market:{name:'梧桐早市',icon:'🏮',message:'天还没亮，邻居们就端着蒸笼来占摊位。第一锅出笼时，来自九个片区的人已经排成一队。'},
 sports:{name:'九区运动会',icon:'🏀',message:'球场边坐满了人。最后一球投进时，连平时只在楼下晒太阳的大爷也站起来鼓掌。'},
 lanterns:{name:'邻里灯会',icon:'✨',message:'从梧桐路到东桥社区，一盏盏灯顺着路亮起来。小林抱着一箱孩子画的灯笼来到路口，说这是大家一起做的。'}
};
const pct=(a,b)=>b?Math.floor(a/b*100):0;
function season(s,q=stat(s)){
 const wired=new Set(s.tiles.filter(t=>t.t==='road').map(t=>district(t.x,t.y))).size;
 const goals=[
  ['开放片区',s.owned.length,9,'个','从「全区地图」解锁相邻片区。'],
  ['道路接入片区',wired,9,'个','解锁后从已有道路向新片区铺路，每个片区至少接进一段。'],
  ['入住家庭',q.people,30,'户','多建住宅或公寓，让新住户搬进来。'],
  ['餐饮与买菜覆盖',pct(q.supply,q.people),70,'%','把早餐店或菜市场建在没被覆盖的住宅附近。'],
  ['托管与教育覆盖',pct(q.learning,q.people),60,'%','布置托儿所、小学，或同意居民自建托儿所。'],
  ['公交覆盖',pct(q.bus,q.people),60,'%','让公交站沿路覆盖更多住宅。'],
  ['住户满意度',s.mood,75,'分','补足配套，多处理有利于住户的来信。'],
  ['连续经营盈利',s.profitRun||0,7,'天','连续 7 天让日结收入大于运营费；试玩奖金不计入。']
 ].map(([name,n,min,unit,hint])=>({name,n,min,unit,hint,done:n>=min}));
 return {goals,ready:goals.every(g=>g.done),report:s.fest||null};
}
function holdFestival(s,id){
 if(!Object.hasOwn(FEST,id)||s.fest)return false;
 const q=stat(s),f=season(s,q);if(!f.ready)return false;
 s.fest={id,day:s.day,people:q.people,areas:s.owned.length,mood:s.mood,
  supply:pct(q.supply,q.people),learning:pct(q.learning,q.people),bus:pct(q.bus,q.people),profitRun:s.profitRun,
  resident:s.tiles.filter(a=>a.resident).length,cash:s.cash};
 log(s,'第一届社区节「'+FEST[id].name+'」办成了！一周目已完成，可以继续经营。');
 return true;
}
function previewBonus(s){const q=s.statement;return q?.day===s.day-1&&!q.bonus&&q.net>0?Math.min(60,Math.floor(q.net/2)):0;}
function claimBonus(s){const n=previewBonus(s);if(!n)return 0;s.statement.bonus=n;s.cash+=n;log(s,'领取试玩结算奖金 ¥'+n+'。没有播放广告。');return n;}
function validSave(s){return !!s&&s.v===2&&Number.isInteger(s.day)&&s.day>=1&&Number.isFinite(s.cash)&&s.cash>=0&&Array.isArray(s.owned)&&s.owned.includes(4)&&s.owned.every(x=>districts[x])&&Array.isArray(s.tiles)&&Array.isArray(s.logs)&&Array.isArray(s.events)&&s.seen&&s.flags&&s.tiles.every(a=>valid(a.x,a.y)&&a.t in COST);}
function migrate(old){if(validSave(old))return old;if(old?.v!==1||!Array.isArray(old.tiles)||!old.tiles.every(a=>inOld(a.x)&&inOld(a.y)&&a.t in COST)||!Number.isInteger(old.day)||old.day<1||!Number.isFinite(old.cash)||old.cash<0)return create();
 const s=create();s.day=old.day;s.cash=old.cash;s.mood=Number.isFinite(old.mood)?old.mood:s.mood;s.wait=old.wait||0;s.tiles=old.tiles.map(a=>({...a,x:a.x+8,y:a.y+8,...(a.resident?{rent:12}:{})}));s.logs=Array.isArray(old.logs)?old.logs:s.logs;s.statement=old.statement?{...old.statement,sales:old.statement.meal||0}:null;
 if(old.proposal&&inOld(old.proposal.x)&&inOld(old.proposal.y))s.events.push({id:'careLetter',day:s.day,x:old.proposal.x+8,y:old.proposal.y+8});
 if(old.cooldown>s.day)s.seen.careLetter=old.cooldown;
 log(s,'原来的建筑和资金已迁入梧桐路。现在可以扩建周边八个片区。');return s;}
function inOld(x){return Number.isInteger(x)&&x>=0&&x<8;}
return {W,H,B,COST,R,districts,district,events,byId,create,at,preview,build:buildWithRequest,stat,next,choose,land,unlock,validSave,migrate,canBuildType,FEST,season,holdFestival,previewBonus,claimBonus};
});
