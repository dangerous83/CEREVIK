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
        weight = 600 if 'Semibold' in name else 300 if 'Light' in name else 400
        face.set_variation_by_axes([weight if b'eight' in axis['name'] else 100 for axis in face.get_variation_axes()])
        return face
    raise SystemExit('Open Sans is missing. Put OpenSans-Regular.ttf and OpenSans-Semibold.ttf in tools/fonts.')

def wrap(draw, text, face, width):
    lines, current = [], ''
    for word in text.split(' '):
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

def offer(card, source):
    """A landing page is shared with its own first words, its lowest price and a bright picture."""
    picture = Image.open(source).convert('RGB').resize((1120, 630), Image.Resampling.LANCZOS)
    if source.name == 'box.webp': picture = ImageOps.mirror(picture)
    # The words stand on the left, so the picture moves to the right and green fills the space it leaves.
    move = {'laptop.webp': 210, 'trip.webp': 170, 'box.webp': 120}.get(source.name, 80)
    photo = Image.new('RGB', (1200, 630), (0, 74, 57)); photo.paste(picture, (move, 0))
    hold = {'laptop.webp': 40, 'card-motion.webp': 60, 'card-screen.webp': 120}.get(source.name, 210)  # how far the green stays full: some pictures leave room for the words, the others do not
    shade = Image.new('L', (1200, 1)); shade.putdata([round(255 * (1 - min(1, max(0, (x - move - hold) / 400))) ** 1.2) for x in range(1200)])
    green = Image.new('RGBA', (1200, 630), (0, 74, 57, 0)); green.putalpha(shade.resize((1200, 630)))
    canvas = Image.alpha_composite(photo.convert('RGBA'), green); draw = ImageDraw.Draw(canvas)
    logo = Image.open(ROOT / 'assets/brand/cerevik-logo-horizontal-dark.png').convert('RGBA'); logo.thumbnail((250, 75), Image.Resampling.LANCZOS)
    canvas.alpha_composite(logo, (64, 52))
    words, price = card['landing']['before'], card['landing']['from']
    draw.text((66, 220), words, font=font('OpenSans-Light.ttf', 54), fill='#FFFFFF')
    big = Image.new('L', (1200, 630)); ImageDraw.Draw(big).text((61, 284), 'your business', font=font('OpenSans-Light.ttf', 88), fill=255)
    tint = Image.new('RGB', (1200, 1)); tint.putdata([tuple(round(a + (b - a) * min(1, max(0, (x - 60) / 540))) for a, b in zip((255, 255, 255), (97, 226, 193))) for x in range(1200)])
    canvas.paste(tint.resize((1200, 630)), (0, 0), big)
    draw = ImageDraw.Draw(canvas); at = 66
    for text, face, colour in (('From', font('OpenSans-Regular.ttf', 32), '#D5F3E9'), ('AED', font('OpenSans-Semibold.ttf', 32), '#FFFFFF'), (price, font('OpenSans-Light.ttf', 84), '#FFFFFF')):
        draw.text((at, 542), text, font=face, fill=colour, anchor='ls'); at += draw.textlength(text, font=face) + 13
    canvas.convert('RGB').save(ROOT / card['path'], 'JPEG', quality=88, optimize=True, progressive=True)

def campaign(card, source):
    """The pages with a tailored quote are shared with their own first words and their own picture. A tall or square picture stands on the right."""
    photo = Image.open(source).convert('RGB'); canvas = Image.new('RGB', (1200, 630), (1, 15, 11))
    if photo.width / photo.height < 1.5: tall = ImageOps.fit(photo, (700, 630), method=Image.Resampling.LANCZOS); canvas.paste(tall, (500, 0)); start, reach = 500, 300
    else:
        move = {'product-nature.webp': 230, 'share-whitelabel.webp': 130}.get(source.name, 0)  # these two keep room for the words
        canvas.paste(ImageOps.fit(photo, (1200, 630), method=Image.Resampling.LANCZOS), (move, 0)); start, reach = 250 + move, 480 - move
    shade = Image.new('L', (1200, 1)); shade.putdata([round((236 if start == 250 else 255) * (1 - min(1, max(0, (x - start) / reach))) ** 1.15) for x in range(1200)])
    dark = Image.new('RGBA', (1200, 630), (1, 15, 11, 0)); dark.putalpha(shade.resize((1200, 630)))
    canvas = Image.alpha_composite(canvas.convert('RGBA'), dark); draw = ImageDraw.Draw(canvas)
    logo = Image.open(ROOT / 'assets/brand/cerevik-logo-horizontal-dark.png').convert('RGBA'); logo.thumbnail((250, 75), Image.Resampling.LANCZOS)
    canvas.alpha_composite(logo, (64, 52))
    for size in (68, 62, 56, 50):
        face = font('OpenSans-Light.ttf', size); lines = wrap(draw, card['campaign'].replace('. A ', '. A\u00a0'), face, 560)
        if len(lines) <= 3: break
    step = round(size * 1.16); y = 560 - step * len(lines)
    draw.text((66, y - 34), card['alt'].split(' — ')[0], font=font('OpenSans-Semibold.ttf', 24), fill='#99EFD6')
    for line in lines: draw.text((62, y), line.replace('\u00a0', ' '), font=face, fill='#F3FFF9'); y += step
    canvas.convert('RGB').save(ROOT / card['path'], 'JPEG', quality=88, optimize=True, progressive=True)

def render(card):
    source = ROOT / card['background']
    if not source.exists():
        raise FileNotFoundError(f'Missing sharing-card background: {source}')
    if card['background'].endswith('film-stills/people.webp'): faces(card, source); return
    if card.get('campaign'): campaign(card, source); return
    if card.get('landing'): offer(card, source); return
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
