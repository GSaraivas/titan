"""Static CSS/markup regression checks. These do not replace browser layout tests."""
from pathlib import Path
import re

root=Path(__file__).resolve().parents[1]


def check_delimiters(source):
    source=re.sub(r'/\*.*?\*/','',source,flags=re.S)
    stack=[]
    quote=None
    escaped=False
    for char in source:
        if escaped:
            escaped=False
            continue
        if char=='\\':
            escaped=True
            continue
        if quote:
            if char==quote:quote=None
            continue
        if char in ['"',"'"]:
            quote=char
        elif char in '{([':
            stack.append(char)
        elif char in '})]':
            assert stack and stack.pop()=={'}':'{',')':'(',']':'['}[char]
    assert not stack and not quote


for file in (root/'css').glob('*.css'):
    check_delimiters(file.read_text(encoding='utf-8'))
html=(root/'index.html').read_text(encoding='utf-8')
styles=re.findall(r'<link rel="stylesheet" href="([^"]+)"',html)
assert styles[-1]=='css/refinements.css'
css=(root/'css/refinements.css').read_text(encoding='utf-8')
for token in ['--text-body:16px','min-inline-size:0','grid-template-columns:minmax(0,1fr)','white-space:nowrap','@media(max-width:1199px)']:
    assert token in css
assert 'aria-valuemax="80"' in html and 'aria-valuemax="180"' not in html
assert '(min-width: 1200px)' in (root/'js/main.js').read_text(encoding='utf-8')
assert "short:'(max-height:599px)'" in (root/'js/animations.js').read_text(encoding='utf-8')
preview=(root/'preview.html').read_text(encoding='utf-8')
assert '--text-body:16px' in preview and 'aria-valuemax="80"' in preview
print('PASS: CSS delimiters, final typography cascade, flexible grid rules, mobile navigation breakpoint, short-screen story and 80 kg meter.')
