const fs=require('fs'),path=require('path'),cp=require('child_process');
const deps=process.env.COMPAT_DEPS||path.join(__dirname,'../../node_modules');
const acorn=require(path.join(deps,'acorn')),esbuild=require(path.join(deps,'esbuild'));
const repo=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),pkg=path.join(out,'package');
fs.mkdirSync(pkg,{recursive:true});
const original=fs.readFileSync(path.join(repo,'public/play/apocalypse30/index.html'),'utf8');
const parts=original.split(/<script>|<\/script>/);
if(parts.length!==3)throw Error('Unexpected game HTML');
let js=parts[1].replace('news2().at(-1).body','news2().slice(-1)[0].body');
function swap(a,b){if(!js.includes(a))throw Error('missing '+a);js=js.replace(a,b);}
swap('function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}','function save(){const data=JSON.stringify(S);try{localStorage.setItem(KEY,data)}catch(e){}window.ApocXhs.write(data)}');
swap('localStorage.removeItem(KEY)}catch(e){}S=null;','localStorage.removeItem(KEY)}catch(e){}window.ApocXhs.write("");S=null;');
swap('S=load();render();',`const baseRenderXhs=render;
render=function(){baseRenderXhs();window.ApocXhs.add($('app'),S,()=>{
 openSheet('<h2>我的生存战报</h2><img id="apoc-xhs-poster" alt="游戏当前生存战报"><div id="apoc-xhs-panel"></div><button class="secondary" onclick="closeSheet()">返回</button>');
 return $('modal');
});};
window.ApocXhs.load(load).then(state=>{S=state;render();});`);
const result=esbuild.transformSync(js,{target:['es2017','chrome61'],charset:'utf8',legalComments:'inline'}).code;
if(/\.at\(/.test(result))throw Error('unsupported at');
const scripts={'game.js':result,'adapter.js':fs.readFileSync(path.join(__dirname,'adapter.js'),'utf8')};
for(const n of ['gamevado-xhs-ops.js','gamevado-xhs-panel.js','feature-video/video.js'])scripts[path.basename(n)]=fs.readFileSync(path.join(__dirname,'../../',n),'utf8');
for(const [n,s] of Object.entries(scripts)){acorn.parse(s,{ecmaVersion:2017});fs.writeFileSync(path.join(pkg,n),s);}
const css=`#app{min-height:100vh;padding-top:14px}.sheet{max-height:88vh}.footer{padding-bottom:12px}.apoc-xhs-row{margin:18px 0;text-align:center}.apoc-xhs-row small{display:block;margin:6px}.overlay{top:0;right:0;bottom:0;left:0} #apoc-xhs-poster{display:block;max-width:180px;max-height:270px;width:auto;margin:0 auto 10px;border-radius:8px}#apoc-xhs-panel button{background:#364a41;border:1px solid #7b9272;border-radius:8px;min-height:44px;margin:4px;padding:7px 9px}#apoc-xhs-panel label{display:block;margin:8px 0}#apoc-xhs-panel textarea{display:block;width:100%;min-height:52px}.room:before,.citymap3:before{content:"";display:none}@supports not (aspect-ratio:1){.room{height:250px}.citymap3{height:340px}}@supports(padding-top:env(safe-area-inset-top)){#app{padding-top:calc(14px + env(safe-area-inset-top))}}`;
const html=parts[0].replace('</head>','<style>'+css+'</style></head>')+
 ['gamevado-xhs-ops.js','gamevado-xhs-panel.js','video.js','adapter.js','game.js'].map(n=>'<script src="./'+n+'"></script>').join('')+parts[2];
fs.writeFileSync(path.join(pkg,'index.html'),html);
cp.execFileSync('zip',['-q',path.join(out,'apocalypse30-xhs-v0.5-ops.zip'),...Object.keys(scripts),'index.html'],{cwd:pkg});
