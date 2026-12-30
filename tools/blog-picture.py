"""A picture for an article of the Blog: cut to 16:9, saved light in two sizes, without hidden details of its maker.
   python3 tools/blog-picture.py source.png name   ->  assets/img/blog/name.webp (up to 1280 by 720, never enlarged) and name-sm.webp (640 by 360)
   Needs Pillow. How to put it into an article: docs/blog.md."""
import sys
from pathlib import Path
from PIL import Image, ImageOps

source, name = sys.argv[1:3]
out = Path(sys.argv[3]) if len(sys.argv) > 3 else Path(__file__).parent.parent / 'assets/img/blog'
out.mkdir(parents=True, exist_ok=True)
picture = Image.open(source).convert('RGB')
wide = min(1280, picture.width, picture.height * 16 // 9) // 16 * 16
if wide < 1024: sys.exit(f'{source} is too small: it gives {wide} pixels, an article needs 1024 or more')
for end, size, quality in (('', (wide, wide * 9 // 16), 80), ('-sm', (640, 360), 76)):
    file = out / f'{name}{end}.webp'
    ImageOps.fit(picture, size, Image.Resampling.LANCZOS).save(file, 'WEBP', quality=quality, method=6)
    print(file, f'{file.stat().st_size / 1024:.0f} KB')
