"""Собирает сайт в один файл preview.html, который открывается без сервера: python3 site/build.py"""
import base64, re
from pathlib import Path
d = Path(__file__).parent
mime = {'.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2'}
def data(m):
    p = d / m.group(0)
    return f'data:{mime[p.suffix]};base64,{base64.b64encode(p.read_bytes()).decode()}'
inline = lambda s: re.sub(r'assets/[\w-]+\.(?:png|svg|woff2)', data, s)
h = inline((d / 'index.html').read_text('utf-8'))
h = h.replace('<link rel="stylesheet" href="styles.css">', '<style>' + inline((d / 'styles.css').read_text('utf-8')) + '</style>')
for f in ('data.js', 'en.js', 'app.js'):
    h = h.replace(f'<script src="{f}"></script>', '<script>' + inline((d / f).read_text('utf-8')) + '</script>')
(d / 'preview.html').write_text(h, 'utf-8')
