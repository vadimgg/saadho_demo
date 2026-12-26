"""
Traces the bottom bar's brush icons, and the enso that rings the current tab, for the painted
looks of the bar (tabbar-brush.css, and the archived looks in archive/nav/tabbar-looks.css),
from the two paintings in ../assests/tab-brush:
  icons.png  the five icons brushed in gold on brown paper, in a row (2172x724): the home under
             its arch, the sun rising over the water, the lotus, the joined palms, and Menu's
             three strokes
  enso.png   the enso, a ring brushed in copper on white (1268x1241)
and Menu's icon in its archived drawings (archive/nav/menu-icons.css), each brushed in gold on dark paper:
  menu-mark.png       the logo's mark, its dot over two waves, in a light hand (375x261)
  menu-mark-bold.png  the same mark, fuller, its dot larger (351x209)
  menu-waves.png      two waves, and beside them the x they become (1774x887)
and one more, painted with the client's brush rather than traced from a painting of its own: the
logo's two waves, as the old menu icon draws them (WaveIcon.jsx), and the x they cross into,
each wave one of Menu's strokes bent to its line (menu-logo-waves.svg, -close.svg).

Into src/components/nav/tabbar/brush/ (the live look's drawings) and, for the archived looks',
src/archive/nav/brush/ (ARCHIVED), one SVG each. Each is one colour (currentColor) with the
paint's strength in its opacity, so CSS can paint it in any colour: the bar uses them as masks
over its own. Each is traced (potrace) as
  wash:     a translucent, barely softened layer for the faint dry-brush wisps at the strokes'
            edges (only the paint's own wisps: not the glow round it on the paper)
  body:     the outline of the paint, cut a little under half its strength, at the opacity of
            the weakest paint in it (with the wash beneath it, so the two add up to that)
  streaks:  the stronger paint inside the body, clipped to it, in bands at set strengths, each
            a step more opaque, so the brush's streaks show in whatever colour the bar gives it
The streaks are drawn for the size the bar shows them at (a drawing ~126 device px across, a
pixel of it ~3 of the painting's), where the painting's own light and dark would blur into flat
paint: the strength is first smoothed along the brush's direction at each point (so the gold
leaf's mottle reads as bristle streaks, not noise), then its light and dark are deepened about
the paint's level nearby (measured inside the stroke only, so the outline gets no bright rim),
and where that leaves the paint thinnest the stroke is split, a dry brush's gaps.
The five icons share one artboard (ICON_W x ICON_H, a unit a pixel of the painting), each centred
across it at the height it was painted, so a row keeps the painter's sizes and line. The top one
of Menu's three strokes is traced again on its own (stroke.svg, its own tight artboard): the stroke
the current tab's words rest on. Each is
checked against its painting as it is written (how much of the paint it covers, and how far its
opacity is from the paint's strength).

Re-run this when a painting changes; never edit the SVG files by hand.
Run from prototypes/:  python3 scripts/trace-tab-brush.py   (needs Pillow, numpy, scipy,
resvg_py, and potrace on the PATH; e.g. uv run --no-project --with pillow --with numpy
--with scipy --with resvg_py python scripts/trace-tab-brush.py)
"""

import io
import os
import re
import subprocess
import tempfile

import numpy as np
import resvg_py
from PIL import Image
from scipy import ndimage as ndi
from scipy.signal import fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '../../assests/tab-brush'))
OUT = os.path.normpath(os.path.join(HERE, '../src/components/nav/tabbar/brush'))
# The drawings only an archived look uses go to the archive, beside its CSS
OUT_ARCHIVE = os.path.normpath(os.path.join(HERE, '../src/archive/nav/brush'))
ARCHIVED = {'enso', 'strokes', 'menu-mark', 'menu-mark-bold', 'menu-waves', 'menu-close'}

