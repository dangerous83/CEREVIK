#!/usr/bin/env python3
"""Packs the 97 White Label previews into one picture for the endless wall (assets/img/white-label/wall.webp).
Run it again after adding or replacing a design: python3 tools/white-label-wall.py   (needs Pillow)"""
import json, pathlib
from PIL import Image, ImageFilter
root = pathlib.Path(__file__).resolve().parent.parent
designs = json.loads((root / 'src/white-label-designs.json').read_text())
W, H, COLS = 320, 240, 10
rows = -(-len(designs) // COLS)
sheet = Image.new('RGB', (W * COLS, H * rows), '#0b1f19')
for i, d in enumerate(designs):
    im = Image.open(root / f"assets/img/white-label/wl-{d['slug']}.jpg").convert('RGB')
    k = max(W / im.width, H / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x = (im.width - W) // 2
    sheet.paste(im.crop((x, 0, x + W, H)).filter(ImageFilter.UnsharpMask(1, 60, 2)), ((i % COLS) * W, (i // COLS) * H))
out = root / 'assets/img/white-label/wall.webp'
sheet.save(out, quality=74, method=6)
print(sheet.size, len(designs), f'{out.stat().st_size / 1024:.0f} KB')
