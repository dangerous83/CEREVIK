#!/usr/bin/env python3
"""Turns the CEREVIK theme song into the one seamless loop of the website.
    python3 tools/theme-song.py "Cerevik - Theme Song.mp3"
The silence at the start is cut, the fading last seconds are laid under the first ones, and the level is made even.
Writes assets/audio/cerevik-theme.mp3 and src/theme-song.json (length, waveform and the ten seconds the Video Editing page cuts to).
Needs ffmpeg, numpy and scipy."""
import json, subprocess, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
RATE, LOUD = 48000, -18.0
IN, OUT, TAIL = 3.85, 120.35, 122.0   # first note, end of the last chord, end of its echo (seconds in the original)
CUT, BEATS, BEAT = 105.40, 16, .6     # four bars at 100 beats a minute with the clearest pulse

src = sys.argv[1]
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'f32le', '-ac', '2', '-ar', str(RATE), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
at = lambda s: int(round(s * RATE))
main, tail = x[at(IN):at(OUT)].copy(), x[at(OUT):at(TAIL)].copy()
tail *= np.linspace(1, 0, len(tail))[:, None] ** .5
edge = at(.02); main[:edge] *= np.linspace(0, 1, edge)[:, None]
main[:len(tail)] += tail
meter = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', src, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
main *= 10 ** ((LOUD - float(meter.split('"input_i" : "')[1].split('"')[0])) / 20)
out = ROOT / 'assets/audio/cerevik-theme.mp3'; out.parent.mkdir(exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(RATE), '-i', '-', '-c:a', 'libmp3lame', '-b:a', '128k', '-compression_level', '0', '-joint_stereo', '1',
  '-metadata', 'title=CEREVIK Theme Song', '-metadata', 'artist=CEREVIK', str(out)], input=main.astype(np.float32).tobytes(), check=True)

mono = main.mean(1)
def level(a, b): return float(np.sqrt((mono[a:b] ** 2).mean()) + 1e-6)
def even(v, low, high):
    v = 20 * np.log10(np.array(v)); lo, hi = np.percentile(v, 4), np.percentile(v, 98); return [round(float(low + (high - low) * min(1, max(0, (q - lo) / (hi - lo)))), 2) for q in v]
N = 72; step = len(mono) // N
wave = even([level(i * step, (i + 1) * step) for i in range(N)], .16, 1)
# For the timeline of the Video Editing page: how strongly every quarter of a beat is struck.
c0 = at(CUT - IN); q = at(BEAT / 4); spec = [np.abs(np.fft.rfft(mono[c0 + i * q - 512:c0 + i * q + 1536] * np.hanning(2048))) for i in range(-1, BEATS * 4)]
hit = [float(np.maximum(0, np.log1p(300 * b) - np.log1p(300 * a)).sum()) for a, b in zip(spec, spec[1:])]
top = np.percentile(hit, 96); beat = [round(.16 + .84 * min(1, h / top) ** .8, 2) for h in hit]
(ROOT / 'src/theme-song.json').write_text(json.dumps({'seconds': round(len(main) / RATE, 3), 'cut': round(CUT - IN, 3), 'beat': BEAT, 'beats': BEATS, 'wave': wave, 'hits': beat}) + '\n')
print(f'{len(main) / RATE:.2f} s, {out.stat().st_size // 1024} KB'); print('wave', wave); print('hits', beat)
