"""
Traces the client's marks brushed in gold leaf on a dark ground into SVGs, from the paintings
in ../assests/gold-marks. Two to set under a title (the poem's, in VerseChant's studies):
  moon-over-waves.png      a full moon, or the bindu, over two brushed waves, the logo's two
                           waves (351x239)
  tripundra-bindu.png      the tripundra as three long brushed bands, the middle one broken by
                           the bindu (334x254)
and four markers, each standing in for the brush's flame or bead (Ornament's mark sets):
  flame-two-tongues.png    a tall flame of two brushed tongues, the smaller inside the curve of
                           the larger (287x487)
  flame-three-tongues.png  a flame of three nested tongues, in a paler, sepia leaf (269x409)
  rudraksha-tassel.png     the bead as a brushed ring, open at its top left, a tassel of three
                           strokes hanging under it (351x444)
  rudraksha-faces.png      the bead as its faces (mukhi): four curved strokes making a sphere
                           (442x334)
into src/paintings/gold-marks (assets.js GOLD_MARKS), each in two forms:
  <name>.svg      gold: the gold leaf in its own tones, on transparency
  <name>-ink.svg  ink: the paint as one shape, filled with currentColor, so the page colours it
                  (a flame's in Ornament's gold, o-gold, as the brush's flame is)
All are drawn at one scale (SCALE: a disc is the same size in the two title marks), cropped to
the paint, and laid out for Ornament, which draws them inline. The title marks are at their
real size (a unit is a px): the strokes, then the disc in a group of its own (o-dab), so the
strokes are wiped on the way the brush went and the disc put down after them, as the
tripundra's bindu is. A marker is drawn in the box of the brush's marker it stands in for (its
width and height, the flame's 10 x 14 and the bead's 10 x 10 in ornaments.js), its paint where
the brush's sits in it, filling a little more of it, so it takes the same room wherever a page
puts one; the viewBox keeps
the trace's own units. Its strokes are painted on one by one, as the emblems are: each stroke's
paint is seen through a mask of its centre line (o-k), drawn along it from where the brush set
down, at its own moment (--t) and pace (--d), both shares of the ornament's painting time
(ornament.css). The centre lines are drawn here by hand (STROKES); every bit of paint belongs to
the stroke whose line is nearest, and its mask's line is as wide as that stroke's paint reaches.
The masks' ids are __ID__-<n>, made unique wherever the mark is drawn (Ornament.jsx).

The paint is warm and light and the ground dark, so lightness tells them apart. The gold is
traced (potrace) as
  wash:   translucent layers for the faint dry-brush wisps at the strokes' edges
  body:   the outline of the paint, cut low enough that the leaf's darker streaks stay paint
  tones:  lighter leaf inside the body, in bands of its lightness, each in its own median
          colour
then its colours are matched once to the painting's (the mean colour of the paint, rendered
with resvg). The ink is the body alone. No glow and no ground (the painting's ground and the
shadows the leaf casts on it are left out), and no filters, so a mark can be laid inline any
number of times. Re-run this when a painting changes; never edit the SVG files by hand.

The paintings are small (the disc about 30px across, a flame about 360px tall), so the traces
hold what is there at about three times the size the title marks are drawn at; larger originals
would give the dry-brush edges more of their grain.

Run from prototypes/:
  uv run --no-project --with pillow --with numpy --with scipy --with resvg_py python3 scripts/trace-gold-marks.py
(needs potrace on the PATH). Pass mark names, comma-separated, to trace only those.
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
SRC = os.path.normpath(os.path.join(HERE, '../../assests/gold-marks'))
OUT = os.path.normpath(os.path.join(HERE, '../src/paintings/gold-marks'))

S = 4                                  # traced at S x the painting's resolution
SCALE = 0.4                            # the real size: px to a painting px (every mark alike)
PAD = 3                                # room round the paint, painting px
PAINT_L = 90                           # lighter than this is surely paint (the ground is 15 to 30)
BODY_F = 0.3                           # the outline: this share of the paint's strength
LEAF_F = 0.6                           # the leaf at full strength, which its colours are read from
WASH = (0.14, 0.22)                    # the wisps: from these shares of it up to the outline
WASH_SIGMA = 0.5                       # how far the wisps are smoothed, painting px
QUANTS = [0, .35, .7, .9, 1]           # the tone bands, by quantile of the leaf's lightness
TONE_SIGMA = (0.6, 1.6)                # how far the tones are smoothed, painting px: down,
                                       # and along the strokes, which run across (a mark's
                                       # `along` turns it for strokes that run up and down)
TONE_MIN = 4                           # a tone's smallest patch, painting px
SPECK = 3                              # a fleck of paint of this many painting px or more is kept
HOLE = 40                              # gaps in a stroke up to this many painting px are paint
OPT = '1.2'                            # potrace's curve tolerance
Q = 10                                 # paths on a grid of 1/Q px
MARKER_Q = 2                           # a marker's on a coarser one: its box is about 170 units
                                       # tall and drawn at most a few dozen px, so half a unit
                                       # is a tenth of a px, and the paths half as long
SEAM = 1                               # where two strokes' paint meets, each reaches this many
                                       # painting px over the other, so the ink shows no seam
REACH = 2                              # a stroke's mask line reaches this far past its paint,
                                       # painting px

# The marks. A title mark names its disc's box (x0, x1, y0, y1 in the painting's px), which is
# put down after its strokes. A marker names
#   box:     the brush marker's box it is drawn in (width, height: ornaments.js), and where
#            its paint goes in it: along 'x' or 'y', from lo to hi, centred the other way. A
#            little more of the box than the brush's paint fills (the flame's 1.2 to 12.6, the
#            bead's 1 to 9.1), as open brushed strokes weigh less than its solid flame and bead. `fit`, a box of the painting's px, is what is
#            fitted, when not all the paint: the ring, so the tassel hangs below the box as a
#            tassel hangs below a bead
#   ink:     the class its ink takes (o-gold: Ornament's gold, as the brush's flame)
#   along:   'y' where the strokes run up and down (the tones are smoothed along them)
#   strokes: each stroke's centre line, from where the brush set down, in the painting's px,
#            with its moment t and its pace d (shares of the ornament's painting time): a
#            flame's tongues rise from their foot, the larger first; the ring is drawn round,
#            its upper arc then the long one, the tassel last; the faces one after another
MARKS = {
    'moon-over-waves': dict(src='moon-over-waves.png', disc=(150, 194, 46, 90)),
    'tripundra-bindu': dict(src='tripundra-bindu.png', disc=(148, 188, 100, 142)),
    'flame-two-tongues': dict(
        src='flame-two-tongues.png', box=(10, 14, 'y', .7, 13.3), ink='o-gold', along='y',
        strokes=[
            (0, .8, [(158, 404), (135, 388), (103, 352), (80, 305), (76, 262), (95, 226), (130, 192),
                     (165, 163), (192, 128), (199, 98), (186, 68), (164, 45)]),
            (.45, .65, [(156, 385), (152, 356), (165, 326), (190, 304), (218, 283), (234, 258), (232, 228),
                        (214, 198)]),
        ]),
    'flame-three-tongues': dict(
        src='flame-three-tongues.png', box=(10, 14, 'y', .7, 13.3), ink='o-gold', along='y',
        strokes=[
            (0, .8, [(165, 401), (120, 390), (75, 366), (42, 326), (30, 280), (42, 230), (70, 190),
                     (100, 155), (125, 118), (138, 82), (122, 34)]),
            (.35, .6, [(152, 373), (190, 352), (214, 315), (222, 265), (212, 220), (194, 183), (174, 146)]),
            (.4, .5, [(127, 343), (128, 305), (140, 268), (160, 235), (178, 205)]),
            (.75, .4, [(147, 374), (146, 345), (152, 318), (166, 295)]),
        ]),
    'rudraksha-tassel': dict(
        src='rudraksha-tassel.png', box=(10, 10, 'x', .5, 9.5), fit=(60, 295, 75, 295), ink='o-ink',
        strokes=[
            (0, .45, [(72, 196), (82, 160), (105, 125), (140, 98), (185, 86), (215, 90), (242, 101)]),
            (.3, .7, [(250, 118), (274, 150), (285, 190), (275, 232), (245, 262), (200, 282), (150, 284),
                      (110, 268), (88, 240), (85, 212), (96, 195)]),
            (1, .35, [(168, 303), (150, 335), (120, 378)]),
            (1.1, .35, [(178, 303), (178, 350), (179, 406)]),
            (1.2, .35, [(188, 303), (212, 338), (246, 373)]),
        ]),
    'rudraksha-faces': dict(
        src='rudraksha-faces.png', box=(10, 10, 'x', .4, 9.6), ink='o-ink', along='y',
        strokes=[
            (0, .5, [(202, 37), (150, 55), (112, 90), (92, 140), (95, 190), (110, 225), (123, 248)]),
            (.3, .5, [(216, 82), (195, 102), (176, 135), (180, 165), (170, 200), (166, 240), (186, 285)]),
            (.6, .5, [(266, 86), (276, 120), (295, 165), (300, 200), (286, 240), (256, 270), (220, 289)]),
            (.9, .5, [(260, 42), (300, 60), (336, 95), (355, 140), (356, 180), (345, 216)]),
        ]),
}
ONLY = set(sys.argv[1].split(',')) if len(sys.argv) > 1 else None

TOK = re.compile(r'[MmLlCcZz]|-?\d*\.?\d+(?:e-?\d+)?')
hexc = lambda rgb: '#%02x%02x%02x' % tuple(int(round(min(255, max(0, v)))) for v in rgb)
zoom = lambda a, o=3: ndi.zoom(a, S, order=o, grid_mode=True, mode='nearest')


def num(v):
    """A coordinate on the grid of 1/Q px, as short as it can be written."""
    t = f'{round(v * Q) / Q:.1f}'.rstrip('0').rstrip('.')
    t = '0' if t in ('-0', '') else t
    return t.replace('0.', '.', 1) if t.startswith(('0.', '-0.')) else t


def seq(*vs):
    """Coordinates in a row, a space only where no minus sign parts them."""
    out = ''
    for v in map(num, vs):
        out += v if not out or v.startswith('-') else ' ' + v
    return out


def trace(mask, q=Q):
    """potrace a boolean mask (the crop at S x, y down) -> path data in px at the real size, on
    a grid of 1/q px, each point relative to the one before."""
    h, w = mask.shape
    if not mask.any():
        return ''
    with tempfile.TemporaryDirectory() as td:
        pbm = os.path.join(td, 'm.pbm')
        Image.fromarray((~mask).astype(np.uint8) * 255).convert('1').save(pbm)
        svg = subprocess.run(['potrace', pbm, '-b', 'svg', '-o', '-', '-t', '12', '-a', '1.1',
                              '-O', OPT, '--flat'], capture_output=True, text=True, check=True).stdout
    tx, ty, sx, sy = map(float, re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', svg).groups())
    k = w / float(re.search(r'width="([\d.]+)pt"', svg).group(1)) / S * SCALE
    snap = lambda v: round(v * q) / q
    X = lambda x: snap((tx + sx * x) * k)
    Y = lambda y: snap((ty + sy * y) * k)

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
                parts.append('M' + seq(ax, ay) if px is None else 'm' + seq(ax - px, ay - py))
                px, py = ax, ay; start = (ax, ay); cmd = 'l' if cmd == 'm' else 'L'
            elif cmd in 'Ll':
                x = float(toks[i]) + (cx if cmd == 'l' else 0); y = float(toks[i + 1]) + (cy if cmd == 'l' else 0); i += 2
                cx, cy = x, y
                ax, ay = X(x), Y(y)
                parts.append('l' + seq(ax - px, ay - py)); px, py = ax, ay
            else:
                pts = [(float(toks[i + 2 * j]), float(toks[i + 2 * j + 1])) for j in range(3)]; i += 6
                if cmd == 'c':
                    pts = [(a_ + cx, b_ + cy) for a_, b_ in pts]
                cx, cy = pts[-1]
                ab = [(X(x), Y(y)) for x, y in pts]
                parts.append('c' + seq(*(v for ax, ay in ab for v in (ax - px, ay - py))))
                px, py = ab[-1]
    return ''.join(parts)


def keep_big(m, min_px):
    lab, n = ndi.label(m)
    if not n:
        return m
    sizes = ndi.sum(m, lab, range(1, n + 1))
    return np.isin(lab, 1 + np.nonzero(sizes >= min_px)[0])


def painting(src):
    return np.asarray(Image.open(os.path.join(SRC, src)).convert('RGB')).astype(np.float32)


def strength(img):
    """How strongly each pixel is paint: its lightness over the ground's (0 on the ground, the
    leaf's lightest at about core), the ground's colour, and the paint's strength (core)."""
    L = img.mean(-1)
    paint0 = keep_big(L > PAINT_L, 6)
    near = ndi.binary_dilation(paint0, iterations=4)
    d = L - float(np.median(L[~near]))
    return d, np.median(img[~near], 0), float(np.percentile(d[paint0], 90)), paint0


