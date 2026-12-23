#!/usr/bin/env python3
"""Render deterministic CEREVIK social sharing cards from the site build manifest.
Run node tools/build.mjs first. Requires Pillow; only exported JPEGs are served.
    python3 tools/og-cards.py              every card
    python3 tools/og-cards.py ai-video     only cards whose file name contains the text
"""
from pathlib import Path
import json, re, sys
from PIL import Image, ImageOps, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FONT_ROOT = Path('/usr/share/fonts/truetype/open-sans')
# Optional portable local fonts; system Open Sans is used in the authoring environment.
LOCAL_FONTS = ROOT / 'tools/fonts'

VARIABLE = Path('/usr/share/fonts/truetype/google-fonts/ofl/opensans/OpenSans[wdth,wght].ttf')

def font(name, size):
    for base in (LOCAL_FONTS, FONT_ROOT):
        path = base / name
        if path.exists():
            return ImageFont.truetype(str(path), size)
    if VARIABLE.exists():
        face = ImageFont.truetype(str(VARIABLE), size)
        weight = 600 if 'Semibold' in name else 400
        face.set_variation_by_axes([weight if b'eight' in axis['name'] else 100 for axis in face.get_variation_axes()])
        return face
    raise SystemExit('Open Sans is missing. Put OpenSans-Regular.ttf and OpenSans-Semibold.ttf in tools/fonts.')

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

def faces(card, source):
    """The AI Video page is shared with its own opening: the faces, and the line that says what they are."""
    photo = Image.open(source).convert('RGB').resize((1200, 480), Image.Resampling.LANCZOS)
    canvas = Image.new('RGBA', (1200, 630), (1, 15, 11, 255)); canvas.paste(photo, (0, 0))
    shade = Image.new('L', (1, 630)); shade.putdata([round(255 * min(1, max(0, (y - 235) / 225)) ** 1.15) for y in range(630)])
    dark = Image.new('RGBA', (1200, 630), (1, 15, 11, 0)); dark.putalpha(shade.resize((1200, 630)))
    canvas = Image.alpha_composite(canvas, dark); draw = ImageDraw.Draw(canvas)
    draw.text((62, 398), 'AI VIDEO PRODUCTION', font=font('OpenSans-Semibold.ttf', 19), fill='#99EFD6')
    draw.text((58, 422), 'None of these people exist.', font=font('OpenSans-Regular.ttf', 78), fill='#FFFFFF')
    logo = Image.open(ROOT / 'assets/brand/cerevik-logo-horizontal-dark.png').convert('RGBA'); logo.thumbnail((215, 64), Image.Resampling.LANCZOS)
    canvas.alpha_composite(logo, (62, 546))
    draw.text((1138, 562), 'Realistic AI. Cinematic storytelling.', font=font('OpenSans-Regular.ttf', 22), fill='#C9E8DE', anchor='rm')
    draw.text((1138, 592), 'Scenes from films made for NEXO TV. NEXO TV owns them.', font=font('OpenSans-Regular.ttf', 16), fill='#8FB3A6', anchor='rm')
    canvas.convert('RGB').save(ROOT / card['path'], 'JPEG', quality=88, optimize=True, progressive=True)

def render(card):
    source = ROOT / card['background']
    if not source.exists():
        raise FileNotFoundError(f'Missing sharing-card background: {source}')
    if card['background'].endswith('film-stills/people.webp'): faces(card, source); return
    photo = Image.open(source).convert('RGB')
    # A tall picture keeps its upper part: that is where the face is.
    canvas = ImageOps.fit(photo, (1200, 630), method=Image.Resampling.LANCZOS, centering=(.5, .16 if photo.height > photo.width else .5)).convert('RGBA')
    scene = '/scenes/' in card['background']  # these pictures keep their subject on the right, so the text gets the left side
    overlay = Image.new('RGBA', (1200, 630), (1, 15, 11, 0))
    gradient = Image.new('L', (1200, 1))
    gradient.putdata([round(236 * max(0, 1 - max(0, x / 1199 - .3) / .42)) if scene else round(244 - 162 * (x / 1199) ** 1.6) for x in range(1200)])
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
        lines = wrap(draw, title, face, 540 if scene else 820)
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

every = json.loads((ROOT / 'assets/img/og/manifest.json').read_text())
# Some private pages share the card of a public one. The public page comes first and keeps it.
first = [c for i, c in enumerate(every) if c['path'] not in {d['path'] for d in every[:i]}]
cards = [c for c in first if not sys.argv[1:] or any(word in c['path'] for word in sys.argv[1:])]
for card in cards:
    render(card)
print(f'Generated {len(cards)} page-specific Open Graph cards (1200 × 630).')
