from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(__file__).resolve().parents[1]
source = root / 'public/play/apocalypse30/index.html'
out = root / 'apocalypse30-taptap-v0.5.zip'
data = source.read_bytes()
assert b'function advanceSurvival5' in data
with ZipFile(out, 'w', ZIP_DEFLATED) as z:
    z.writestr('index.html', data)
with ZipFile(out) as z:
    assert z.namelist() == ['index.html']
    assert z.testzip() is None
print(out)