S = 2                                   # traced at S x the painting's resolution
P = 16                                  # room round each drawing, painting px
OPT = '2'                               # potrace's curve tolerance: fewer nodes for a small icon
BODY_F = 0.42                           # the outline: this share of the paint's strength
# The wisps: from this share of it up to the outline, within REACH painting px of the strokes.
# Not fainter: below it is the glow round the strokes on the paper, which made a soft halo
WASH, REACH = 0.26, 2
# The paint's opacity by its strength (share of it: the opacity from there up), the first the
# body's. Its weakest is a little over half: lower, the ground shows through the thin paint and
# dulls it (the gold went muddy over the rust); higher flattens the streaks into even paint at
# the bar's size
LEVELS = [(BODY_F, 0.6), (0.55, 0.78), (0.68, 0.92), (0.8, 1)]
SIGMA = 0.5                             # the strength's smoothing before it is cut, painting px
# The streaks drawn for the bar's size (above), painting px: the brush's direction over ALONG[0],
# the strength smoothed ALONG[1] along it and ALONG[2] across; then deepened DEEPEN[1] times its
# difference from the paint's level over DEEPEN[0]; and split where that falls under the
# outline's own cut, in gaps of GAP painting px or more (smaller would speckle)
ALONG = (5, 3, 0.4)
DEEPEN = (1.5, 2.5)
GAP = 6
SOFT = 0.35                             # the streaks' softening in the SVG, units (smooths
WASH_SOFT = 0.35                        # the bands' steps drawn large; ~0.13 device px in the bar)
HOLE = 3                                # specks of bare paper in a stroke up to this many painting
                                        # px are paint; larger are the brush's gaps, kept

# The icons: their row of the painting (the labels under them left out), and the artboard
ROW = (196, 462)
ICON_W, ICON_H = 340, ROW[1] - ROW[0]
# name: the stretch of the painting it's in (x0, x1, px)
ICONS = {
    'home': (40, 405),
    'sun': (465, 835),
    'lotus': (915, 1250),
    'palms': (1350, 1695),
    'strokes': (1810, 2115),
}
STROKE = (1838, 2092, 254, 306)         # the top one of Menu's strokes: x0, x1, y0, y1, painting px
ENSO_SCALE = 0.4                        # the enso brought down to this, ample for a ring ~50px across
# Menu's studies: painting -> its drawings, (name, the stretch of the painting it's in: x0, x1,
# px, or None for all of it). Each painting is brought to the size the row's drawings were
# painted at (its first drawing as wide as their paint, on average: Menu's strokes are narrower
# but heavier, three full strokes, where a mark of a dot and two thin waves would look small at
# their width), and every drawing centred where the strokes are, on the icons' artboard
MENUS = {
    'menu-mark.png': [('menu-mark', None)],
    'menu-mark-bold.png': [('menu-mark-bold', None)],
    'menu-waves.png': [('menu-waves', (0, 887)), ('menu-close', (887, 1774))],
}
# Menu's logo-waves study: the logo's two waves in the old icon's own geometry (WaveIcon.jsx's WAVES
# and CROSSED, in its 28-unit box: the shorter wave on top, each dipping in the middle), painted
# with two of Menu's strokes (STROKES_ROWS: their rows of icons.png, top to bottom), each bent
# along its wave so it keeps its brush, its dry ends and streaks. The bottom wave is as wide as
# the row's drawings; the rest follows in proportion
LOGO_BOX = 28
LOGO_WAVES = [(14, 10.2, 15.5, 1.4, 2.15), (14, 17.3, 22, 1.75, 2.35)]   # x, y, len, sag, w
LOGO_CROSS = (21, 2.15)                 # len, w: each turned 45 degrees about the box's centre
LOGO_WEIGHT = 1.2                       # the brush a little fuller than the old line, for its grain
STROKES_ROWS = [(258, 302), (310, 354), (359, 415)]

TOK = re.compile(r'[MmLlCcZz]|-?\d*\.?\d+(?:e-?\d+)?')


def num(v):
    t = f'{v:.1f}'.rstrip('0').rstrip('.')
    t = '0' if t in ('-0', '') else t
    if t.startswith('0.'):
        return t[1:]
    if t.startswith('-0.'):
        return '-' + t[2:]
    return t


def pair(dx, dy):
    a, b = num(dx), num(dy)
    return a + ('' if b.startswith('-') else ' ') + b


