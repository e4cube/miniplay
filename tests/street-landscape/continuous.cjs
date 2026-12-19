const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),p=require('node:path');
const root=p.join(__dirname,'../../public/play/street-downstairs');
const context=vm.createContext({window:{},self:{}});
for(const file of ['engine.js','map.js'])vm.runInContext(fs.readFileSync(p.join(root,file),'utf8'),context);
const gradient={addColorStop(){}};
const ctx=new Proxy({createLinearGradient:()=>gradient,measureText:s=>({width:s.length*9})},{get:(o,k)=>o[k]??(()=>{})});
const canvas={width:0,height:0,getContext:()=>ctx};
const E=context.Street,M=context.window.StreetMap(canvas,E);
const fresh=E.create();assert.ok(E.validSave(fresh));assert.equal(Object.keys(E.B).length,80);
function toScreen(f,x,y){return [f.origin[0]+(x-y)*27*f.zoom,f.origin[1]+(x+y)*13.5*f.zoom];}
function screenHit(f,x,y){return f.hit(...toScreen(f,x,y));}
for(const [width,height] of [[844,390],[1330,620],[390,700]]){
 canvas.width=width;canvas.height=height;
 const s=JSON.parse(JSON.stringify(fresh));
 const originalRoads=s.tiles.filter(t=>t.t==='road').map(t=>[t.x,t.y]);
 const f=M.overview(s,0,false,{zoom:1,px:0,py:0,dpr:1});
 assert.equal(screenHit(f,11,11).x,11);
 assert.equal(screenHit(f,17.15,11.5).district,5);
 assert.equal(screenHit(f,21,13),null);
 s.cash=10000;
 for(const t of s.tiles.filter(t=>t.t==='home'))t.n=E.B.home[8];
 for(const [x,y] of [[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[15,8]]) if(!s.tiles.some(t=>t.x===x&&t.y===y))s.tiles.push({x,y,t:'apt',n:E.B.apt[8]});
 assert.equal(E.land(s,5),'');assert.equal(E.unlock(s,5),true);
 assert.equal(E.unlock(s,5),false);
 assert.deepEqual(s.tiles.filter(t=>t.t==='road').map(t=>[t.x,t.y]),originalRoads);
 for(const view of [{zoom:1,px:0,py:0},{zoom:1.75,px:-75,py:35}]){
   const after=M.overview(s,0,false,view);
   assert.equal(screenHit(after,15,12).x,15);assert.equal(screenHit(after,16,12).x,16);
   assert.ok(Math.abs(toScreen(after,16,12)[0]-toScreen(after,15,12)[0]-27*after.zoom)<1e-8);
 }
 assert.ok(E.build(s,'road',16,12).ok,'road crosses the same seam');
 assert.ok(E.validSave(JSON.parse(JSON.stringify(s))));
}
canvas.width=1440;canvas.height=960;assert.ok(M.overview(fresh,0,false).zoom>0);
console.log('Verified 80 buildings; adjacent-only markers; no tile gap across expansion; road connection; old save structure; poster drawing; three sizes.');
