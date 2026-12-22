#!/usr/bin/env python3
"""Small pictures for the Work page, made from the covers of the real work (src/work-data.mjs).

python3 tools/work-art.py            makes everything again
python3 tools/work-art.py --sheet x  also saves an overview of all crops

mono.webp    one sheet with every piece in the CEREVIK greens (the symbol)
colour.webp  the same sheet in full colour (what appears under the hand)
<id>.webp    480 x 320, for the room and the written list
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageOps, ImageFilter, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = f'{ROOT}/assets/img/work'
CELL, COLS = (156, 104), 13
# Where to look in a picture that is taller than the card: 0 is the top edge, 1 the bottom edge. Second value: closer (1 = whole width).
FOCUS = {
    'four-reason-to-stay': (.30,), 'i-married-a-broke-stranger': (.22,), 'when-we-had-nothing': (.24,), 'sing-me-home': (.26,), 'red-horizon': (.12, .8), 'last-signal': (.16, .86), 'perfect-wife': (.24,),
    'son-they-told-me-was-dead': (.28,), 'when-heaven-felt-silent': (.26,), 'accidental-investigators': (.22,),
    'screen-hfgc-expo-2026': (.12,), 'brand-idevant': (.44,), 'brand-nexosphere': (.80,), 'brand-purely-freeze': (.74,), 'brand-nexo-tv': (.12,), 'brand-fph': (.72,),
}
# Wide pictures with a title on one side: 0 keeps the left edge, 1 the right edge.
SIDE = {'securevisa-dfsa-difc-licensing': .06, 'securevisa-vara-broker-dealer': 0, 'securevisa-vara-virtual-asset-company': .04, 'screen-ils-summit': .04, 'logo-bakepoint': 0, 'logo-artistic-imagery': 1, 'mac-millan-trust-1': .3,
    'site-uhud': 0, 'site-fph': 0, 'site-koll': 0, 'site-ils': 0, 'site-inow': 0, 'site-securevisa': 0, 'site-mts': 0, 'site-kangen': 0, 'site-tina-ramos': .2, 'site-malath-connect': .62, 'site-alvin-jampazar': 1}
RAMP = [(0, (1, 15, 11)), (.30, (3, 62, 48)), (.58, (5, 145, 111)), (.84, (81, 217, 184)), (1, (226, 255, 246))]

def pieces():
    code = "import('./src/work-data.mjs').then(m=>console.log(JSON.stringify([m.PIECES,m.COLLECTIONS])))"
    return json.loads(subprocess.run(['node', '-e', code], cwd=ROOT, check=True, capture_output=True, text=True).stdout)

def window(size, pid, kind):
    """The 3:2 part of a picture that makes the best small card."""
    w, h = size; near = FOCUS.get(pid, (0,))[1] if len(FOCUS.get(pid, ())) > 1 else 1
    cw, ch = (w * near, w * near / 1.5) if w / h < 1.5 else (h * 1.5 * near, h * near)
    y = FOCUS[pid][0] if pid in FOCUS else .36 if kind == 'social' else .30 if kind == 'photo' and ('family' in pid or 'weddings' in pid) else .5
    return [(w - cw) * SIDE.get(pid, .5), (h - ch) * y, cw, ch]

def duotone(im):
    g = np.asarray(ImageOps.autocontrast(im.convert('L').filter(ImageFilter.UnsharpMask(1.2, 60, 2)), cutoff=(1, 1)), np.float32) / 255
    mean = g.mean(); g = g ** (np.log(.40) / np.log(max(.06, min(.86, mean)))) if mean > .40 else g ** max(.62, np.log(.34) / np.log(max(.06, mean)))
    g = np.clip(g * .96, 0, 1); xs = [p for p, _ in RAMP]
    return Image.fromarray(np.stack([np.interp(g, xs, [c[k] for _, c in RAMP]) for k in range(3)], -1).astype(np.uint8))

# The full-screen highlights: source, focus of the wide picture (x, y), focus of the tall one for phones.
LOOKS = {
    'uae-flag-day': ('ai-projects/uae-flag-day-united-arab-emirates.webp', (.5, .5), (.47, .5)),
    'site-uhud': ('sites/uhud.webp', (.5, .62), (.93, .7)),
    'mac-millan-trust-1': ('brand-films/mac-millan-trust-1.webp', (.5, .5), (.16, .5)),
    'screen-ils-summit': ('screens/ils.webp', (.5, .5), (.62, .5)),
    'photo-dar-albahja-arabic-menu': ('photography/food/dar-albahja/arabic-menu-03.webp', (.5, .47), (.5, .5)),
}

# Tall cards for the row on the home page: source and focus (x, y).
RAIL = {
    'uae-flag-day': ('ai-projects/uae-flag-day-united-arab-emirates.webp', .46, .5), 'site-uhud': ('sites/uhud.webp', .9, .6), 'brand-purely-freeze': ('brand-books/purely-freeze.webp', .5, .9),
    'screen-ils-summit': ('screens/ils.webp', .80, .5), 'securevisa-vara-broker-dealer': ('ai-projects/securevisa-vara-broker-dealer.webp', .70, .5), 'logo-habit-mahshi': ('logo-branding/habit-mahshi.webp', .45, .5),
    'site-malath-connect': ('sites/malath-connect.webp', .66, .5), 'screen-hfgc-expo-2026': ('screens/hfgc.webp', .5, .1),
    'photo-dar-albahja-arabic-menu': ('photography/food/dar-albahja/arabic-menu-18.webp', .5, .5), 'mac-millan-trust-1': ('brand-films/mac-millan-trust-1.webp', .10, .5),
}

def rail(keep):
    for name, (src, fx, fy) in RAIL.items():
        im = Image.open(f'{ROOT}/assets/img/{src}').convert('RGB'); k = min(im.width / 640, im.height / 800); cw, ch = 640 * k, 800 * k; x, y = (im.width - cw) * fx, (im.height - ch) * fy
        im.crop((round(x), round(y), round(x + cw), round(y + ch))).resize((640, 800), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 50, 2)).save(f'{OUT}/rail-{name}.webp', quality=78, method=6); keep.add(f'rail-{name}.webp')

def looks(keep):
    for name, (src, wide, tall) in LOOKS.items():
        im = Image.open(f'{ROOT}/assets/img/{src}').convert('RGB')
        for (w, h), (fx, fy), tag in (((1920, 1080), wide, ''), ((900, 1500), tall, '-sm')):
            k = min(im.width / w, im.height / h); cw, ch = w * k, h * k; x, y = (im.width - cw) * fx, (im.height - ch) * fy
            big = im.crop((round(x), round(y), round(x + cw), round(y + ch))).resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 70, 2))
            big.save(f'{OUT}/look-{name}{tag}.webp', quality=80 if not tag else 74, method=6); keep.add(f'look-{name}{tag}.webp')

def main():
    os.makedirs(OUT, exist_ok=True); work, more = pieces(); rows = -(-len(work) // COLS); W, H = CELL
    mono, colour, crops, keep = Image.new('RGB', (COLS * W, rows * H)), Image.new('RGB', (COLS * W, rows * H)), {}, {'mono.webp', 'colour.webp', 'still.webp', 'still-sm.webp'}; looks(keep); rail(keep)
    for i, p in enumerate(work + more):
        im = Image.open(f"{ROOT}/{p['cover']}").convert('RGB'); box = window(im.size, p['id'], p['kind']); x, y, w, h = box
        card = im.crop((round(x), round(y), round(x + w), round(y + h)))
        card.resize((480, 320), Image.LANCZOS).save(f"{OUT}/{p['id']}.webp", quality=74, method=6); keep.add(f"{p['id']}.webp")
        if i >= len(work): continue
        small = card.resize(CELL, Image.LANCZOS); at = ((i % COLS) * W, (i // COLS) * H); colour.paste(small, at); mono.paste(duotone(small), at)
        crops[p['id']] = [round(v, 4) for v in (x / im.width, y / im.height, w / im.width, h / im.height, im.width / im.height)]
    mono.save(f'{OUT}/mono.webp', quality=66, method=6); colour.save(f'{OUT}/colour.webp', quality=70, method=6)
    for f in os.listdir(OUT):
        if f not in keep: os.remove(f'{OUT}/{f}')
    json.dump({'cols': COLS, 'rows': rows, 'w': W, 'h': H, 'crop': crops}, open(f'{ROOT}/src/work-art.json', 'w'), separators=(',', ':'))
    print(len(work), 'pieces,', rows, 'rows,', round(sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT)) / 1024), 'KB; mono', os.path.getsize(f'{OUT}/mono.webp') // 1024, 'KB, colour', os.path.getsize(f'{OUT}/colour.webp') // 1024, 'KB')
    if '--sheet' in sys.argv:
        S = Image.new('RGB', (COLS * W, rows * H * 2 + 10), (60, 60, 60)); S.paste(colour, (0, 0)); S.paste(mono, (0, rows * H + 10)); S.save(sys.argv[sys.argv.index('--sheet') + 1])

main()
