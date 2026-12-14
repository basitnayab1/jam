"""Fetch the two licensed variable Latin web fonts used by this site."""
import re
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'dist/assets/fonts'
DEST.mkdir(parents=True, exist_ok=True)
URL = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400..700&family=Manrope:wght@400..800&display=swap'
def fetch(url):
    request = Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'})
    with urlopen(request, timeout=30) as response:
        return response.read()

css = fetch(URL).decode()
rules = []
for family, stem, weights in [('DM Sans', 'dm-sans', '400 700'), ('Manrope', 'manrope', '400 800')]:
    blocks = re.findall(r'/\* latin \*/\s*(@font-face\s*\{[^}]+\})', css)
    block = next(block for block in blocks if f"font-family: '{family}'" in block)
    source = re.search(r'url\((https://[^)]+)\)', block).group(1)
    font = fetch(source)
    if font[:4] != b'wOF2':
        raise ValueError('Expected a WOFF2 font')
    (DEST / f'{stem}-latin-variable.woff2').write_bytes(font)
    license_url = f'https://raw.githubusercontent.com/google/fonts/main/ofl/{stem.replace("-", "")}/OFL.txt'
    license_text = fetch(license_url)
    if b'SIL OPEN FONT LICENSE' not in license_text:
        raise ValueError('Expected font license')
    (DEST / f'{stem}-OFL.txt').write_bytes(license_text)
    rules.append(re.sub(r'url\(https://[^)]+\)', f"url('assets/fonts/{stem}-latin-variable.woff2')", block))
    print(f'{family}: {len(font)} bytes, OFL license included')
(ROOT / 'dist/fonts.css').write_text('\n'.join(rules) + '\n', encoding='utf-8')
