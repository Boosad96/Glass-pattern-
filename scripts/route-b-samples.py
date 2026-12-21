"""Make seven harmless test archives from public watermarked previews only."""
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
out = root / '.preview-fixture' / 'test'
out.mkdir(parents=True, exist_ok=True)
panels = [p['id'] for p in json.loads((root / 'src/data/premium.json').read_text())]
sets = {panel: [panel] for panel in panels}
sets['collection'] = ['hummingbird', 'peacock', 'lotus-koi', 'butterfly-garden']
sets['bundle'] = panels
for sku, members in sets.items():
    with ZipFile(out / f'{sku}.zip', 'w', ZIP_DEFLATED) as archive:
        archive.writestr('TEST-ONLY.txt', 'Test checkout. Watermarked samples only.\n')
        for member in members:
            image = root / 'public/premium-art' / f'{member}.webp'
            archive.write(image, image.name)
    print(f'test/{sku}.zip', len(members), 'previews')
