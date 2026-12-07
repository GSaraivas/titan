"""Dependency-free integrity checks for the distributable static site."""
from pathlib import Path
from html.parser import HTMLParser
import json
import struct
import subprocess
import re

root = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.links, self.controls, self.images = [], [], [], []
        self.h1 = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            self.ids.append(a['id'])
        for attr in ['href', 'src']:
            if a.get(attr):
                self.links.append(a[attr])
        if 'aria-controls' in a:
            self.controls.append(a['aria-controls'])
        if 'aria-labelledby' in a:
            self.controls.extend(a['aria-labelledby'].split())
        if tag == 'img':
            self.images.append(a)
        if tag == 'h1':
            self.h1 += 1


page = Page()
page.feed((root / 'index.html').read_text(encoding='utf-8'))
assert page.h1 == 1, 'Exactly one H1 is required'
assert len(page.ids) == len(set(page.ids)), 'Duplicate IDs'
for value in page.links:
    if value.startswith('#'):
        assert value[1:] in page.ids, f'Missing anchor: {value}'
    elif not re.match(r'^(https?:|data:)', value):
        assert (root / value.split('#')[0]).is_file(), f'Missing resource: {value}'
for value in page.controls:
    assert value in page.ids, f'Missing controlled element: {value}'
for image in page.images:
    assert 'alt' in image, 'Missing image alternative'
    assert 'width' in image and 'height' in image or image.get('src','').endswith('.svg'), 'Missing image dimensions'
assert len(page.images) >= 17
for file in (root / 'js').glob('*.js'):
    subprocess.run(['node', '--check', str(file)], check=True)

blob = (root / 'assets/models/titan-dumbbell.glb').read_bytes()
magic, version, length = struct.unpack_from('<III', blob)
assert magic == 0x46546C67 and version == 2 and length == len(blob)
chunk_len, chunk_type = struct.unpack_from('<II', blob, 12)
assert chunk_type == 0x4E4F534A
gltf = json.loads(blob[20:20+chunk_len])
binary_len, binary_type = struct.unpack_from('<II', blob, 20+chunk_len)
assert binary_type == 0x004E4942
for view in gltf['bufferViews']:
    assert view.get('byteOffset',0) + view['byteLength'] <= binary_len
for node in gltf['nodes']:
    assert node['mesh'] < len(gltf['meshes'])
assert len(blob) < 100_000, 'Keep the original model below 100 KB'

preview = (root / 'preview.html').read_text(encoding='utf-8')
inline = re.findall(r'<script type="module">(.*?)</script>', preview, re.S)
assert len(inline) == 1
temp = root / 'work' / 'preview-check.mjs'
temp.parent.mkdir(exist_ok=True)
temp.write_text(inline[0], encoding='utf-8')
subprocess.run(['node', '--check', str(temp)], check=True)
assert 'src="js/main.js"' not in preview
assert 'function getBarbellState' in preview
assert 'story-weight-value' in preview
print(f'PASS: {len(page.ids)} unique IDs; anchors/resources/ARIA/image dimensions; {len(list((root / "js").glob("*.js")))} JS modules; inline preview; archived GLB {len(blob):,} bytes.')