def bezier(pts):
    """A smooth line through pts (Catmull-Rom, as cubic Béziers): [(p0, c1, c2, p1), …]."""
    p = [np.array(v, np.float64) for v in pts]
    tan = [(p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]) / 2 for i in range(len(p))]
    return [(p[i], p[i] + tan[i] / 3, p[i + 1] - tan[i + 1] / 3, p[i + 1]) for i in range(len(p) - 1)]


def along(segs, n=24):
    """Points along a line of Béziers, n to a segment."""
    t = np.linspace(0, 1, n, endpoint=False)[:, None]
    out = [(1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d for a, b, c, d in segs]
    return np.concatenate(out + [segs[-1][3][None]])


def owners(shape, strokes, X0, Y0):
    """Which stroke each pixel of the crop (at S x) belongs to: the one whose centre line is
    nearest; and how far that line is."""
    dist = []
    for _, _, pts in strokes:
        line = np.ones(shape, bool)
        for x, y in along(bezier(pts), 96):
            i, j = int(round((y - Y0) * S)), int(round((x - X0) * S))
            if 0 <= i < shape[0] and 0 <= j < shape[1]:
                line[i, j] = False
        dist.append(ndi.distance_transform_edt(line))
    dist = np.stack(dist)
    return dist.argmin(0), dist


def build(name, spec, gain=(1, 1, 1)):
    """One mark's layers, cropped to its paint, each part's apart: a title mark's strokes and
    its disc, or a marker's strokes."""
    img = painting(spec['src'])
    d, bg, core, paint0 = strength(img)
    # the crop: round the paint and its wisps
    ys, xs = np.nonzero(ndi.binary_dilation(paint0, iterations=2) & (d > WASH[0] * core))
    X0, X1 = max(0, xs.min() - PAD), min(img.shape[1], xs.max() + 1 + PAD)
    Y0, Y1 = max(0, ys.min() - PAD), min(img.shape[0], ys.max() + 1 + PAD)
    crop, d = img[Y0:Y1, X0:X1], d[Y0:Y1, X0:X1]
    dU = ndi.gaussian_filter(zoom(d), 0.3 * S)
    dW = ndi.gaussian_filter(zoom(d), WASH_SIGMA * S)
    body = keep_big(dU > BODY_F * core, SPECK * S * S)
    # the leaf's darker streaks inside a stroke are still the stroke: fill its small gaps
    holes = ndi.binary_fill_holes(body) & ~body
    body |= holes & ~keep_big(holes, HOLE * S * S)
    # the leaf's lightness and colour, smoothed over the leaf alone (where the paint is at full
    # strength), so the ground round a stroke doesn't darken its edges into an outline
    leaf = (body & (dU > LEAF_F * core)).astype(np.float32)
    sig = tuple(v * S for v in (TONE_SIGMA[::-1] if spec.get('along') == 'y' else TONE_SIGMA))
    # paint out of the leaf's reach (a paler leaf's broad, darker bands) takes the paint's own
    lit, paint = ndi.gaussian_filter(leaf, sig), body.astype(np.float32)
    within = lambda a, w: ndi.gaussian_filter(a * w, sig) / np.maximum(ndi.gaussian_filter(w, sig), 1e-4)
    over = lambda a: np.where(lit >= 1e-4, within(a, leaf), within(a, paint))
    LU = over(zoom(crop.mean(-1)))
    CU = np.stack([over(zoom(crop[..., c])) for c in range(3)], -1)
    # wisps: the faint paint round the strokes and the dry-brush gaps, translucent
    reach = ndi.binary_dilation(body, iterations=3 * S)
    washes, a_prev = [], 0.0
    levels = [WASH[0], WASH[1], BODY_F]
    for lo, hi in zip(levels[:-1], levels[1:]):
        m = keep_big(reach & (dW > lo * core), 2 * S * S)
        a_tot = (lo + hi) / 2
        a_k = 1 - (1 - a_tot) / (1 - a_prev)
        a_prev = a_tot
        washes.append((round(a_k, 2), m))
    # the leaf's colours: the body at the dark end, lighter tones laid inside it
    inner = ndi.binary_erosion(body, iterations=S)
    Li, Ci = LU[inner], CU[inner]
    ts = [float(np.quantile(Li, q)) for q in QUANTS]
    g = np.array(gain, np.float32)
    base = np.median(Ci[Li < ts[1]], 0) * g
    wash_col = np.median(Ci[Li < ts[2]], 0) * g
    tones = []
    for k in range(1, len(QUANTS) - 1):
        band = (Li >= ts[k]) & (Li < ts[k + 1])
        m = keep_big(ndi.binary_opening(body & (LU >= ts[k]), iterations=S // 2), TONE_MIN * S * S)
        tones.append((hexc(np.median(Ci[band], 0) * g), m))

    j = dict(name=name, X0=X0, Y0=Y0, X1=X1, Y1=Y1, w=round((X1 - X0) * SCALE, 1),
             h=round((Y1 - Y0) * SCALE, 1), bg=bg, spec=spec)
    if 'disc' in spec:
        # the disc: the paint whose middle lies in its box, and all within a few px of it
        x0, x1, y0, y1 = ((v - o) * S for v, o in zip(spec['disc'], (X0, X0, Y0, Y0)))
        lab, n = ndi.label(body)
        com = ndi.center_of_mass(body, lab, range(1, n + 1))
        ids = [i + 1 for i, (cy, cx) in enumerate(com) if x0 <= cx < x1 and y0 <= cy < y1]
        disc = ndi.binary_dilation(np.isin(lab, ids), iterations=3 * S)
        parts = [~disc, disc]
    else:
        # each stroke: the paint nearest its centre line, reaching a little over where two meet
        who, dist = owners(body.shape, spec['strokes'], X0, Y0)
        parts = [ndi.binary_dilation(who == k, iterations=SEAM * S) for k in range(len(spec['strokes']))]
        paint = body | np.logical_or.reduce([m for _, m in washes])
        # its mask line is as wide as the stroke's paint reaches from it
        j['widths'] = [(2 * (dist[k][paint & p].max() / S + REACH)) * SCALE for k, p in enumerate(parts)]
        j['view'] = view(spec, X0, Y0, body)

    q = MARKER_Q if 'strokes' in spec else Q

    def split(m):
        return [trace(m & p, q) for p in parts]

    j.update(body=(hexc(base), split(body)),
             washes=[(hexc(wash_col), a, split(m)) for a, m in washes if m.any()],
             tones=[(c, split(m)) for c, m in tones if m.any()])
    return j


def view(spec, X0, Y0, body):
    """A marker's viewBox in the trace's units: the brush marker's box, its paint (or the part
    of it `fit` names) placed where the brush's paint is in it."""
    bw, bh, axis, lo, hi = spec['box']
    ys, xs = np.nonzero(body)
    x0, x1, y0, y1 = xs.min() / S + X0, (xs.max() + 1) / S + X0, ys.min() / S + Y0, (ys.max() + 1) / S + Y0
    if 'fit' in spec:
        x0, x1, y0, y1 = spec['fit']
    x0, x1, y0, y1 = ((v - o) * SCALE for v, o in zip((x0, x1, y0, y1), (X0, X0, Y0, Y0)))
    if axis == 'y':
        u = (y1 - y0) / (hi - lo)
        vx, vy = (x0 + x1) / 2 - bw * u / 2, y0 - lo * u
    else:
        u = (x1 - x0) / (hi - lo)
        vx, vy = x0 - lo * u, (y0 + y1) / 2 - bh * u / 2
    return (vx, vy, bw * u, bh * u)


def svg(j, parts, crop=False):
    """The SVG: a title mark at its real size; a marker at its brush marker's, its paint in the
    trace's own units (or, with crop, any mark at its crop, to compare with the painting)."""
    w, h = num(j['w']), num(j['h'])
    if crop or 'view' not in j:
        head = f'viewBox="0 0 {w} {h}" width="{w}" height="{h}"'
    else:
        bw, bh = j['spec']['box'][:2]
        head = f'viewBox="{" ".join(num(v) for v in j["view"])}" width="{bw}" height="{bh}" data-draw="strokes"'
    return '\n'.join([f'<svg xmlns="http://www.w3.org/2000/svg" {head} aria-hidden="true">',
                      *parts, '</svg>', ''])


def masks(j):
    """A marker's masks: each stroke's paint is seen through its centre line, which Ornament draws
    along it (o-k, ornament.css). White where seen; stroked in the file itself too, so the SVG
    stands drawn wherever it is shown on its own. Each as large as the whole drawing and all the
    paint that reaches past its box (a tassel)."""
    x0, y0 = min(0, j['view'][0]), min(0, j['view'][1])
    x1, y1 = max(j['w'], j['view'][0] + j['view'][2]), max(j['h'], j['view'][1] + j['view'][3])
    box = f'x="{num(x0)}" y="{num(y0)}" width="{num(x1 - x0)}" height="{num(y1 - y0)}"'
    out = ['<defs>']
    for k, ((t, dur, pts), sw) in enumerate(zip(j['spec']['strokes'], j['widths'])):
        P = lambda p: ((p[0] - j['X0']) * SCALE, (p[1] - j['Y0']) * SCALE)
        segs = bezier(pts)
        d = 'M' + seq(*P(segs[0][0])) + ''.join('C' + seq(*P(b), *P(c), *P(e)) for _, b, c, e in segs)
        out.append(f'<mask id="__ID__-{k}" maskUnits="userSpaceOnUse" {box}>'
                   f'<path class="o-k" pathLength="1" fill="none" stroke="#fff" stroke-width="{num(sw)}" '
                   f'stroke-linecap="round" stroke-linejoin="round" style="--t:{t:g};--d:{dur:g}" d="{d}"/></mask>')
    out.append('</defs>')
    return out


def gold(j, crop=False):
    """The gold: each part (strokes, disc; or each stroke) its wisps, its body, then its lighter
    leaf."""
    def layers(k):
        out = [f'<path fill="{c}" fill-opacity="{a}" d="{p[k]}"/>' for c, a, p in j['washes'] if p[k]]
        out.append(f'<path fill="{j["body"][0]}" d="{j["body"][1][k]}"/>')
        out += [f'<path fill="{c}" d="{p[k]}"/>' for c, p in j['tones'] if p[k]]
        return out
    if 'disc' in j['spec']:
        return svg(j, ['<g>', *layers(0), '</g>', '<g class="o-dab">', *layers(1), '</g>'], crop)
    strokes = [line for k in range(len(j['widths']))
               for line in (f'<g mask="url(#__ID__-{k})">', *layers(k), '</g>')]
    return svg(j, [*masks(j), *strokes], crop)


def ink(j):
    """The ink: the body alone, one shape in the colour of the words round it (a flame's in
    Ornament's gold)."""
    if 'disc' in j['spec']:
        strokes, disc = j['body'][1]
        return svg(j, ['<g class="o-ink" fill="currentColor">', f'<path d="{strokes}"/>',
                       f'<path class="o-dab" d="{disc}"/>', '</g>'])
    return svg(j, [*masks(j), f'<g class="{j["spec"]["ink"]}" fill="currentColor">',
                   *(f'<path mask="url(#__ID__-{k})" d="{p}"/>' for k, p in enumerate(j['body'][1]) if p),
                   '</g>'])


def render(text, j, bg):
    """The SVG at the painting's resolution, over a ground of colour bg (drawn at its crop)."""
    w, h = j['X1'] - j['X0'], j['Y1'] - j['Y0']
    png = resvg_py.svg_to_bytes(svg_string=text, width=w * 4, height=h * 4)
    im = Image.open(io.BytesIO(bytes(png))).convert('RGBA').resize((w, h), Image.BOX)
    r = np.asarray(im).astype(np.float32) / 255
    return r[..., :3] * 255 * r[..., 3:] + np.array(bg, np.float32) * (1 - r[..., 3:])


os.makedirs(OUT, exist_ok=True)
for name, spec in MARKS.items():
    if ONLY and name not in ONLY:
        continue
    j = build(name, spec)
    # one pass of colour calibration: match the rendered paint's mean colour to the painting's,
    # inside the strokes, clear of their edges
    ref = painting(spec['src'])[j['Y0']:j['Y1'], j['X0']:j['X1']]
    paint = ndi.binary_erosion(ref.mean(-1) > PAINT_L, iterations=2)
    gain = np.clip(ref[paint].mean(0) / render(gold(j, True), j, j['bg'])[paint].mean(0), 0.85, 1.2)
    j = build(name, spec, gain)
    g, i = gold(j), ink(j)
    open(os.path.join(OUT, name + '.svg'), 'w').write(g)
    open(os.path.join(OUT, name + '-ink.svg'), 'w').write(i)
    err = np.abs(render(gold(j, True), j, j['bg'])[paint] - ref[paint]).mean()
    print(name, dict(size=(j['w'], j['h']), gold_kb=round(len(g) / 1024, 1), ink_kb=round(len(i) / 1024, 1),
                     gain=gain.round(3).tolist(), mae=round(float(err), 1), tones=len(j['tones']),
                     washes=len(j['washes'])), flush=True)
