#!/usr/bin/env python3
"""Собирает index.html из src/head.html + src/core.js + src/app.js."""
from pathlib import Path

root = Path(__file__).parent
head = (root / 'src/head.html').read_text(encoding='utf-8')
core = (root / 'src/core.js').read_text(encoding='utf-8')
app = (root / 'src/app.js').read_text(encoding='utf-8')

html = (
    head.rstrip('\n') + '\n\n'
    + '<script id="core">\n' + core.rstrip('\n') + '\n</script>\n\n'
    + '<script>\n' + app.rstrip('\n') + '\n</script>\n'
    + '</body>\n</html>\n'
)
(root / 'index.html').write_text(html, encoding='utf-8')
print(f'index.html: {len(html.encode()) // 1024} KB')
