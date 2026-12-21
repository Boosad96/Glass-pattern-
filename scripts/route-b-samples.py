"""Generate deterministic, watermarked fixtures for the test Worker only."""
import base64
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
out = root / '.preview-fixture' / 'test'
out.mkdir(parents=True, exist_ok=True)
panels = [p['id'] for p in json.loads((root / 'src/data/premium.json').read_text())]
sets = {panel: [panel] for panel in panels}
sets['collection'] = ['hummingbird', 'peacock', 'lotus-koi', 'butterfly-garden']
sets['bundle'] = panels
samples = {}
for sku, members in sets.items():
    path = out / f'{sku}.zip'
    with ZipFile(path, 'w') as archive:
        archive.writestr(ZipInfo('TEST-ONLY.txt'), 'Test checkout. Watermarked samples only.\n')
        for member in members:
            image = root / 'public/premium-art' / f'{member}.webp'
            archive.writestr(ZipInfo(image.name), image.read_bytes())
    raw = path.read_bytes()
    samples[sku] = dict(revision=hashlib.sha256(raw).hexdigest(), bytes=len(raw),
                        parts=[base64.b64encode(raw[i:i+49152]).decode('ascii')
                               for i in range(0, len(raw), 49152)])
    print(sku, len(raw), 'bytes', len(samples[sku]['parts']), 'parts')
ddl = []
for file in ['0009_route_b.sql', '0010_route_b_archives.sql']:
    sql = (root / 'migrations' / file).read_text()
    sql = '\n'.join(line for line in sql.splitlines() if not line.startswith('--'))
    for statement in sql.split(';'):
        if statement.strip():
            assert statement.strip().startswith(('CREATE TABLE IF NOT EXISTS', 'CREATE INDEX IF NOT EXISTS'))
            ddl.append(statement.strip())
(out.parent / 'route-b.json').write_text(json.dumps(dict(samples=samples, ddl=ddl)))
