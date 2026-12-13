const data=extendVocabulary(rows.map((r,i)=>({id:i,word:r[0],meaning:r[1],ipa:r[2],example:r[3],type:r[4]})));
const frequentWords=new Set('apple cat dog sun moon star tree flower bird fish water fire book house milk bread rain cloud leaf heart happy blue green red ball shoe sleep run walk jump swim fly dance sing read write draw eat drink cook wash clean open close sit stand play listen speak smile laugh cry think learn help give sad angry tired hungry thirsty cold hot strong young old tall short fast slow kind good cup bottle plate spoon fork bowl chair table bed lamp clock key bag pen pencil paper phone door window hat shirt sky sea river lake mountain forest grass stone sand snow wind beach earth ice egg rice tea soup cake orange banana horse cow pig sheep duck mouse'.split(' '));
const advancedWords=new Set('butterfly elephant giraffe dolphin pineapple watermelon lightning surprised bicycle strawberry'.split(' '));
function wordRating(d){let frequent=frequentWords.has(d.word),difficulty=d.word.length>=8?3:d.word.length>=6?2:1;return {frequency:frequent?'高频基础':'拓展常用',difficulty:['','入门','基础','进阶'][difficulty],grade:d.type==='expert'?'SSR':advancedWords.has(d.word)?'A':!frequent&&difficulty>=2?'A':!frequent||difficulty>=2?'B':'C'}}
data.forEach(d=>Object.assign(d,wordRating(d)));
const $=s=>document.querySelector(s);const types=Object.fromEntries(packCatalog.map(p=>[p.id,p.name]));
let selectedPack=packCatalog[0],busy=false,current=[],state;try{state=JSON.parse(localStorage.getItem('wordlings-v1'))}catch{}if(!state||typeof state!=='object')state={};state.cards=state.cards&&typeof state.cards==='object'?state.cards:{};state.packs=Number(state.packs)||0;state.score=Number(state.score)||0;state.bonus=Number(state.bonus)||0;
// v2 keeps word totals for learning and stores collectible variants separately.
const rarityNames=['N','R','SR','SSR','UR','LR'];
const packEngine=new CardPackEngine();
// Keep the pre-migration snapshot locally for recovery; never overwrite it.
if(state.schemaVersion!==2){try{const raw=localStorage.getItem('wordlings-v1');if(raw&&!localStorage.getItem('wordlings-before-v2'))localStorage.setItem('wordlings-before-v2',raw)}catch{}}
const previousCards=state.cards;
const variants={};
const source=state.schemaVersion===2&&state.variants&&typeof state.variants==='object'?state.variants:previousCards;
for(const [key,count] of Object.entries(source)){
 const match=/^(\d+)-([A-Z]+)$/.exec(key);if(!match||!Number.isSafeInteger(count)||count<=0)continue;
 const d=data.find(d=>d.id===Number(match[1]));if(!d)continue;
 // Previous learning-grade saves cannot establish a collectible rarity.
 const r=rarityNames.includes(match[2])&&(state.schemaVersion===2||match[2]!==d.grade)?match[2]:'N';
 const k=d.id+'-'+r;variants[k]=(variants[k]||0)+count;
}
state.schemaVersion=2;state.variants=variants;state.cards={};
for(const [key,count] of Object.entries(variants)){const d=data[Number(key.split('-')[0])],k=d.id+'-'+d.grade;state.cards[k]=(state.cards[k]||0)+count}
state.learning=WordLearning.normalize(state.learning,data.map(d=>d.id));
function dayKey(now=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)}
function refreshDaily(){const day=dayKey();if(!state.daily||state.daily.day!==day)state.daily={day,remaining:5};return state.daily}
function credits(){refreshDaily();return state.daily.remaining+state.bonus}
let savingFailed=false;function save(){refreshDaily();applyUnlocks();try{localStorage.setItem('wordlings-v1',JSON.stringify(state));savingFailed=false}catch{savingFailed=true}updateHUD()}
function updateHUD(){const total=credits();$('#count').textContent=new Set(Object.keys(state.cards).map(k=>k.split('-')[0])).size;const meter=$('#credit-count');if(meter)meter.textContent=total;const detail=$('#credit-detail');if(detail)detail.textContent=`今日 ${state.daily.remaining}/5 · 答题奖励 ${state.bonus}`;$('#open').innerHTML=`✧ 撕开卡包 <small>${total>0?'剩余 '+total+' 次':'答题获取抽包次数'}</small>`;const note=$('#save-notice');if(note)note.textContent=savingFailed?'浏览器未允许保存；当前进度仅保留在此页面。':''}
function packPool(){return data.filter(d=>d.type===selectedPack.id)}
function shuffled(items){const a=[...items];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const artCache=new Map();
function art(d){if(!artCache.has(d.id))artCache.set(d.id,d.type==='expert'?toyArt(d):pixelArt(d));return artCache.get(d.id)}
function discoveredBasics(){return data.filter(d=>d.type!=='expert'&&state.cards[d.id+'-'+d.grade]).length}
function discoveredRare(){return data.filter(d=>d.type==='expert'&&state.cards[d.id+'-'+d.grade]).length}
function expertUnlocked(){return discoveredBasics()>=20}
function applyUnlocks(){document.body?.classList.toggle('motion-unlocked',discoveredRare()>=5);document.body?.classList.toggle('skin-aurora',state.skin==='aurora'&&discoveredRare()>=10);if(typeof renderMilestones==='function')renderMilestones()}
function say(text){if(!('speechSynthesis'in window)){showToast('当前浏览器不支持朗读，请试试 Chrome 或 Edge。');return}speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.82;speechSynthesis.speak(u)}
function showToast(text){const el=$('#toast');if(!el)return;el.textContent=text;el.hidden=false;clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.hidden=true,4000)}
function card(d,grade=d.grade,back=false,{practice=false,rarity='N',preview=false}={}){grade=d.grade;let el=document.createElement('article');el.className='card '+grade+' rarity-'+rarity;el.dataset.rarity=rarity;el.tabIndex=practice?-1:0;if(!practice){el.setAttribute('role','button');el.setAttribute('aria-label',d.word+'，点击翻面查看释义')}
 function render(){el.classList.toggle('back',back);el.innerHTML=`<div class="holo-layer" aria-hidden="true"></div><div class="holo-grain" aria-hidden="true"></div><div class="card-top"><span>${types[d.type]}</span><b>${practice?'学习 '+grade:rarity}</b></div>${back?`<div class="meaning">${d.meaning}</div><div class="rating-note">${d.frequency} · 拼写${d.difficulty}<br>学习等级 ${grade} · ${WordLearning.label(state.learning[d.id])}</div>`:`<div class="art">${art(d)}</div>`}<div class="word"><span>${d.word}</span><button class="sound word-sound" aria-label="朗读单词 ${d.word}">♪</button></div><div class="phonetic">/${d.ipa}/ · 学习 ${grade}</div><div class="sentence"><div class="sentence-label">EXAMPLE <button class="sentence-sound" aria-label="朗读例句 ${d.example}">♪ 朗读</button></div><p>${d.example}</p></div>${d.type==='expert'?`<div class="root-note"><b>${expertInfo(d.word).parts}</b><span>${expertInfo(d.word).family.cue}</span></div>`:''}<div class="card-bottom"><span>NO. ${String(d.id+1).padStart(3,'0')} / ${data.length}</span><span>${practice?'练习卡':preview?'预览 · 不计入收藏':(back?'点击看正面':'点击翻面')+' · '+rarity+' ×'+(state.variants[d.id+'-'+rarity]||0)}</span></div>`;el.querySelector('.word-sound').onclick=e=>{e.stopPropagation();say(d.word)};el.querySelector('.sentence-sound').onclick=e=>{e.stopPropagation();say(d.example)}}
 if(!practice){el.onclick=()=>{back=!back;render()};el.onkeydown=e=>{if(e.target===el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();el.click()}}}render();return el}
