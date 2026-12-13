// Collectible rarity is independent of vocabulary difficulty.
class CardPackEngine {
 constructor(config={}){this.config={size:5,probabilities:{N:60,R:25,SR:10,SSR:4,UR:.9,LR:.1},...config};if(!Number.isInteger(this.config.size)||this.config.size<1)throw Error('Pack size must be a positive integer');if(!this.config.probabilities||Object.keys(this.config.probabilities).some(r=>!['N','R','SR','SSR','UR','LR'].includes(r)))throw Error('Unknown collectible rarity');const values=Object.values(this.config.probabilities);if(values.some(v=>!Number.isFinite(v)||v<0)||Math.abs(values.reduce((a,b)=>a+b,0)-100)>.000001)throw Error('Rarity probabilities must total 100');}
 rarity(random=Math.random){let p=random()*100;for(const [grade,weight] of Object.entries(this.config.probabilities)){p-=weight;if(p<0)return grade}return Object.keys(this.config.probabilities).at(-1)}
 open(pool,random=Math.random){if(pool.length<this.config.size)throw Error('Not enough unique words');const available=[...pool],cards=[];for(let i=0;i<this.config.size;i++){const index=Math.floor(random()*available.length);cards.push({word:available.splice(index,1)[0],rarity:this.rarity(random)})}return cards}
}
class TearProgress {
 constructor({length=180,resistance=.8}={}){this.length=length;this.resistance=resistance;this.progress=0;this.offset=0;this.detached=false;this.dragging=false;}
 begin(x){if(this.detached)return;this.start=x;this.anchor=this.progress;this.dragging=true}
 move(x){if(!this.dragging)return this.progress;this.progress=Math.max(this.progress,Math.min(1,this.anchor+(x-this.start)/this.length));this.offset=(x-this.start)*this.resistance;if(this.progress>=1){this.detached=true;this.dragging=false}return this.progress}
 release(){this.dragging=false;this.offset=0;return this.progress}
 edge(segments=64){return Array.from({length:segments+1},(_,i)=>({x:i/segments,y:.5+Math.sin(i*2.31)*.13+Math.sin(i*5.19)*.07}))}
}
if(typeof module!=='undefined')module.exports={CardPackEngine,TearProgress};
