"""
Traces the bottom bar's brush icons and the enso that circles its current tab into SVGs, from
the client's paintings in ../assests/nav-icons (not committed):
  brush-icons.png  the bar's five icons brushed in gold on brown paper, in a row (2172x724):
                   the home (a roof over the sun, on the ground), the sun rising over the water,
                   the lotus (Programs), the joined palms (Namo Abhyas) and three strokes (Menu)
  enso.png         the enso, a ring of gold on transparency (1268x1241)
(bar-colours.png, beside them, is the client's sketch of the bar in its three colours.)

Two outputs:
  src/paintings/nav-icons/*.svg            each as painted, in gold, at full detail: to look at,
                                           and to use anywhere (home, satsang, programs,
                                           namo-abhyas, menu, enso, and stroke: Menu's top
                                           stroke alone, which the current tab's name rests on)
  src/components/nav/tabbar/brushIcons.js  the same shapes for the bar, traced again at the
                                           detail a bar's icon can show (a few KB each), in its
                                           colours: the paint in currentColor, its lighter
                                           streaks in --brush-sheen

The icons share one artboard (ART_W x ART_H, a unit a pixel of the painting), each centred
across it and kept at the height it was painted in the row, so the five line up as drawn. The
enso has its own square artboard, its ring centred in it; the stroke its own, close round it.

Each shape is traced (potrace) as
  wash:   translucent layers for the faint dry-brush wisps at the strokes' edges
  body:   the crisp outline of the paint, cut where it is at a little over a third of its strength
  tones:  lighter paint inside the body, in bands of the paint's lightness
The paper is dark and the paint bright, so the paint is its lightness above the paper's (the
enso's is its alpha). In the SVG files each layer has its own median colour, matched once to the
painting's; in the bar each tone is a step more of the sheen over the paint.

Run from prototypes/:  python3 scripts/trace-nav-icons.py   (needs Pillow, numpy, scipy,
resvg_py, and potrace on the PATH). Re-run it when a painting changes; never edit the SVGs or
brushIcons.js by hand.
"""

import io
import json
import os
import re
import subprocess
import tempfile

import numpy as np
import resvg_py
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '../../assests/nav-icons'))
OUT = os.path.normpath(os.path.join(HERE, '../src/paintings/nav-icons'))
MODULE = os.path.normpath(os.path.join(HERE, '../src/components/nav/tabbar/brushIcons.js'))

P = 16                                 # room round each icon's box, painting px
ART_W, ART_H, ROW_TOP = 336, 224, 219  # the icons' artboard, and where its top is in the painting
BODY_F = 0.36                          # the outline: this share of the paint's strength
WASH = (0.14, 0.24)                    # the wisps: from these shares of it up to the outline
HOLE = 40                              # gaps in a stroke up to this many painting px are paint
SOFT = 0.6                             # the tones' softening in the SVG files, units
WASH_SOFT = 0.7                        # the wisps', units

# The two levels of detail. S: traced at S x the painting's resolution; quants: the tone bands,
# by quantile of the paint's lightness; tone_sigma: how far the tones are smoothed and tone_min
# their smallest patch (painting px); opt: potrace's curve tolerance; enso_px: how many px
# across the enso is brought down to before it is traced; sheen: in the bar, how much of the
# sheen each tone band lays over the paint (they stack).
FULL = dict(S=3, quants=[0, .3, .6, .85, 1], tone_sigma=0.5, tone_min=5, opt='0.8', washes=2, enso_px=420)
# The bar draws an icon some 44px across (88 on a sharp screen: 4 painting px to one), the
# enso some 64: finer than this is detail no screen shows
BAR = dict(S=2, quants=[0, .45, .8, 1], tone_sigma=1.1, tone_min=16, opt='1.4', washes=1, enso_px=220,
           sheen=[0.26, 0.34])

