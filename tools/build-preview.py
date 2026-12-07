"""Create a direct-open preview from the modular production source. No dependencies."""
from pathlib import Path
import base64
import re

root = Path(__file__).resolve().parents[1]
html = (root / 'index.html').read_text(encoding='utf-8')
for name in ['styles', 'animations', 'responsive', 'hero', 'refinements']:
    css = (root / 'css' / f'{name}.css').read_text(encoding='utf-8')
    html = html.replace(f'<link rel="stylesheet" href="css/{name}.css">', f'<style>{css}</style>')

scene = (root / 'js' / 'scene3d.js').read_text(encoding='utf-8')
state_source = (root / 'js' / 'barbell-state.js').read_text(encoding='utf-8')
state_url = 'data:text/javascript;base64,' + base64.b64encode(state_source.encode()).decode()
scene = scene.replace("'./barbell-state.js'", "'" + state_url + "'")
scene_url = 'data:text/javascript;base64,' + base64.b64encode(scene.encode()).decode()
sources = []
for name in ['config', 'barbell-state', 'scroll', 'animations', 'main']:
    source = (root / 'js' / f'{name}.js').read_text(encoding='utf-8')
    source = re.sub(r'^import .*?;\s*$', '', source, flags=re.MULTILINE)
    source = re.sub(r'\bexport ', '', source)
    if name == 'main':
        source = source.replace("import('./scene3d.js')", f"import('{scene_url}')")
    sources.append(source)
html = html.replace('<script type="module" src="js/main.js"></script>', '<script type="module">\n' + '\n'.join(sources) + '\n</script>')
html = html.replace('<title>TITAN PERFORMANCE — Supere seus limites</title>', '<title>TITAN PERFORMANCE — Prévia</title>')
(root / 'preview.html').write_text(html, encoding='utf-8')
print('preview.html generated from production sources')