def trace(mask, ox, oy):
    """potrace a boolean mask (at S x, y down) -> compact path data on the artboard, whole units
    offset by (ox, oy)."""
    h, w = mask.shape
    if not mask.any():
        return ''
    with tempfile.TemporaryDirectory() as td:
        pbm = os.path.join(td, 'm.pbm')
        Image.fromarray((~mask).astype(np.uint8) * 255).convert('1').save(pbm)
        svg = subprocess.run(['potrace', pbm, '-b', 'svg', '-o', '-', '-t', '12', '-a', '1.1',
                              '-O', OPT, '--flat'], capture_output=True, text=True, check=True).stdout
    tx, ty, sx, sy = map(float, re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', svg).groups())
    k = w / float(re.search(r'width="([\d.]+)pt"', svg).group(1)) / S
    X = lambda x: round((tx + sx * x) * k + ox)
    Y = lambda y: round((ty + sy * y) * k + oy)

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
                ax, ay = X(x), Y(y)
                parts.append('M' + pair(ax, ay) if px is None else 'm' + pair(ax - px, ay - py))
                px, py = ax, ay; start = (ax, ay); cmd = 'l' if cmd == 'm' else 'L'
            elif cmd in 'Ll':
                x = float(toks[i]) + (cx if cmd == 'l' else 0); y = float(toks[i + 1]) + (cy if cmd == 'l' else 0); i += 2
                cx, cy = x, y
                ax, ay = X(x), Y(y)
                parts.append('l' + pair(ax - px, ay - py)); px, py = ax, ay
            else:
                pts = [(float(toks[i + 2 * j]), float(toks[i + 2 * j + 1])) for j in range(3)]; i += 6
                if cmd == 'c':
                    pts = [(a_ + cx, b_ + cy) for a_, b_ in pts]
                cx, cy = pts[-1]
                ab = [(X(x), Y(y)) for x, y in pts]
                parts.append('c' + ' '.join(pair(ax - px, ay - py) for ax, ay in ab))
                px, py = ab[-1]
    return ''.join(parts)


zoom = lambda a: ndi.zoom(a, S, order=3, grid_mode=True, mode='nearest')


def paint_box(d):
    """The box round a drawing's paint (its strong paint, not the wisps): x0, x1, y0, y1."""
    m = d > BODY_F * np.percentile(d, 99.5)
    rows = np.nonzero(m.any(1))[0]; cols = np.nonzero(m.any(0))[0]
    return cols[0], cols[-1] + 1, rows[0], rows[-1] + 1


def bend(d, length, sag, weight, turn=0.0):
    """One of the client's strokes `d` (strength, painting px, laid left to right) bent along a
    logo wave and given its shape (WaveIcon.jsx's: its middle `sag` below its ends, fullest in
    the middle and tapering to round ends, a touch heavier where the brush lands, on the left),
    `length` end to end and `weight` thick at its fullest (artboard units), turned `turn`
    degrees; on a square canvas of its own, the wave's middle at the canvas's centre. The wave's
    outline is the old icon's, round ends and all; the brush fills it: the body of the stroke
    (past where the brush lands, short of its dry tail) laid along it, so its streaks run with
    the wave and its own dry edges are the wave's edges."""
    paint = d > BODY_F * np.percentile(d, 99.5)
    cols = np.nonzero(paint.any(0))[0]
    c0, c1 = cols[0], cols[-1] + 1
    a0, a1 = c0 + 0.08 * (c1 - c0), c1 - 0.15 * (c1 - c0)
    # the stroke's own centre line, its wobble smoothed away so the wave's line is the one seen
    rows = np.arange(d.shape[0], dtype=np.float32)[:, None]
    centre = ndi.gaussian_filter1d((d * rows).sum(0) / (d.sum(0) + 1e-6), 12)
    half_src = float(np.median(paint[:, round(a0):round(a1)].sum(0))) / 2
    r = int(length / 2 + sag + weight * 2 + 12)
    Y, X = np.mgrid[-r:r + 1, -r:r + 1].astype(np.float32)
    t = np.radians(turn)
    X, Y = X * np.cos(t) + Y * np.sin(t), -X * np.sin(t) + Y * np.cos(t)
    u = X / (length / 2)
    uc = np.clip(u, -1, 1)
    v = 1 - uc * uc
    line = sag * (v * v - 0.5)
    half = weight / 2 * (0.64 + 0.36 * np.sqrt(v)) * (1 - 0.09 * uc)
    # past either end, a round cap: the paint keeps within a half circle of the end's half-width
    past = (np.abs(u) - 1).clip(0) * length / 2
    half = np.where(past > 0, np.sqrt(np.clip(half * half - past * past, 0, None)), half)
    sx = a0 + (uc + 1) / 2 * (a1 - a0)
    sy = np.interp(sx, np.arange(d.shape[1]), centre) + (Y - line) * half_src / np.maximum(half, 1e-3)
    # nothing past the caps (where the outline has no width, the line itself would still find paint)
    return ndi.map_coordinates(d, [sy, sx], order=1, mode='constant', cval=0) * (half > 0)


def lay(canvas, piece, cx, cy):
    """Lay `piece` (a square, its middle at its centre) on `canvas` with its middle at (cx, cy),
    the stronger paint showing where two overlap."""
    h = piece.shape[0] // 2
    y0, x0 = round(cy) - h, round(cx) - h
    view = canvas[y0:y0 + piece.shape[0], x0:x0 + piece.shape[1]]
    np.maximum(view, piece, out=view)


def along_brush(a, reach, along, across, turns=16):
    """`a` (at S x) smoothed along the brush's own direction at each point, `along` by `across`
    (S px): the stroke's direction from the strength's structure tensor over `reach`, and the
    smoothing a blend of the two nearest of `turns` elongated Gaussians."""
    gy, gx = np.gradient(ndi.gaussian_filter(a, 0.7 * S))
    jxx, jyy, jxy = (ndi.gaussian_filter(p, reach) for p in (gx * gx, gy * gy, gx * gy))
    # the gradient's main direction is across the stroke: along it is a quarter turn on
    theta = np.mod(0.5 * np.arctan2(2 * jxy, jxx - jyy) + np.pi / 2, np.pi)
    r = int(3 * along) + 1
    yy, xx = np.mgrid[-r:r + 1, -r:r + 1].astype(np.float32)
    pos = theta / np.pi * turns
    out = np.zeros_like(a)
    for k in range(turns):
        t = k * np.pi / turns
        u, v = xx * np.cos(t) + yy * np.sin(t), -xx * np.sin(t) + yy * np.cos(t)
        kernel = np.exp(-0.5 * (u / along) ** 2 - 0.5 * (v / across) ** 2)
        weight = np.clip(1 - np.abs((pos - k + turns / 2) % turns - turns / 2), 0, None)
        out += weight * fftconvolve(a, kernel / kernel.sum(), mode='same')
    return out


def keep_big(m, min_px):
    lab, n = ndi.label(m)
    if not n:
        return m
    sizes = ndi.sum(m, lab, range(1, n + 1))
    return np.isin(lab, 1 + np.nonzero(sizes >= min_px)[0])


def layers(d, ox, oy):
    """A drawing's layers from its paint strength `d` (painting px, 0 = bare ground), traced onto
    the artboard with the crop's corner at (ox, oy)."""
    paint0 = keep_big(d > BODY_F * np.percentile(d, 99.5), 6)
    core = float(np.percentile(d[paint0], 90))
    dU = ndi.gaussian_filter(zoom(d), SIGMA * S)
    body = keep_big(dU > BODY_F * core, 10 * S * S)
    # a speck of bare paper inside a stroke is still the stroke; a longer gap is the brush's own
    holes = ndi.binary_fill_holes(body) & ~body
    body |= holes & ~keep_big(holes, HOLE * S * S)
    # the streaks' strength, for the bar's size (ALONG, DEEPEN): its level nearby is the
    # stroke's alone, so the edge of the paint doesn't read as a dip in it
    st = along_brush(dU, ALONG[0] * S, ALONG[1] * S, ALONG[2] * S)
    inside = body.astype(np.float32)
    level = ndi.gaussian_filter(st * inside, DEEPEN[0] * S) / np.maximum(ndi.gaussian_filter(inside, DEEPEN[0] * S), 1e-3)
    st += DEEPEN[1] * (st - level)
    # the dry brush's gaps, through the body and its wisps
    gaps = keep_big(body & (st < BODY_F * core), GAP * S * S)
    body &= ~gaps
    # wisps: the faint paint round the strokes, translucent, kept to near the strokes
    reach = ndi.binary_dilation(body, iterations=REACH * S)
    a_wash = (WASH + BODY_F) / 2
    m = keep_big(reach & (dU > WASH * core) & ~gaps, 3 * S * S)
    washes = [dict(opacity=round(a_wash, 3), d=trace(m, ox, oy))]
    # the body over the wash adds up to its weakest paint; stronger paint laid over it a step
    # at a time
    a_prev = LEVELS[0][1]
    body_opacity = 1 - (1 - a_prev) / (1 - a_wash)
    streaks = []
    for f, a_tot in LEVELS[1:]:
        m = keep_big(ndi.binary_opening(body & (st >= f * core), iterations=1), 6 * S * S)
        streaks.append(dict(opacity=round(1 - (1 - a_tot) / (1 - a_prev), 3), d=trace(m, ox, oy)))
        a_prev = a_tot
    return dict(body=dict(opacity=round(body_opacity, 3), d=trace(body, ox, oy)),
                washes=[w for w in washes if w['d']], streaks=[s for s in streaks if s['d']])


def svg_of(name, j, w, h):
    p = name
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" fill="currentColor">',
           '<defs>',
           f'<filter id="{p}-soft" filterUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}"><feGaussianBlur stdDeviation="{SOFT}"/></filter>',
           f'<filter id="{p}-wash" filterUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}"><feGaussianBlur stdDeviation="{WASH_SOFT}"/></filter>',
           f'<clipPath id="{p}-clip"><use href="#{p}-body"/></clipPath>',
           '</defs>']
    if j['washes']:
        out.append(f'<g filter="url(#{p}-wash)">')
        out += [f'<path fill-opacity="{x["opacity"]}" d="{x["d"]}"/>' for x in j['washes']]
        out.append('</g>')
    out.append(f'<path id="{p}-body" fill-opacity="{j["body"]["opacity"]}" d="{j["body"]["d"]}"/>')
    if j['streaks']:
        out.append(f'<g clip-path="url(#{p}-clip)"><g filter="url(#{p}-soft)">')
        out += [f'<path fill-opacity="{x["opacity"]}" d="{x["d"]}"/>' for x in j['streaks']]
        out.append('</g></g>')
    out += ['</svg>', '']
    return '\n'.join(out)


