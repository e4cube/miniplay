const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const deps=process.env.COMPAT_DEPS||path.resolve(__dirname,'../../node_modules');
const acorn=require(path.join(deps,'acorn')),esbuild=require(path.join(deps,'esbuild'));
const dir=__dirname;
const repo=path.resolve(process.argv[2]);
const dist=path.resolve(process.argv[3]);
const configs={
 rush:{slug:'fireline-rush',title:'火力突围',mark:'FIRELINE RUSH',mode:'rush',bg:'#162339',alt:'#192c46',accent:'#fe6465',light:'#d6f8d9'},
 climb:{slug:'block-summit',title:'方块登顶',mark:'BLOCK SUMMIT',mode:'climb',bg:'#222b49',alt:'#2a374e',accent:'#75c4a2',light:'#f9de94'}
};
for(const config of Object.values(configs)){
 const original=fs.readFileSync(path.join(repo,'public/play',config.slug,'index.html'),'utf8');
 const out=path.join(dist,config.slug);
 fs.mkdirSync(out,{recursive:true});
 const read=(p)=>fs.readFileSync(path.join(dir,p),'utf8');
 const js={
 'ops.js':read('../../gamevado-xhs-ops.js'),
 'panel.js':read('../../gamevado-xhs-panel.js'),
 'video.js':read('../../feature-video/video.js'),
 'config.js':'window.GV_XHS_GAME='+JSON.stringify(config)+';',
 'adapter.js':read('adapter.js')
 };
 let i=0;
 const html=original
  .replace(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g,(_,s)=>{const n='game-'+ ++i+'.js';js[n]=esbuild.transformSync(s,{target:['es2017','chrome61'],charset:'utf8'}).code;return '<script src="./'+n+'"></script>';})
  .replace(/\binset:\s*0\b/g,'top:0;right:0;bottom:0;left:0')
  .replace(/<\/head>/i,'<link rel="stylesheet" href="./adapter.css"></head>')
  .replace(/<\/body>/i,['ops.js','panel.js','video.js','config.js','adapter.js'].map(n=>'<script src="./'+n+'"></script>').join('')+'</body>');
 if(i!==1)throw Error('Expected single game script: '+config.slug);
 for(const [n,s] of Object.entries(js)){acorn.parse(s,{ecmaVersion:2017});fs.writeFileSync(path.join(out,n),s);}
 fs.writeFileSync(path.join(out,'adapter.css'),read('adapter.css'));
 fs.writeFileSync(path.join(out,'index.html'),html);
 const zip=path.join(dist,config.slug+'-xiaohongshu-v1.0.0.zip');
 if(fs.existsSync(zip))fs.unlinkSync(zip);
 cp.execFileSync('zip',['-q',zip,'index.html','adapter.css',...Object.keys(js)],{cwd:out});
 if(fs.statSync(zip).size>10*1024*1024)throw Error('Package exceeds size limit');
 console.log(config.slug,fs.statSync(zip).size+' bytes', 'ES2017 passed');
}
