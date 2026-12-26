"""
Traces the client's icons brushed in gold on teal into SVGs, one an icon, from the two paintings
in ../assests/gold-icons, unlit as painted (src/archive/paintings/gold-icons, the archive's
TEAL_GOLD_ICONS, for the carousel designs set aside on the teal ground):
  wellness-icons.png   six icons in a grid (1536x1024): the meditating figure, the web coming
                       apart, the crescent moon, the balanced stones, the joined hands, the circle
                       and its point
  bowl-and-leaves.png  the bowl with leaves rising from it (1536x1024), at about twice the
                       grid's scale, so it is brought to the grid's size before it is traced

Every SVG shares one artboard (ART_W x ART_H, a unit a pixel of the grid), each icon centred
across it and standing on one baseline, so a row of them lines up.

The paint is gold and the ground teal, so red less blue tells them apart cleanly. Each icon is
traced (potrace) as
  wash:   translucent, softened layers for the faint dry-brush wisps at the strokes' edges
  body:   the crisp outline of the paint, cut where it is at a little under half its strength
  tones:  lighter paint inside the body, softened and clipped to it, in bands of the paint's
          lightness, each in its own median colour
then its colours are matched once to the painting's (the mean colour of the paint, rendered
with resvg). No glow and no ground: they sit on the teal they were painted on, and the page
lights them. Re-run this when a painting changes; never edit the SVG files by hand.

The same icons are also written lit (src/paintings/gold-icons, assets.js GOLD_ICONS, the ones the
site draws), in
the amber of wellness-icons-lit.png, the grid repainted as if it gave off light: every colour of
the trace is carried from the gold paint's ramp to the lit paint's by its place in the paint's
lightness, so the bowl, which has no lit painting, is lit as the others are; then the set is
matched as a whole to the lit painting's mean colour, one gain for all. Its glow is still the
page's.

Run from prototypes/:  python3 scripts/trace-gold-icons.py   (needs Pillow, numpy, scipy,
resvg_py, and potrace on the PATH). Pass icon names, comma-separated, to trace only those.
"""

import io
import os
import re
import subprocess
import sys
import tempfile

import numpy as np
import resvg_py
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '../../assests/gold-icons'))
OUT = os.path.normpath(os.path.join(HERE, '../src/archive/paintings/gold-icons'))
OUT_LIT = os.path.normpath(os.path.join(HERE, '../src/paintings/gold-icons'))
LIT = ('wellness-icons.png', 'wellness-icons-lit.png')   # the grid in gold, and repainted lit

S = 4                                  # traced at S x the painting's resolution
P = 20                                 # room round each icon's box, painting px
ART_W, ART_H, BASE = 480, 400, 388     # the artboard, and the baseline the icons stand on
QUANTS = [0, .15, .4, .65, .85, 1]     # the tone bands, by quantile of the paint's lightness
TONE_SIGMA = 0.8                       # how far the tones are smoothed, painting px
TONE_MIN = 10                          # a tone's smallest patch, painting px
BODY_F = 0.42                          # the outline: this share of the paint's strength
WASH = (0.10, 0.22)                    # the wisps: from these shares of it up to the outline
WASH_SIGMA = 0.6                       # how far the wisps are smoothed, painting px
HOLE = 60                              # gaps in a stroke up to this many painting px are paint
OPT = '1.5'                            # potrace's curve tolerance
Q = 1                                  # paths on a grid of 1/Q unit
SOFT = 0.5                             # the tones' softening in the SVG, units
WASH_SOFT = 0.6                        # the wisps', units

# name: (painting, its box x0, x1, y0, y1 in the painting's px, scale to the grid, title, options)
ICONS = {
    'inner-peace': ('wellness-icons.png', 103, 518, 143, 451, 1.0, 'Inner Peace', {}),
    'release-karmic-layers': ('wellness-icons.png', 588, 976, 144, 467, 1.0, 'Release Karmic Layers', {}),
    'restful-sleep': ('wellness-icons.png', 1036, 1468, 157, 425, 1.0, 'Restful Sleep', {}),
    # the stones are shaded in level strokes: their tones are smoothed along them, in more bands
    'harmony-alignment': ('wellness-icons.png', 83, 532, 569, 851, 1.0, 'Harmony &amp; Alignment',
                          dict(tone_sigma=(0.6, 2.2), quants=[0, .12, .3, .5, .7, .88, 1])),
    'devotion': ('wellness-icons.png', 585, 966, 565, 878, 1.0, 'Devotion', {}),
    'focus': ('wellness-icons.png', 1031, 1469, 558, 902, 1.0, 'Focus', {}),
    'sattvic-foods': ('bowl-and-leaves.png', 385, 1151, 170, 843, 0.56, 'Sattvic Foods', {}),
}
ONLY = set(sys.argv[1].split(',')) if len(sys.argv) > 1 else None

