from pathlib import Path
import sys,re,shutil,zipfile
if len(sys.argv)!=3: raise SystemExit('build.py GAMEVADO_ROOT OUTPUT_ROOT')
source=Path(sys.argv[1]).resolve()/'public/play/neon-rain/mobile'
root=Path(__file__).resolve().parent
out=Path(sys.argv[2]).resolve()
package=out/'package'
if package.exists(): raise SystemExit('Use a fresh output directory.')
shutil.copytree(source,package)
for src in [root/'neon-ops.js',root/'neon-ops.css',root.parent.parent/'gamevado-xhs-ops.js',root.parent.parent/'gamevado-xhs-panel.js',root.parent.parent/'feature-video/video.js']:
    shutil.copy2(src,package/src.name)
p=package/'index.html'
html=p.read_text(encoding='utf8')
for before,after in [
    ('</head>','<link rel="stylesheet" href="./neon-ops.css"></head>'),
    ('</button><button id="continue"', '</button><button id="neon-ops-complete" class="secondary" hidden>晒战绩</button><button id="continue"'),
    ('<button id="close-mobile-options">','<div id="neon-ops" hidden></div><button id="close-mobile-options">'),
    ('</body>','<script src="./gamevado-xhs-ops.js"></script><script src="./gamevado-xhs-panel.js"></script><script src="./video.js"></script><script src="./neon-ops.js"></script></body>')]:
    if html.count(before)!=1: raise ValueError(before)
    html=html.replace(before,after)
assert not re.search(r'(?:src|href)=[\x22\x27](?:https?:)?//',html)
p.write_text(html,encoding='utf8')
with zipfile.ZipFile(out/'neon-rain-xhs-ops-preview.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for item in sorted(package.rglob('*')):
        if item.is_file(): z.write(item,item.relative_to(package).as_posix())
