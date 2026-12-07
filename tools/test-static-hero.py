"""Verify the static hero, neon accessibility and absence of a hero WebGL scene."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
html = (root/'index.html').read_text(encoding='utf-8')
hero = html.split('<section class="hero"',1)[1].split('</section>',1)[0]
css = (root/'css/hero.css').read_text(encoding='utf-8')
scene = (root/'js/scene3d.js').read_text(encoding='utf-8')
assert '<canvas' not in hero and 'hero-canvas' not in scene
assert 'assets/images/hero-neon.jpg' in hero
assert 'hero-neon-overlay' in hero and hero.count('class="neon-flicker') == 3
assert 'mix-blend-mode:screen' in css
assert 'prefers-reduced-motion:reduce' in css and 'animation:none;opacity:.65' in css
assert not re.search(r'(?:animation|filter):[^;{}]*titan-neon', css.split('.hero-photo img',1)[1].split('}',1)[0])
assert "createScene(document.querySelector('#story-canvas'))" in scene
image = root/'assets/images/hero-neon.jpg'
assert image.read_bytes().startswith(b'\xff\xd8') and image.stat().st_size < 350_000
preview = (root/'preview.html').read_text(encoding='utf-8')
assert 'src="assets/images/hero-neon.jpg"' in preview
assert 'id="hero-canvas"' not in preview
print('PASS: static local image under 350 KB; three neon glow layers; reduced motion; no hero canvas; story preserved.')