TOK = re.compile(r'[MmLlCcZz]|-?\d*\.?\d+(?:e-?\d+)?')


def trace(mask, ox, oy):
    """potrace a boolean mask (the crop at S x, y down) -> path data on the artboard."""
    h, w = mask.shape
    if not mask.any():
        return ''
    with tempfile.TemporaryDirectory() as td:
        pbm = os.path.join(td, 'm.pbm')
        Image.fromarray((~mask).astype(np.uint8) * 255).convert('1').save(pbm)
        svg = subprocess.run(['potrace', pbm, '-b', 'svg', '-o', '-', '-t', '30', '-a', '1.1',
                              '-O', OPT, '--flat'], capture_output=True, text=True, check=True).stdout
    tx, ty, sx, sy = map(float, re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', svg).groups())
    k = w / float(re.search(r'width="([\d.]+)pt"', svg).group(1)) / S
    X = lambda x: (tx + sx * x) * k + ox
    Y = lambda y: (ty + sy * y) * k + oy
    q = lambda v: round(v * Q)

    def num(v):
        t = f'{v / Q:.1f}'.rstrip('0').rstrip('.')
        t = '0' if t in ('-0', '') else t
        if t.startswith('0.'):
            return t[1:]
        if t.startswith('-0.'):
            return '-' + t[2:]
        return t

    def pair(dx, dy):
        a, b = num(dx), num(dy)
        return a + ('' if b.startswith('-') else ' ') + b

    parts = []
    for d in re.findall(r' d="([^"]+)"', svg):
        toks = TOK.findall(d); i = 0; cmd = None; cx = cy = 0.0
        px = py = None; start = None
        while i < len(toks):
            t = toks[i]
            if t in 'MmLlCcZz':
                cmd = t; i += 1
                if t in 'Zz':
                    parts.append('z'); px, py = start
                continue
            if cmd in 'Mm':
                x = float(toks[i]) + (cx if cmd == 'm' else 0); y = float(toks[i + 1]) + (cy if cmd == 'm' else 0); i += 2
                cx, cy = x, y
                ax, ay = q(X(x)), q(Y(y))
                parts.append('M' + pair(ax, ay) if px is None else 'm' + pair(ax - px, ay - py))
                px, py = ax, ay; start = (ax, ay); cmd = 'l' if cmd == 'm' else 'L'
            elif cmd in 'Ll':
                x = float(toks[i]) + (cx if cmd == 'l' else 0); y = float(toks[i + 1]) + (cy if cmd == 'l' else 0); i += 2
                cx, cy = x, y
                ax, ay = q(X(x)), q(Y(y))
                parts.append('l' + pair(ax - px, ay - py)); px, py = ax, ay
            else:
                pts = [(float(toks[i + 2 * j]), float(toks[i + 2 * j + 1])) for j in range(3)]; i += 6
                if cmd == 'c':
                    pts = [(a_ + cx, b_ + cy) for a_, b_ in pts]
                cx, cy = pts[-1]
                ab = [(q(X(x)), q(Y(y))) for x, y in pts]
                parts.append('c' + ' '.join(pair(ax - px, ay - py) for ax, ay in ab))
                px, py = ab[-1]
    return ''.join(parts)


hexc = lambda rgb: '#%02x%02x%02x' % tuple(int(round(min(255, max(0, v)))) for v in rgb)
zoom = lambda a, o=3: ndi.zoom(a, S, order=o, grid_mode=True, mode='nearest')


def keep_big(m, min_px):
    lab, n = ndi.label(m)
    if not n:
        return m
    sizes = ndi.sum(m, lab, range(1, n + 1))
    return np.isin(lab, 1 + np.nonzero(sizes >= min_px)[0])


def source(src, sc):
    """The source image at the set's scale: one drawn larger is resized down first, so every
    icon is traced at the same detail."""
    im = Image.open(os.path.join(SRC, src)).convert('RGB')
    if sc != 1:
        im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS)
    return im


