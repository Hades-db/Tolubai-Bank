"""Собирает сайт и страницу показа в отдельные файлы, которые открываются без сервера: python3 site/build.py"""
import base64, re
from pathlib import Path
d = Path(__file__).parent
mime = {'.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2'}
def data(m):
    p = d / m.group(0)
    return f'data:{mime[p.suffix]};base64,{base64.b64encode(p.read_bytes()).decode()}'
inline = lambda s: re.sub(r'assets/[\w-]+\.(?:png|svg|jpg|woff2)', data, s)
for page, out in (('index.html', 'preview.html'), ('index.html', 'preview-a.html'), ('index.html', 'preview-brand.html'), ('pokaz.html', 'pokaz-preview.html')):
    h = (d / page).read_text('utf-8')
    if out == 'preview-a.html':  # запасной стиль с горами
        h = h.replace(' class="tb"', '').replace('<link rel="stylesheet" href="style-b.css">\n<script>var THEME = \'b\';</script>\n', '')
    if out == 'preview-brand.html':  # новый бренд «Толу»
        h = h.replace('class="tb"', 'class="tb tc"').replace("THEME = 'b'", "THEME = 'c'").replace('<link rel="stylesheet" href="style-b.css">', '<link rel="stylesheet" href="style-b.css">\n<link rel="stylesheet" href="brand.css">').replace('assets/emblem.png', 'assets/tolu-icon.svg')
    h = inline(h)
    h = re.sub(r'<link rel="stylesheet" href="([\w-]+\.css)">', lambda m: '<style>' + inline((d / m.group(1)).read_text('utf-8')) + '</style>', h)
    h = re.sub(r'<script src="([\w-]+\.js)"></script>', lambda m: '<script>' + inline((d / m.group(1)).read_text('utf-8')) + '</script>', h)
    (d / out).write_text(h, 'utf-8')