function drawCards(pool=packPool()){
const eligible=pool.filter(d=>d.grade!=='C'),reserved=shuffled(eligible.length?eligible:pool)[0];
return [...shuffled(pool.filter(d=>d.id!==reserved.id)).slice(0,4),reserved].map(d=>({d,r:packEngine.rarity()}));
}
let revealedCount=0;
function revealNext(){
 if(revealedCount>=current.length)return;
 const grid=$('#revealed'),el=grid.children[revealedCount],rarity=current[revealedCount].r;
 if(!el)return;
 for(const item of grid.children)item.classList.remove('latest-reveal');
 el.hidden=false;el.classList.add('arrive','latest-reveal');revealedCount++;
 const back=$('#reveal-back');if(back)back.hidden=true;
 $('#reveal-progress').textContent=`已揭开 ${revealedCount} / ${current.length} 张`;
 $('#reveal-next').hidden=revealedCount===current.length;$('#reveal-all').hidden=revealedCount===current.length;
 $('#revealed').classList.toggle('card-fan',revealedCount===current.length);
 $('#revealed').classList.toggle('sequential',revealedCount<current.length);
 if(revealedCount===current.length)$('#done').focus({preventScroll:true});
 try{sounds.card(rarity)}catch{/* Optional audio must not block revealing cards. */}
}
function revealAll(){while(revealedCount<current.length){const before=revealedCount;revealNext();if(revealedCount===before)break}}
async function openPack(){
 if(busy||$('#reveal').open)return;
 if(selectedPack.id==='expert'&&!expertUnlocked()){showToast('先发现 20 个不同基础单词，即可解锁词根实验室。');return}
 sounds.unlock();if(credits()<=0){showToast('今天的免费次数用完了，答对一道题就能再拆一包。');setView('learn');return}
 busy=true;$('#open').disabled=true;const openingPack=selectedPack;current=drawCards();
 if(state.daily.remaining>0)state.daily.remaining--;else state.bonus--;
 // Award and consume together before animation: reloads cannot lose a paid-for pack.
 let fresh=0;for(const c of current){const k=c.d.id+'-'+c.d.grade,v=c.d.id+'-'+c.r;if(!state.cards[k])fresh++;state.cards[k]=(state.cards[k]||0)+1;state.variants[v]=(state.variants[v]||0)+1}
 state.packs++;save();try{sounds.tear(1)}catch{/* Continue without sound. */}$('#pack').classList.add('opening');
 await new Promise(r=>setTimeout(r,matchMediaSafe()?0:800));
 $('#revealed').innerHTML='';$('#revealed').className='grid sequential';revealedCount=0;
 current.forEach((c,i)=>{const el=card(c.d,c.d.grade,false,{rarity:c.r});el.hidden=true;el.style.setProperty('--fan-index',i);$('#revealed').append(el)});
 let controls=$('#reveal-controls');if(!controls){controls=document.createElement('div');controls.id='reveal-controls';controls.innerHTML='<p id="reveal-progress" aria-live="polite"></p><button class="primary" id="reveal-next">揭开下一张</button><button class="text" id="reveal-all">全部揭开</button>';$('#revealed').before(controls)}
 $('#reveal-next').onclick=revealNext;$('#reveal-all').onclick=revealAll;$('#reveal-next').hidden=false;$('#reveal-all').hidden=false;
 let back=$('#reveal-back');if(!back){back=document.createElement('button');back.id='reveal-back';back.type='button';back.innerHTML='<span>WORDLINGS / 5 CARDS</span><strong>点击揭开卡片</strong>';$('#revealed').before(back)}back.hidden=false;back.onclick=revealNext;
 $('#reveal-progress').textContent='5 张卡已收入收藏 · 点击逐张揭开';$('#done').textContent='完成 · 已自动保存';$('#reveal .hint').textContent='逐张揭开或全部展开；关闭窗口也会保留整包收藏。卡片可翻面、朗读。';
 $('#reveal-title').textContent=`${openingPack.name} · ${fresh} 个新单词 · 剩余 ${credits()} 次`;
 $('#reveal').showModal();$('#reveal-next').focus();$('#pack').classList.remove('opening');if(typeof resetTear==='function')resetTear();$('#open').disabled=false;busy=false;
}
function matchMediaSafe(){return typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches}
let galleryLimit=24;
function gallery(reset=true){
 if(reset!==false)galleryLimit=24;
 const term=$('#search').value.trim().toLowerCase(),rarity=$('#filter').value,category=$('#category')?.value||'all';
 const owned=data.filter(d=>state.cards[d.id+'-'+d.grade]);
 $('#collection-info').textContent=`已发现 ${owned.length} / ${data.length} 个单词 · ${Object.keys(state.variants).length} 种收藏卡 · 累计拆开 ${state.packs} 包`;
 $('#gallery').innerHTML='';const matches=[];
 for(const d of owned)for(const r of rarityNames){if(state.variants[d.id+'-'+r]&&(rarity==='all'||rarity===r)&&(category==='all'||category===d.type)&&(d.word.includes(term)||d.meaning.includes(term)))matches.push({d,r})}
 for(const {d,r} of matches.slice(0,galleryLimit))$('#gallery').append(card(d,d.grade,false,{rarity:r}));
 const more=$('#load-more');if(more){more.hidden=matches.length<=galleryLimit;more.textContent=`加载更多 · 已显示 ${Math.min(galleryLimit,matches.length)} / ${matches.length}`;more.onclick=()=>{galleryLimit+=24;gallery(false)}}
 if(!matches.length)$('#gallery').innerHTML='<div class="empty">还没有找到卡片。拆开一个主题卡包，或换一个筛选条件吧。</div>';
}
let quizMode='choice',quizScope='all',question=null,locked=false;
function learningSummary(){const records=Object.values(state.learning);return {review:records.filter(r=>r.review).length,mastered:records.filter(r=>r.streak>=3&&!r.review).length}}
function quizToolbar(){const stats=learningSummary();return `<div class="quiz-tabs" role="group" aria-label="练习范围"><button id="practice-all" aria-pressed="${quizScope==='all'}">日常练习</button><button id="practice-review" aria-pressed="${quizScope==='review'}">错题复习 · ${stats.review}</button></div><p class="learning-summary">已巩固 ${stats.mastered} 词 · 待复习 ${stats.review} 词</p><p class="learning-rule">同词连续答对 2 次移出错题，3 次标记已巩固；答错重新复习。</p>`}
function bindQuizScope(){$('#practice-all').onclick=()=>{quizScope='all';quiz()};$('#practice-review').onclick=()=>{quizScope='review';quiz()}}
function quiz(){locked=false;
 const owned=data.filter(d=>state.cards[d.id+'-'+d.grade]),normal=owned.length>=4?owned:data.filter(d=>d.grade==='C');
 let pool=quizScope==='review'?data.filter(d=>state.learning[d.id]?.review):normal;
 if(!pool.length){question=null;$('#quiz').innerHTML=quizToolbar()+'<div class="review-empty"><h2>当前没有待复习的错题</h2><p>答错的单词会加入这里，连续答对两次后移出。去日常练习，继续积累吧。</p></div>';bindQuizScope();return}
 if(pool.length>1&&question)pool=pool.filter(d=>d.id!==question.d.id);
 const d=pool[Math.floor(Math.random()*pool.length)];question={d,token:Symbol()};const spelling=quizMode==='spelling';$('#quiz').innerHTML=quizToolbar()+`<div class="quiz-tabs"><button id="choice-mode" class="${!spelling?'active':''}">选择题</button><button id="spelling-mode" class="${spelling?'active':''}">拼写题</button></div><p>答对一题，奖励 1 次抽包 · 累计答对 ${state.score} 题</p><div id="qcard"></div>${spelling?'<form id="spelling-form"><label for="spelling-answer">根据中文写出英文单词</label><input id="spelling-answer" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="输入英文单词"><button class="primary" type="submit">检查答案</button></form>':'<div class="answers"></div>'}<p id="feedback" aria-live="polite">${spelling?'记住拼写，也就离新卡包近了一步。':'这个单词是什么意思？'}</p><button class="primary" id="next" hidden>下一题</button>`;
 bindQuizScope();$('#choice-mode').onclick=()=>{quizMode='choice';quiz()};$('#spelling-mode').onclick=()=>{quizMode='spelling';quiz()};
 if(spelling){$('#qcard').innerHTML=`<div class="spelling-prompt"><span>WRITE THE WORD</span><h2>${d.meaning}</h2><div class="spelling-art" aria-hidden="true">${art(d)}</div><small>${d.word.length} 个字母 · ${types[d.type]}</small></div>`;$('#spelling-form').onsubmit=e=>{e.preventDefault();const answer=$('#spelling-answer').value.trim().toLowerCase();if(!answer){showToast('先输入你的答案吧。');return}answerQuestion(answer===d.word)}}else{$('#qcard').append(card(d,d.grade,false,{practice:true}));const alternatives=shuffled(data.filter(x=>x.id!==d.id&&x.meaning!==d.meaning)).slice(0,3);for(const option of shuffled([d,...alternatives])){const b=document.createElement('button');b.textContent=option.meaning;b.dataset.answer=option.id;b.onclick=()=>answerQuestion(option.id===d.id,b);$('.answers').append(b)}}
 $('#next').onclick=quiz;
}
function answerQuestion(right,button){if(locked||!question)return;locked=true;const d=question.d;WordLearning.record(state.learning,d.id,right,quizMode);if(right){state.score++;state.bonus++;sounds.correct()}else sounds.wrong();save();const stats=learningSummary();$('.learning-summary').textContent=`已巩固 ${stats.mastered} 词 · 待复习 ${stats.review} 词`;$('#practice-review').textContent='错题复习 · '+stats.review;document.querySelectorAll('[data-answer]').forEach(b=>{b.disabled=true;if(Number(b.dataset.answer)===d.id)b.classList.add('correct')});if(button&&!right)button.classList.add('wrong');if($('#spelling-answer')){$('#spelling-answer').disabled=true;$('#spelling-form button').disabled=true}$('#feedback').textContent=(right?'答对了！抽包次数 +1。 ':'再记一次： ')+d.word+' · '+d.meaning+' · '+WordLearning.label(state.learning[d.id])+(state.learning[d.id].review?'（连续答对两次移出错题）':'');$('#next').hidden=false;const retry=$('#return-packs');if(retry)retry.remove();const go=document.createElement('button');go.id='return-packs';go.className='text';go.textContent=`去拆卡包 · 剩余 ${credits()} 次`;go.onclick=()=>setView('packs');$('#quiz').append(go)}
function setView(view){document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==view);document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));if(view==='collection')gallery();if(view==='learn')quiz();updateHUD()}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));$('#search').oninput=gallery;$('#filter').onchange=gallery;$('#open').onclick=openPack;$('#done').onclick=$('#close').onclick=()=>$('#reveal').close();$('#odds').onclick=()=>$('#prob').showModal();save();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)save()});