def build(name, src, x0, x1, y0, y1, sc, title, opts, gain=(1, 1, 1)):
    """One icon's layers, its painting brought to the grid's scale first."""
    img = np.asarray(source(src, sc)).astype(np.float32)
    x0, x1, y0, y1 = (round(v * sc) for v in (x0, x1, y0, y1))
    quants = opts.get('quants', QUANTS)
    ty_, tx_ = opts.get('tone_sigma', (TONE_SIGMA, TONE_SIGMA))
    X0, Y0 = x0 - P, y0 - P
    crop = img[Y0:y1 + P + 1, X0:x1 + P + 1]
    s = crop[..., 0] - crop[..., 2]
    paint0 = keep_big(s > 0, 4)
    near = ndi.binary_dilation(paint0, iterations=4)
    s_bg = float(np.median(s[~near]))
    bg = np.median(crop[~near], 0)
    d = s - s_bg
    core = float(np.percentile(d[paint0], 90))
    # where the icon sits: centred across the artboard, its foot on the baseline
    ox = ART_W / 2 - ((x0 + x1 + 1) / 2 - X0)
    oy = BASE - (y1 + 1 - Y0)
    dU = ndi.gaussian_filter(zoom(d), 0.35 * S)
    L = crop.mean(-1)
    LU = ndi.gaussian_filter(zoom(L), (ty_ * S, tx_ * S))
    dW = ndi.gaussian_filter(zoom(d), WASH_SIGMA * S)
    CU = np.stack([ndi.gaussian_filter(zoom(crop[..., c]), 0.6 * S) for c in range(3)], -1)
    body = keep_big(dU > BODY_F * core, 8 * S * S)
    # thin paint inside a stroke is still the stroke: fill its small gaps, not the figure's
    holes = ndi.binary_fill_holes(body) & ~body
    body |= holes & ~keep_big(holes, HOLE * S * S)
    # wisps: the faint paint round the strokes and the dry-brush gaps, translucent
    washes = []
    a_prev = 0.0
    levels = [WASH[0], WASH[1], BODY_F]
    reach = ndi.binary_dilation(body, iterations=4 * S)
    for lo, hi in zip(levels[:-1], levels[1:]):
        m = keep_big(reach & (dW > lo * core), 3 * S * S)
        a_tot = (lo + hi) / 2
        a_k = 1 - (1 - a_tot) / (1 - a_prev)
        a_prev = a_tot
        washes.append(dict(opacity=round(a_k, 3), d=trace(m, ox, oy)))
    # the paint's colours: the body at the dark end, lighter tones laid inside it
    inner = ndi.binary_erosion(body, iterations=S)
    if inner.sum() < 50 * S:
        inner = body
    Li = LU[inner]; Ci = CU[inner]
    ts = [float(np.quantile(Li, qq)) for qq in quants]
    g = np.array(gain, np.float32)
    base = np.median(Ci[Li < ts[1]], 0) * g
    wash_col = np.median(Ci[Li < ts[2]], 0) * g
    tones = []
    for k in range(1, len(quants) - 1):
        band = (Li >= ts[k]) & (Li < ts[k + 1])
        col = np.median(Ci[band], 0) * g
        m = body & (LU >= ts[k])
        m = ndi.binary_opening(m, iterations=S // 2)
        m = keep_big(m, TONE_MIN * S * S)
        tones.append((hexc(col), trace(m, ox, oy)))
    return dict(name=name, title=title, bg=hexc(bg), ox=ox, oy=oy, X0=X0, Y0=Y0,
                body=dict(fill=hexc(base), d=trace(body, ox, oy)),
                washes=[dict(fill=hexc(wash_col), **w) for w in washes if w['d']],
                tones=[dict(fill=c, d=dd) for c, dd in tones if dd])


def svg_of(j):
    p = j['name']
    defs = [
        f'<filter id="{p}-soft" filterUnits="userSpaceOnUse" x="0" y="0" width="{ART_W}" height="{ART_H}"><feGaussianBlur stdDeviation="{SOFT}"/></filter>',
        f'<filter id="{p}-wash" filterUnits="userSpaceOnUse" x="0" y="0" width="{ART_W}" height="{ART_H}"><feGaussianBlur stdDeviation="{WASH_SOFT}"/></filter>',
        f'<clipPath id="{p}-clip"><use href="#{p}-body"/></clipPath>',
    ]
    body = []
    if j['washes']:
        body.append(f'<g class="wash" filter="url(#{p}-wash)">')
        body += [f'<path fill="{w["fill"]}" fill-opacity="{w["opacity"]}" d="{w["d"]}"/>' for w in j['washes']]
        body.append('</g>')
    body.append(f'<path id="{p}-body" class="body" fill="{j["body"]["fill"]}" d="{j["body"]["d"]}"/>')
    if j['tones']:
        body.append(f'<g clip-path="url(#{p}-clip)"><g filter="url(#{p}-soft)">')
        body += [f'<path fill="{t["fill"]}" d="{t["d"]}"/>' for t in j['tones']]
        body.append('</g></g>')
    return '\n'.join([
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ART_W} {ART_H}" width="{ART_W}" height="{ART_H}" role="img" aria-labelledby="{p}-title">',
        f'<title id="{p}-title">{j["title"]}</title>', '<defs>', *defs, '</defs>', *body, '</svg>', ''])


luma = lambda rgb: rgb @ np.array([.299, .587, .114], np.float32)


def inner_paint(im):
    """Where an image is paint, well inside its strokes: clear of the ground, and of the glow
    round them in the lit painting."""
    s = im[..., 0] - im[..., 2]
    core = np.percentile(s[s > 40], 90)
    return ndi.binary_erosion(s > 0.5 * core, iterations=2)


