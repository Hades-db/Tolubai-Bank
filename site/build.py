"""Собирает сайт и страницу показа в отдельные файлы, которые открываются без сервера: python3 site/build.py"""
import base64, re
from pathlib import Path
d = Path(__file__).parent
mime = {'.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2'}
def data(m):
    p = d / m.group(0)
    return f'data:{mime[p.suffix]};base64,{base64.b64encode(p.read_bytes()).decode()}'
inline = lambda s: re.sub(r'assets/[\w-]+\.(?:png|svg|jpg|woff2)', data, s)
for page, out in (('index.html', 'preview.html'), ('index.html', 'preview-b.html'), ('pokaz.html', 'pokaz-preview.html')):
    h = (d / page).read_text('utf-8')
    if out == 'preview-b.html':  # второй вариант оформления
        h = h.replace('<html lang="ru">', '<html lang="ru" class="tb">').replace('</head>', '<link rel="stylesheet" href="style-b.css">\n<script>var THEME = \'b\';</script>\n</head>')
    h = inline(h)
    h = re.sub(r'<link rel="stylesheet" href="([\w-]+\.css)">', lambda m: '<style>' + inline((d / m.group(1)).read_text('utf-8')) + '</style>', h)
    h = re.sub(r'<script src="([\w-]+\.js)"></script>', lambda m: '<script>' + inline((d / m.group(1)).read_text('utf-8')) + '</script>', h)
    (d / out).write_text(h, 'utf-8')
