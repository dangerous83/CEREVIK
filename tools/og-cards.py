#!/usr/bin/env python3
"""Render deterministic CEREVIK social sharing cards from the site build manifest.
Run node tools/build.mjs first. Requires Pillow; only exported JPEGs are served.
"""
from pathlib import Path
import json, re
from PIL import Image, ImageOps, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FONT_ROOT = Path('/usr/share/fonts/truetype/open-sans')
# Optional portable local fonts; system Open Sans is used in the authoring environment.
LOCAL_FONTS = ROOT / 'tools/fonts'

def font(name, size):
    for base in (LOCAL_FONTS, FONT_ROOT):
        path = base / name
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.truetype('DejaVuSans.ttf', size)

def wrap(draw, text, face, width):
    lines, current = [], ''
    for word in text.split():
        attempt = f'{current} {word}'.strip()
        if current and draw.textlength(attempt, font=face) > width:
            lines.append(current); current = word
        else:
            current = attempt
    if current: lines.append(current)
    return lines

def render(card):
    source = ROOT / card['background']
    if not source.exists():
        raise FileNotFoundError(f'Missing sharing-card background: {source}')
    canvas = ImageOps.fit(Image.open(source).convert('RGB'), (1200, 630), method=Image.Resampling.LANCZOS).convert('RGBA')
    overlay = Image.new('RGBA', (1200, 630), (1, 15, 11, 0))
    gradient = Image.new('L', (1200, 1))
    gradient.putdata([round(244 - 162 * (x / 1199) ** 1.6) for x in range(1200)])
    overlay.putalpha(gradient.resize((1200, 630)))
    canvas = Image.alpha_composite(canvas, overlay)
    draw = ImageDraw.Draw(canvas)
    logo = Image.open(ROOT / 'assets/brand/cerevik-logo-horizontal-dark.png').convert('RGBA')
    logo.thumbnail((285, 85), Image.Resampling.LANCZOS)
    canvas.alpha_composite(logo, (62, 46))
    draw.text((66, 164), 'AI ADVERTISING SPECIALIST MEDIA', font=font('OpenSans-Semibold.ttf', 17), fill='#99EFD6')
    title = re.sub(r'\s*[|—]\s*CEREVIK$', '', card['title'])
    title = re.sub(r'^CEREVIK\s*[|—]\s*', '', title)
    for size in (56, 52, 48, 44, 40):
        face = font('OpenSans-Semibold.ttf', size)
        lines = wrap(draw, title, face, 820)
        if len(lines) <= 3: break
    y = 224
    for line in lines:
        draw.text((62, y), line, font=face, fill='#F3FFF9', stroke_width=0)
        y += size + 15
    draw.line((64, 548, 1136, 548), fill=(81, 217, 184, 120), width=1)
    draw.text((64, 571), 'Intelligent Brand Experiences', font=font('OpenSans-Regular.ttf', 20), fill='#BBD8CC')
    target = ROOT / card['path']
    target.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert('RGB').save(target, 'JPEG', quality=86, optimize=True, progressive=True)

cards = json.loads((ROOT / 'assets/img/og/manifest.json').read_text())
for card in cards:
    render(card)
print(f'Generated {len(cards)} page-specific Open Graph cards (1200 × 630).')