def paint_of(name):
    """A painting's paint, well inside its strokes."""
    im = np.asarray(Image.open(os.path.join(SRC, name)).convert('RGB')).astype(np.float32)
    return im[inner_paint(im)]


def lit_ramp(n=33):
    """The gold paint's lightness and the lit paint's colour at the same places in each one's
    range of lightness (quantiles), so a colour of the gold paint finds its lit one."""
    gold, lit = paint_of(LIT[0]), paint_of(LIT[1])
    qs = np.linspace(0, 1, n)
    ly = luma(lit)
    order = np.argsort(ly)
    band = len(lit) // (n - 1) // 2
    cols = np.array([np.median(lit[order[max(0, i - band):i + band + 1]], 0)
                     for i in (qs * (len(lit) - 1)).astype(int)])
    return np.quantile(luma(gold), qs), cols


def lit_of(j, ramp, gain=(1, 1, 1)):
    """An icon's layers in the lit paint: each colour carried along the ramp by its lightness,
    then by the lit set's gain (its calibration)."""
    ys, cols = ramp

    def carry(h):
        y = luma(np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32))
        return hexc([np.interp(y, ys, cols[:, c]) * gain[c] for c in range(3)])

    return dict(j, body=dict(j['body'], fill=carry(j['body']['fill'])),
                washes=[dict(w, fill=carry(w['fill'])) for w in j['washes']],
                tones=[dict(t, fill=carry(t['fill'])) for t in j['tones']])


def render(svg, bg, z=1):
    png = resvg_py.svg_to_bytes(svg_string=svg, width=ART_W * z, height=ART_H * z)
    r = np.asarray(Image.open(io.BytesIO(bytes(png))).convert('RGBA')).astype(np.float32) / 255
    return r[..., :3] * 255 * r[..., 3:] + np.array(bg, np.float32) * (1 - r[..., 3:])


def reference(j, src, sc):
    """The painting under the artboard: (u, v) on it is (X0 + u - ox, Y0 + v - oy) there."""
    img = source(src, sc)
    t = img.transform((ART_W, ART_H), Image.AFFINE, (1, 0, j['X0'] - j['ox'], 0, 1, j['Y0'] - j['oy']),
                      resample=Image.BICUBIC)
    return np.asarray(t).astype(np.float32)


os.makedirs(OUT, exist_ok=True)
os.makedirs(OUT_LIT, exist_ok=True)
ramp = lit_ramp()
report = {}
lit = []
for name, (src, x0, x1, y0, y1, sc, title, opts) in ICONS.items():
    if ONLY and name not in ONLY:
        continue
    j = build(name, src, x0, x1, y0, y1, sc, title, opts)
    bgc = [int(j['bg'][i:i + 2], 16) for i in (1, 3, 5)]
    # one pass of colour calibration: match the rendered paint's mean colour to the source's
    ref = reference(j, src, sc)
    out = render(svg_of(j), bgc)
    paint = (ref[..., 0] - ref[..., 2]) > 40
    gain = np.clip(ref[paint].mean(0) / out[paint].mean(0), 0.85, 1.2)
    j = build(name, src, x0, x1, y0, y1, sc, title, opts, gain)
    svg = svg_of(j)
    open(os.path.join(OUT, name + '.svg'), 'w').write(svg)
    lit.append((name, src, sc, j))
    out = render(svg, bgc)
    err = np.abs(out[paint] - ref[paint]).mean()
    report[name] = dict(kb=round(len(svg) / 1024, 1), gain=gain.round(3).tolist(), mae=round(float(err), 1),
                        tones=len(j['tones']), washes=len(j['washes']))
    print(name, report[name], flush=True)

# The lit set, calibrated once as a whole: the traced tones lean to the paint's darker bands, so
# the icons of the lit grid are rendered and their paint's mean colour matched to the lit
# painting's, and that one gain is given to every lit icon, the bowl's too
gains = []
for name, src, sc, j in lit:
    if src != LIT[0]:
        continue
    ref = reference(j, LIT[1], sc)
    out = render(svg_of(lit_of(j, ramp)), np.median(ref[~ndi.binary_dilation(inner_paint(ref), iterations=12)], 0))
    gains.append(ref[inner_paint(ref)].mean(0) / out[inner_paint(out)].mean(0))
lit_gain = np.clip(np.mean(gains, 0), 0.9, 1.25) if gains else np.ones(3)
for name, src, sc, j in lit:
    open(os.path.join(OUT_LIT, name + '.svg'), 'w').write(svg_of(lit_of(j, ramp, lit_gain)))
print('lit gain', lit_gain.round(3).tolist(), 'per icon', [g.round(3).tolist() for g in gains])
