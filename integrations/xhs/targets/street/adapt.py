from pathlib import Path
import sys, re
src=Path(sys.argv[1]);dst=Path('package');dst.mkdir(exist_ok=True)
for name in ('engine.js','map.js'): (dst/name).write_bytes((src/name).read_bytes())
s=(src/'index.html').read_text()
s=re.sub(r'<script src="(?:\./)?ui.js"></script>', '<script src="./xhs.js"></script><script src="./gamevado-xhs-ops.js"></script><script src="./gamevado-xhs-panel.js"></script><script src="./video.js"></script><script src="./ui.js"></script>',s)
s=re.sub(r'<script src="(engine|map).js"',r'<script src="./\1.js"',s)
s=s.replace('</style>', 'body{padding-top:var(--xhs-top,env(safe-area-inset-top,0px))}.xhs-action[hidden]{display:none!important} #dialog menu{flex-wrap:wrap} #ops [data-xhs-action]{min-height:42px;margin:4px;padding:6px 12px} #ops label,#ops textarea{display:block;width:100%}</style>')
(dst/'index.html').write_text(s)
s=(src/'ui.js').read_text().replace('(()=>{','(async()=>{',1)
a=s.index('const KEY=');b=s.index('let overview=',a)
s=s[:a]+"""const fmt=x=>'¥'+x.toLocaleString('zh-CN'),D=$('dialog'), B=E.B, X=window.StreetXhs;
const loaded=await X.load(E);
X.safeArea();
const ops=window.GameVadoXhsOps.create({authorName:"综艺大赏",fullscreen:true});
let s=loaded.state, storageStatus=loaded.status;
"""+s[b:]
s=s.replace("notice='',stored=true","notice=''")
s,n=re.subn(r'function save\(\)\{.*?\n',"""function save(){s.view=area;X.save(s,msg=>{storageStatus=msg;$('save').textContent=msg;});}
""",s,count=1);assert n==1
s,n=re.subn(r"\$\('save'\)\.textContent=.*?;tools\(", "$('save').textContent=storageStatus;tools(",s,count=1, flags=0);assert n==1
s=s.replace('save();render();let prev=', 'render();let prev=')
s=s.replace('这会覆盖此浏览器里的当前进度和经营报告。原 V0.1 存档不会被删除。','这会覆盖小红书中当前进度和经营报告。')
s=s.replace('GameVado  |  gamevado.com','街区日记 · 建设成果')
a=s.index(" $('shareProgress').onclick")
b=s.index("\n$('advance')",a)
start=s.index('  const q=E.stat(s),built=',a)
end=s.index("g.fillText('街区日记 · 建设成果',720,1340);",start)+len("g.fillText('街区日记 · 建设成果',720,1340);")
drawing=s[start:end]
s=s[:a]+""" $('shareProgress').onclick=()=>{
  open('<span class="section-label">建设成果 · 当前存档</span><h2>我的街区明信片</h2><p>先预览成果，再选择分享方式。</p><img id="poster" hidden alt="当前街区的全景建设成果海报" style="width:100%;border-radius:8px"><p id="shareStatus" aria-live="polite">正在生成海报…</p><div id="ops"></div><menu>'+closeBtn+'</menu>');
  try {
"""+drawing+"""
   const url=poster.toDataURL('image/png');if(!url.startsWith('data:image/png;'))throw Error('image unavailable');$('poster').src=url;$('poster').hidden=false;
   $('shareStatus').textContent='';
   const title='楼下那条街 · 我的街区', content='小镇第 '+s.day+' 天，开放 '+s.owned.length+' / 9 个片区，建了 '+built+' 处设施，有 '+q.people+' 户居民。';
   const manifest=$('ops');
   window.GameVadoXhsOps.mount(manifest,ops,{
    getSummary:()=>({title,content}),
    getImage:async()=>{await X.flush();return url;},
    getVideo:async()=>{
     await X.flush();
     const clip=await window.GameVadoStreetVideo.create({drawFrame:(ctx,p)=>{
      const w=ctx.canvas.width,h=ctx.canvas.height,z=1+p*.12;
      ctx.fillStyle='#fff3dc';ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#2b5040';ctx.textAlign='center';ctx.font='bold 18px sans-serif';ctx.fillText('我的街区 · 建设成果',w/2,45);
      ctx.save();ctx.beginPath();ctx.rect(0,88,w,w*2/3);ctx.clip();ctx.imageSmoothingEnabled=false;
      ctx.drawImage(street,-w*(z-1)/2,88-w*(z-1)/3,w*z,w*z*2/3);ctx.restore();
      ctx.font='13px sans-serif';ctx.fillText(content.split('，')[0],w/2,h-99);
      ctx.font='bold 19px sans-serif';ctx.fillText(built+' 处设施 / '+q.people+' 户居民',w/2,h-62);
      ctx.font='11px sans-serif';ctx.fillText('GAMEVADO',w/2,h-27);
     }});
     return {video:window.GameVadoStreetVideo.toDataUri(clip.bytes),cover:url};
    }
   }).then(group=>{if(!group&&manifest.isConnected)$('shareStatus').textContent='当前环境仅支持预览。可截屏留存。';})
   .catch(()=>{if(manifest.isConnected)$('shareStatus').textContent='互动暂不可用，海报仍可预览。';});

  } catch { $('shareStatus').textContent='海报没能生成，请关闭后再试。'; }
 };
"""+s[b:]
assert 'localStorage' not in s
(dst/'ui.js').write_text(s)
(dst/'xhs.js').write_bytes(Path('xhs.js').read_bytes())