# name: (box x0, x1, y0, y1 in the painting's px, title, the bar's name for it)
ICONS = {
    'home': (76, 390, 240, 427, 'Home', 'home'),
    'satsang': (485, 807, 223, 430, 'Satsang', 'satsang'),
    'programs': (945, 1219, 249, 423, 'Programs', 'sadhana'),
    'namo-abhyas': (1381, 1672, 224, 440, 'Namo Abhyas', 'namo'),
    'menu': (1838, 2087, 258, 416, 'Menu', 'menu'),
}
# Menu's top stroke alone, its box with room: the current tab's name rests on it
STROKE = (1832, 2098, 250, 308)
ENSO_MARGIN = 0.05                     # room round the enso's ring, a share of its width

TOK = re.compile(r'[MmLlCcZz]|-?\d*\.?\d+(?:e-?\d+)?')


def trace(mask, ox, oy, det):
    """potrace a boolean mask (at S x, y down) -> path data on the artboard, offset (ox, oy),
    on a grid of 1 unit (a painting px: finer than any screen shows these)."""
    S = det['S']
    h, w = mask.shape
    if not mask.any():
        return ''
    with tempfile.TemporaryDirectory() as td:
        pbm = os.path.join(td, 'm.pbm')
        Image.fromarray((~mask).astype(np.uint8) * 255).convert('1').save(pbm)
        svg = subprocess.run(['potrace', pbm, '-b', 'svg', '-o', '-', '-t', str(4 * S * S), '-a', '1.1',
                              '-O', det['opt'], '--flat'], capture_output=True, text=True, check=True).stdout
    tx, ty, sx, sy = map(float, re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', svg).groups())
    k = w / float(re.search(r'width="([\d.]+)pt"', svg).group(1)) / S
    X = lambda x: (tx + sx * x) * k + ox
    Y = lambda y: (ty + sy * y) * k + oy

    def pair(dx, dy):
        a, b = str(dx), str(dy)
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
                ax, ay = round(X(x)), round(Y(y))
                parts.append('M' + pair(ax, ay) if px is None else 'm' + pair(ax - px, ay - py))
                px, py = ax, ay; start = (ax, ay); cmd = 'l' if cmd == 'm' else 'L'
            elif cmd in 'Ll':
                x = float(toks[i]) + (cx if cmd == 'l' else 0); y = float(toks[i + 1]) + (cy if cmd == 'l' else 0); i += 2
                cx, cy = x, y
                ax, ay = round(X(x)), round(Y(y))
                if (ax, ay) != (px, py):
                    parts.append('l' + pair(ax - px, ay - py)); px, py = ax, ay
            else:
                pts = [(float(toks[i + 2 * j]), float(toks[i + 2 * j + 1])) for j in range(3)]; i += 6
                if cmd == 'c':
                    pts = [(a_ + cx, b_ + cy) for a_, b_ in pts]
                cx, cy = pts[-1]
                ab = [(round(X(x)), round(Y(y))) for x, y in pts]
                if all(p == (px, py) for p in ab):
                    continue                      # a curve too small to see on the grid
                parts.append('c' + ' '.join(pair(ax - px, ay - py) for ax, ay in ab))
                px, py = ab[-1]
    return ''.join(parts)


hexc = lambda rgb: '#%02x%02x%02x' % tuple(int(round(min(255, max(0, v)))) for v in rgb)


def keep_big(m, min_px):
    lab, n = ndi.label(m)
    if not n:
        return m
    sizes = ndi.sum(m, lab, range(1, n + 1))
    return np.isin(lab, 1 + np.nonzero(sizes >= min_px)[0])


def layers(crop, d, ox, oy, det, gain=(1, 1, 1)):
    """One shape's layers from its crop (RGB), the paint's strength d (0: none), and where the
    crop sits on the artboard."""
    S = det['S']
    zoom = lambda a: ndi.zoom(a, S, order=3, grid_mode=True, mode='nearest')
    core = float(np.percentile(d[d > 0.25 * d.max()], 90))
    dU = ndi.gaussian_filter(zoom(d), 0.35 * S)
    dW = ndi.gaussian_filter(zoom(d), 0.6 * S)
    LU = ndi.gaussian_filter(zoom(crop.mean(-1)), det['tone_sigma'] * S)
    CU = np.stack([ndi.gaussian_filter(zoom(crop[..., c]), 0.6 * S) for c in range(3)], -1)
    body = keep_big(dU > BODY_F * core, 10 * S * S)
    # thin paint inside a stroke is still the stroke: fill its small gaps, not the figure's
    holes = ndi.binary_fill_holes(body) & ~body
    body |= holes & ~keep_big(holes, HOLE * S * S)
    # the wisps: the faint paint round the strokes and in the dry-brush gaps, translucent
    washes = []
    a_prev = 0.0
    reach = ndi.binary_dilation(body, iterations=3 * S)
    levels = [WASH[0], WASH[1], BODY_F][-det['washes'] - 1:]
    for lo, hi in zip(levels[:-1], levels[1:]):
        m = keep_big(reach & (dW > lo * core), 4 * S * S)
        a_tot = (lo + hi) / 2
        a_k = 1 - (1 - a_tot) / (1 - a_prev)
        a_prev = a_tot
        washes.append(dict(opacity=round(a_k, 2), d=trace(m, ox, oy, det)))
    # the paint's colours: the body at the dark end, lighter tones laid inside it
    inner = ndi.binary_erosion(body, iterations=S)
    if inner.sum() < 50 * S:
        inner = body
    Li = LU[inner]; Ci = CU[inner]
    quants = det['quants']
    ts = [float(np.quantile(Li, qq)) for qq in quants]
    g = np.array(gain, np.float32)
    base = np.median(Ci[Li < ts[1]], 0) * g
    tones = []
    for i in range(1, len(quants) - 1):
        band = (Li >= ts[i]) & (Li < ts[i + 1])
        col = np.median(Ci[band], 0) * g
        m = body & (LU >= ts[i])
        m = ndi.binary_opening(m, iterations=S // 2)
        m = keep_big(m, det['tone_min'] * S * S)
        tones.append((hexc(col), trace(m, ox, oy, det)))
    return dict(body=dict(fill=hexc(base), d=trace(body, ox, oy, det)),
                washes=[dict(fill=hexc(base), **w) for w in washes if w['d']],
                tones=[dict(fill=c, d=dd) for c, dd in tones if dd])


def paper_strength(crop):
    """The paint's lightness above the paper's: the paper is its own lightness round the paint,
    smoothed (its grain and gentle shading levelled out), and carried in under the paint."""
    L = crop.mean(-1)
    paint = ndi.binary_dilation(L > np.median(L) + 22, iterations=3)
    w = ndi.gaussian_filter((~paint).astype(np.float32), 12)
    paper = ndi.gaussian_filter(np.where(paint, 0, L), 12) / np.maximum(w, 1e-3)
    paper = np.where(w > 0.02, paper, np.median(L[~paint]))
    d = L - paper
    return np.where(d > 6, d, 0).astype(np.float32)


def icon(img, box, det, gain=(1, 1, 1)):
    x0, x1, y0, y1 = box
    X0, Y0 = x0 - P, y0 - P
    crop = img[Y0:y1 + P + 1, X0:x1 + P + 1]
    ox = ART_W / 2 - ((x0 + x1 + 1) / 2 - X0)
    oy = Y0 - ROW_TOP
    j = layers(crop, paper_strength(crop), ox, oy, det, gain)
    j.update(w=ART_W, h=ART_H, place=(X0 - ox, Y0 - oy))
    return j


def stroke(img, det, gain=(1, 1, 1)):
    x0, x1, y0, y1 = STROKE
    crop = img[y0:y1 + 1, x0:x1 + 1]
    d = paper_strength(crop)
    # only the one stroke: what reaches in from the stroke below is left out
    lab, n = ndi.label(d > 20)
    if n > 1:
        sizes = ndi.sum(d > 20, lab, range(1, n + 1))
        d = d * ndi.binary_dilation(lab == 1 + int(np.argmax(sizes)), iterations=8)
    ys, xs = np.nonzero(d > 0.2 * d.max())
    p = 4
    cx0, cx1, cy0, cy1 = xs.min() - p, xs.max() + p + 1, ys.min() - p, ys.max() + p + 1
    j = layers(crop, d, -cx0, -cy0, det, gain)
    j.update(w=int(cx1 - cx0), h=int(cy1 - cy0), place=(x0 + cx0, y0 + cy0))
    return j


def enso(det, gain=(1, 1, 1)):
    """The enso, brought down to enso_px across its ring, centred on a square artboard."""
    im = Image.open(os.path.join(SRC, 'enso.png')).convert('RGBA')
    a = np.asarray(im)
    ys, xs = np.nonzero(a[..., 3] > 128)
    sc = det['enso_px'] / max(xs.max() - xs.min(), ys.max() - ys.min())
    cx, cy = (xs.min() + xs.max()) / 2 * sc, (ys.min() + ys.max()) / 2 * sc
    im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    art = round(det['enso_px'] * (1 + 2 * ENSO_MARGIN))
    ox, oy = art / 2 - cx, art / 2 - cy
    j = layers(a[..., :3], a[..., 3], ox, oy, det, gain)
    j.update(w=art, h=art, place=(-ox, -oy), rgba=im)
    return j


def svg_file(p, j, title):
    w, h = j['w'], j['h']
    defs = [
        f'<filter id="{p}-soft" filterUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}"><feGaussianBlur stdDeviation="{SOFT}"/></filter>',
        f'<filter id="{p}-wash" filterUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}"><feGaussianBlur stdDeviation="{WASH_SOFT}"/></filter>',
        f'<clipPath id="{p}-clip"><use href="#{p}-body"/></clipPath>',
    ]
    body = []
    if j['washes']:
        body.append(f'<g class="wash" filter="url(#{p}-wash)">')
        body += [f'<path fill="{x["fill"]}" fill-opacity="{x["opacity"]}" d="{x["d"]}"/>' for x in j['washes']]
        body.append('</g>')
    body.append(f'<path id="{p}-body" class="body" fill="{j["body"]["fill"]}" d="{j["body"]["d"]}"/>')
    if j['tones']:
        body.append(f'<g clip-path="url(#{p}-clip)"><g filter="url(#{p}-soft)">')
        body += [f'<path fill="{t["fill"]}" d="{t["d"]}"/>' for t in j['tones']]
        body.append('</g></g>')
    return '\n'.join([
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-labelledby="{p}-title">',
        f'<title id="{p}-title">{title}</title>', '<defs>', *defs, '</defs>', *body, '</svg>', ''])


def bar_markup(j):
    """The bar's drawing: wisps and paint in currentColor, the tones as steps of the sheen."""
    out = [f'<path class="b-wash" fill-opacity="{x["opacity"]}" d="{x["d"]}"/>' for x in j['washes']]
    out.append(f'<path d="{j["body"]["d"]}"/>')
    if j['tones']:
        out.append('<g class="b-sheen" style="fill:var(--brush-sheen)">')
        out += [f'<path fill-opacity="{a}" d="{t["d"]}"/>' for t, a in zip(j['tones'], BAR['sheen'])]
        out.append('</g>')
    return ''.join(out)


def render(svg, w, h, bg):
    png = resvg_py.svg_to_bytes(svg_string=svg, width=w, height=h)
    r = np.asarray(Image.open(io.BytesIO(bytes(png))).convert('RGBA')).astype(np.float32) / 255
    return r[..., :3] * 255 * r[..., 3:] + np.array(bg, np.float32) * (1 - r[..., 3:])


def calibrated(make, ref_of, bg):
    """Trace, match the rendered paint's mean colour to the painting's once, trace again."""
    j = make((1, 1, 1))
    ref, paint = ref_of(j)
    out = render(svg_file('x', j, ''), j['w'], j['h'], bg)
    gain = np.clip(ref[paint].mean(0) / out[paint].mean(0), 0.85, 1.2)
    j = make(gain)
    out = render(svg_file('x', j, ''), j['w'], j['h'], bg)
    return j, gain, float(np.abs(out[paint] - ref[paint]).mean())


def main():
    os.makedirs(OUT, exist_ok=True)
    painting = Image.open(os.path.join(SRC, 'brush-icons.png')).convert('RGB')
    img = np.asarray(painting).astype(np.float32)
    paper = np.median(img[:150, :150].reshape(-1, 3), 0)

    def on_paper(j):
        """The painting under the artboard, and where its paint is."""
        X, Y = j['place']
        if 'rgba' in j:   # the enso, laid on the paper
            t = j['rgba'].transform((j['w'], j['h']), Image.AFFINE, (1, 0, X, 0, 1, Y), resample=Image.BICUBIC)
            t = np.asarray(t).astype(np.float32)
            al = t[..., 3:] / 255
            return t[..., :3] * al + paper * (1 - al), al[..., 0] > 0.6
        t = painting.transform((j['w'], j['h']), Image.AFFINE, (1, 0, X, 0, 1, Y), resample=Image.BICUBIC)
        ref = np.asarray(t).astype(np.float32)
        return ref, (ref.mean(-1) - paper.mean()) > 60

    shapes = {name: (title, bar, lambda det, g=(1, 1, 1), box=box: icon(img, box, det, g))
              for name, (*box, title, bar) in ICONS.items()}
    shapes['stroke'] = ('Brush stroke', 'stroke', lambda det, g=(1, 1, 1): stroke(img, det, g))
    shapes['enso'] = ('Enso', 'enso', lambda det, g=(1, 1, 1): enso(det, g))

    bar = {}
    for name, (title, key, make) in shapes.items():
        j, gain, err = calibrated(lambda g: make(FULL, g), on_paper, paper)
        svg = svg_file(name, j, title)
        open(os.path.join(OUT, name + '.svg'), 'w').write(svg)
        b = make(BAR)
        bar[key] = dict(w=b['w'], h=b['h'], markup=bar_markup(b))
        print(f'{name:12} svg {len(svg) / 1024:5.1f} KB  bar {len(bar[key]["markup"]) / 1024:4.1f} KB  '
              f'gain {gain.round(3).tolist()}  error {err:.1f}', flush=True)

    icons = {k: v['markup'] for k, v in bar.items() if k not in ('menu', 'enso', 'stroke')}
    lines = [
        '/*',
        "  The bottom bar's brush icons, for the brush looks under study (tabbar-looks.css): the",
        "  client's icons brushed in gold (../assests/nav-icons), traced by scripts/trace-nav-icons.py",
        '  at the detail a bar shows (as painted, in gold and in full: src/paintings/nav-icons).',
        '  Each is the inside of an <svg> of its viewBox: the paint in currentColor (its faint',
        '  dry-brush wisps a little of it, .b-wash), its lighter streaks laid over it in',
        '  --brush-sheen (.b-sheen).',
        "  BRUSH_ICONS by the bar's icon names (tabIcons.js), on one artboard (BRUSH_VIEWBOX), so they",
        "  line up as painted; Teachings' open book has none, and keeps its own. BRUSH_MENU is Menu's",
        "  three strokes, BRUSH_ENSO the ring round the current tab, BRUSH_STROKE the stroke its name",
        '  rests on.',
        '',
        "  Generated by scripts/trace-nav-icons.py; don't edit by hand, re-run the script.",
        '*/',
        f"export const BRUSH_VIEWBOX = '0 0 {ART_W} {ART_H}';",
        '',
        'export const BRUSH_ICONS = {',
        *[f'  {k}: {json.dumps(v)},' for k, v in icons.items()],
        '};',
        '',
        f'export const BRUSH_MENU = {json.dumps(bar["menu"]["markup"])};',
        '',
    ]
    for name, key in (('BRUSH_ENSO', 'enso'), ('BRUSH_STROKE', 'stroke')):
        e = bar[key]
        lines += [f"export const {name} = {{", f"  viewBox: '0 0 {e['w']} {e['h']}',", f'  markup: {json.dumps(e["markup"])},', '};', '']
    open(MODULE, 'w').write('\n'.join(lines))
    print(f'brushIcons.js {os.path.getsize(MODULE) / 1024:.1f} KB')


main()