def alpha_of(svg, w, h):
    png = resvg_py.svg_to_bytes(svg_string=svg, width=w, height=h)
    return np.asarray(Image.open(io.BytesIO(bytes(png))).convert('RGBA'))[..., 3].astype(np.float32) / 255


def write(name, j, w, h, d, ox, oy):
    """Write the SVG, and check it against the paint it was traced from (on the artboard)."""
    svg = svg_of(name, j, w, h)
    open(os.path.join(OUT_ARCHIVE if name in ARCHIVED else OUT, name + '.svg'), 'w').write(svg)
    a = alpha_of(svg, w, h)
    # the paint's strength on the artboard, as the opacity it should have
    core = float(np.percentile(d[d > BODY_F * np.percentile(d, 99.5)], 90))
    ref = np.zeros((h, w), np.float32)
    ys, xs = slice(max(0, -oy), min(d.shape[0], h - oy)), slice(max(0, -ox), min(d.shape[1], w - ox))
    ref[ys.start + oy:ys.stop + oy, xs.start + ox:xs.stop + ox] = np.clip(d[ys, xs] / core, 0, 1)
    paint = ref > 0.5
    # covered: painted at all (the weakest paint is drawn a little over half, LEVELS)
    print(f'{name:8s} {len(svg) / 1024:5.1f} KB  covers {(a[paint] > 0.3).mean():.0%} of the paint, '
          f'{((a > 0.5) & ~(ref > 0.2)).sum() / max(1, paint.sum()):.0%} outside it, '
          f'opacity off by {np.abs(a - ref)[ref > 0.1].mean():.2f}', flush=True)


