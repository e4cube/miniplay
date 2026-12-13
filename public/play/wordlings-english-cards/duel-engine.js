// Content-neutral rules. English, history or another subject supplies card adapters.
class KnowledgeDuel {
 constructor({playerCards,opponentCards,rounds=3,health=60}){
  if(playerCards.length!==rounds||opponentCards.length!==rounds)throw Error('Each team needs one unique card per round');
  for(const team of [playerCards,opponentCards])if(new Set(team.map(c=>c.id)).size!==team.length)throw Error('Duplicate team cards');
  this.playerCards=playerCards;this.opponentCards=opponentCards;this.rounds=rounds;this.maxHealth=health;this.playerHP=health;this.opponentHP=health;this.used=[];this.history=[];this.phase='select';this.pending=null;this.result=null;
 }
 static link(a,b){if(!a||!b)return {bonus:0,label:'首发出战'};for(const kind of ['family','theme','era','region','event']){const shared=a.links?.find(x=>x.kind===kind&&b.links?.some(y=>y.kind===kind&&y.value===x.value));if(shared)return {bonus:kind==='family'||kind==='event'?8:4,label:shared.label||'关联连携'}}return {bonus:0,label:'独立出击'}}
 choose(id,stance='attack'){
  if(this.phase!=='select'||this.used.includes(id)||!['attack','guard'].includes(stance))return false;
  const own=this.playerCards.find(c=>c.id===id);if(!own)return false;const previous=this.history.at(-1)?.own;
  this.pending={own,enemy:this.opponentCards[this.history.length],stance,link:KnowledgeDuel.link(previous,own)};this.phase='question';return true;
 }
 answer(correct){if(this.phase!=='question')return false;this.pending.correct=correct===true;this.phase='ready';return true}
 resolve(){if(this.phase!=='ready')return null;const p=this.pending,rank={C:0,B:1,A:2,SSR:3}[p.own.grade]||0;
  const outgoing=p.correct?(p.stance==='attack'?20+rank*2+p.link.bonus:12+Math.floor(p.link.bonus/2)):0;
  const incoming=p.correct?(p.stance==='guard'?4:8):20;
  const heal=p.correct&&p.stance==='guard'?8:0;
  this.opponentHP=Math.max(0,this.opponentHP-outgoing);this.playerHP=Math.max(0,Math.min(this.maxHealth,this.playerHP+heal)-incoming);
  const turn={...p,outgoing,incoming,heal,number:this.history.length+1};this.history.push(turn);this.used.push(p.own.id);this.pending=null;
  if(!this.playerHP||!this.opponentHP||this.history.length>=this.rounds){this.result=this.playerHP>this.opponentHP?'win':this.playerHP<this.opponentHP?'loss':'draw';this.phase='finished'}else this.phase='select';return turn;
 }
}
function englishDuelCard(d){const info=d.type==='expert'?expertInfo(d.word):null;return {id:d.id,title:d.word,grade:d.grade,links:[...(info?[{kind:'family',value:info.family.stem,label:info.family.stem+' 词族连携'}]:[]),{kind:'theme',value:d.type,label:types[d.type]+' 主题连携'}],source:d}}
