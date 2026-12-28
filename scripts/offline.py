"""Build an offline review archive without personal account configuration."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
import re

root=Path(__file__).resolve().parents[1]
output=root.parent/'output'/'Z-Tour-55-offline.zip'
output.parent.mkdir(exist_ok=True)
dist=root/'dist'
guide=root/'docs'/'prototype'
assert (dist/'index.html').exists()
assert json.loads((dist/'map-config.json').read_text())=={'token':''}
files={p:'z-tour/'+p.relative_to(dist).as_posix() for p in dist.rglob('*') if p.is_file()}
for p in (guide/'demo').glob('*'):
    if p.suffix in ('.jpg','.pdf'):
        files[p]='demo/'+p.name
for doc in ['PHASES_55.md','EXPLORE.md','SKILLS_43.md','TRAVELER_STUDY.md','SIGHT_SOURCES.md','DISCOVERY.md','DEMO_GUIDE.md','DEMO_TESTS.md','PHASE_1.md','PLATFORM.md']:
    files[guide/doc]=doc
for data in ['roads/lines.json','itinerary/roads.json','journey/road.json','journey/lake.json','catalog/places.json']:
    files[root/'src'/data]='data/'+Path(data).name
files[root/'node_modules/mapbox-gl/LICENSE.txt']='Mapbox-GL-LICENSE.txt'
for file in files:
    assert file.is_file() and not file.is_symlink()
    assert not file.name.startswith('.env')
    assert not re.search(rb'(?:pk|sk)\.[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{12,}',file.read_bytes()),file.name
with ZipFile(output,'w',ZIP_DEFLATED) as z:
    for file,entry in files.items():
        z.write(file,entry)
    z.writestr('START.txt',"""Extract all files. In a terminal beside START.txt run
python3 -m http.server 4173 --bind 127.0.0.1
Open http://127.0.0.1:4173/z-tour/ in a web browser.
Open http://127.0.0.1:4173/z-tour/#explore for Explore Pakistan.
See EXPLORE.md, PLATFORM.md and DEMO_GUIDE.md. The archive has no Mapbox token.
Sample packages only. No booking or live availability.
""")
with ZipFile(output) as z:
    assert z.testzip() is None
    assert all(z.read(entry)==file.read_bytes() for file,entry in files.items())
print(output, len(files), 'files checked')