os.makedirs(OUT, exist_ok=True)
os.makedirs(OUT_ARCHIVE, exist_ok=True)

# The icons: gold on brown paper. Strength is lightness over the bare paper's
im = np.asarray(Image.open(os.path.join(SRC, 'icons.png')).convert('RGB')).astype(np.float32)
L = im.mean(-1)
ground = float(np.median(L[ROW[0]:ROW[1]]))
boxes = {}
for name, (x0, x1) in ICONS.items():
    d = np.clip(L[ROW[0]:ROW[1], x0:x1] - ground, 0, None)
    # centred across the artboard on its paint
    c0, c1, r0, r1 = paint_box(d)
    ox = round(ICON_W / 2 - (c0 + c1) / 2)
    boxes[name] = (c0 + ox, c1 + ox, r0, r1)
    j = layers(d, ox, 0)
    write(name, j, ICON_W, ICON_H, d, ox, 0)

# Menu's studies, gold on dark paper as the icons are: strength is lightness over the paper's
sx0, sx1, sy0, sy1 = boxes['strokes']
row_w = np.mean([x1 - x0 for name, (x0, x1, _, _) in boxes.items() if name != 'strokes'])
for painting, drawings in MENUS.items():
    src = Image.open(os.path.join(SRC, painting)).convert('RGB')
    scale = None
    for name, span in drawings:
        part = src if span is None else src.crop((span[0], 0, span[1], src.height))
        if scale is None:
            Lp = np.asarray(part).astype(np.float32).mean(-1)
            c0, c1, _, _ = paint_box(np.clip(Lp - np.median(Lp), 0, None))
            scale = row_w / (c1 - c0)
        part = part.resize((round(part.width * scale), round(part.height * scale)), Image.LANCZOS)
        Lp = np.asarray(part).astype(np.float32).mean(-1)
        d = np.clip(Lp - np.median(Lp), 0, None)
        c0, c1, r0, r1 = paint_box(d)
        ox = round((sx0 + sx1) / 2 - (c0 + c1) / 2)
        oy = round((sy0 + sy1) / 2 - (r0 + r1) / 2)
        write(name, layers(d, ox, oy), ICON_W, ICON_H, d, ox, oy)

