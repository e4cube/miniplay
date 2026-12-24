const fs=require('node:fs');
const path=require('node:path');
const deps=process.env.COMPAT_DEPS||path.resolve(__dirname,'../../node_modules');
const esbuild=require(path.join(deps,'esbuild')),acorn=require(path.join(deps,'acorn'));
for(const f of ['engine','map','ui','xhs']){
 const p='package/'+f+'.js';let s=fs.readFileSync(p,'utf8');
 if(f==='engine')s=s.replace(')(globalThis,()=>{',')((typeof window==="object"?window:this),()=>{')
 .replace('const W=','const fromEntries=pairs=>pairs.reduce((out,pair)=>{out[pair[0]]=pair[1];return out;},{});\nconst hasOwn=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);\nconst W=')
 .replace(/Object\.fromEntries/g,'fromEntries').replace(/Object\.hasOwn/g,'hasOwn');
 if(f==='map')s=s.replace(/include\.flatMap\(([^;]+)\);/,'[].concat(...include.map($1));');
 if(f==='xhs')s=s.replace('.finally(()=>clearTimeout(timer))','.then(v=>{clearTimeout(timer);return v;},err=>{clearTimeout(timer);throw err;})');
 const output=esbuild.transformSync(s,{target:['es2017','chrome61'],charset:'utf8',loader:'js'}).code;
 acorn.parse(output,{ecmaVersion:2017,sourceType:'script'});
 if (/\bglobalThis\b|Object\.(fromEntries|hasOwn)|\.(flatMap|finally)\(/.test(output)) throw Error('unsupported runtime '+f);
 fs.writeFileSync(p,output);
}
const p='package/index.html';
let html=fs.readFileSync(p,'utf8').replace('font-size:clamp(29px','font-size:32px;font-size:clamp(29px')
 .replace('font-size:clamp(14px','font-size:16px;font-size:clamp(14px')
 .replace('width:min(92vw,460px)','width:92vw;max-width:460px;width:min(92vw,460px)')
 .replace('body{padding-top:var(--xhs-top,env(safe-area-inset-top,0px))}','body{padding-top:var(--xhs-top,0px)}@supports(padding-top:env(safe-area-inset-top)){body{padding-top:var(--xhs-top,env(safe-area-inset-top))}}');
fs.writeFileSync(p,html);
