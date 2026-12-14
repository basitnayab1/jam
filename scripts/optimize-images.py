"""Encode the existing artwork as WebP without changing its dimensions or design."""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
before = after = 0
for folder in ('movies', 'videos'):
    for source in (root / 'dist' / 'assets' / folder).glob('*.jpg'):
        target = source.with_suffix('.webp')
        with Image.open(source) as image:
            image.convert('RGB').save(target, 'WEBP', quality=80, method=6)
        before += source.stat().st_size
        after += target.stat().st_size
print(f'Artwork and preview images: {before:,} -> {after:,} bytes ({(1-after/before)*100:.1f}% smaller)')
source = root / 'dist' / 'assets' / 'mountains.webp'
target = source.with_name('mountains-mobile.webp')
with Image.open(source) as image:
    image.thumbnail((960, 960), Image.Resampling.LANCZOS)
    image.save(target, 'WEBP', quality=76, method=6)
print(f'Mobile hero: {source.stat().st_size:,} -> {target.stat().st_size:,} bytes')