# Menu's logo-waves study: the logo's waves (the top and bottom of Menu's strokes, the lower the heavier), and
# the x they cross into (the top and the middle one laid straight), in the old icon's proportions
# (the bottom wave's round ends, each half its end's width, count in its width)
k = row_w / (LOGO_WAVES[1][2] + 0.64 * LOGO_WAVES[1][4] * LOGO_WEIGHT)
src = [np.clip(L[r0:r1, ICONS['strokes'][0]:ICONS['strokes'][1]] - ground, 0, None) for r0, r1 in STROKES_ROWS]
drawings = {
    'menu-logo-waves': [(src[0], LOGO_WAVES[0], 0), (src[2], LOGO_WAVES[1], 0)],
    'menu-logo-waves-close': [(src[0], (LOGO_BOX / 2, LOGO_BOX / 2, LOGO_CROSS[0], 0, LOGO_CROSS[1]), 45),
                        (src[1], (LOGO_BOX / 2, LOGO_BOX / 2, LOGO_CROSS[0], 0, LOGO_CROSS[1]), -45)],
}
for name, strokes in drawings.items():
    side = round(LOGO_BOX * k * 2.5)        # ample for the waves, turned or not, and their wisps
    d = np.zeros((side, side), np.float32)
    for stroke, (x, y, length, sag, w), turn in strokes:
        piece = bend(stroke, length * k, sag * k, w * k * LOGO_WEIGHT, turn)
        lay(d, piece, side / 2 + (x - LOGO_BOX / 2) * k, side / 2 + (y - LOGO_BOX / 2) * k)
    c0, c1, r0, r1 = paint_box(d)
    ox = round((sx0 + sx1) / 2 - (c0 + c1) / 2)
    oy = round((sy0 + sy1) / 2 - (r0 + r1) / 2)
    write(name, layers(d, ox, oy), ICON_W, ICON_H, d, ox, oy)

x0, x1, y0, y1 = STROKE
d = np.clip(L[y0:y1, x0:x1] - ground, 0, None)
write('stroke', layers(d, 0, 0), x1 - x0, y1 - y0, d, 0, 0)

# The enso: copper, cut out (transparent round it). Strength is its cover, deepened by how much
# blue the copper takes from white, so the darker streaks are the stronger paint
im = Image.open(os.path.join(SRC, 'enso.png')).convert('RGBA')
im = im.resize((round(im.width * ENSO_SCALE), round(im.height * ENSO_SCALE)), Image.LANCZOS)
px = np.asarray(im).astype(np.float32)
d = px[..., 3] / 255 * (255 - px[..., 2])
rows = np.nonzero((d > 40).any(1))[0]; cols = np.nonzero((d > 40).any(0))[0]
side = max(rows[-1] - rows[0], cols[-1] - cols[0]) + 1 + 2 * P
ox = round(side / 2 - (cols[0] + cols[-1] + 1) / 2)
oy = round(side / 2 - (rows[0] + rows[-1] + 1) / 2)
write('enso', layers(d, ox, oy), side, side, d, ox, oy)
