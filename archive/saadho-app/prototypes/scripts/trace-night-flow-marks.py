"""
Traces the night's marks from the client's concept, brushed in gold and lifted off their paper,
on transparency (../assests/night-flow-marks; kept with their prompt in
ref/icons/mahashivratri/night-flow-markers/results):
  embers.png   six embers in a row (2172x724); the first is the one the concept lays across
               the thread beside each moment
  threads.png  four threads side by side (724x2172), long strokes of gold tapering at both
               ends: 1 the concept's copper one, 2 a brighter gold, 3 dry and broken, 4 fading
               out toward its foot
into SVGs in src/components/program/marks, shared by the designs that draw them:
  in gold  ember.svg and thread.svg, the ones the scenes study of the Sacred Flow of the Night
           (FlowScenes) draws on its night (MARKS). Name others to try them (ember-3,thread-2):
           they are written there too, as ember-3.svg, for a look; adopt one by changing MARKS,
           and delete the rest.
  in ink   thread-1-ink.svg …, the threads the process path (ProcessPath) lays along its way on
           the paper (INKS), one shape in currentColor so the page inks it, or lays it as a
           mask over its own colour. Name one to try it (thread-2-ink).

Each gold mark is traced (potrace) as
  wash:   the faint dry-brush wisps at its edges, translucent and softened
  body:   its outline, where the paint is at a little under half its strength
  tones:  lighter paint inside the body, in bands of its lightness, each in its own colour
in the paint's own colours. No glow and no ground: the
page lights them on its night. A thread is drawn to be stretched along a run of any length
(preserveAspectRatio="none"), a few pixels wide: it is cropped close across and traced as its
body alone, in its paint's colour, since no wisp or tone would show at that width.

A thread in ink keeps the brush that the body alone loses on the paper: its strength is read
as ink, the gold's lighter streaks as thinner ink (INK_TONE), and traced in bands of it
(INK_BANDS), each laid over the last at the opacity that brings the stack to the band's
strength, from a faint wash at its edges, through the dry streaks, to the full ink at its heart;
so its taper, its dry breaks (3) and its fading (4) carry. Smoothed more along the thread than
across it, since a way squeezes its length tenfold and keeps its breadth. It runs across, its
brush's start at the left, as the brush's rules do, to be laid along a way at any angle.
Re-run this when a painting changes; never edit the SVG files by hand.

Run from prototypes/:
  uv run --no-project --with pillow --with numpy --with scipy python3 scripts/trace-night-flow-marks.py [names]
(needs potrace on the PATH)
"""

import os
import re
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '../../assests/night-flow-marks'))
OUT = os.path.normpath(os.path.join(HERE, '../src/components/program/marks'))

# kind: its sheet (the marks side by side, read left to right), the room kept round each
# (across, along, painting px), whether it is stretched along a run, and the paths' grid (a
# unit of painting px): an ember is drawn a tenth of its painted size, so whole units do; a
# thread is drawn as wide as its painting, so it keeps tenths across
SHEETS = {
    'ember': ('embers.png', (10, 10), False, 1),
    'thread': ('threads.png', (1, 6), True, 10),
}
MARKS = {'ember': 1, 'thread': 1}      # the one of each the design draws (1: the first)
INKS = (1, 2, 3, 4)                    # the threads the path lays in ink: its default, the
                                       # gold, the dry and the fading (its studies)

S = 4                                  # traced at S x the painting's resolution
BODY_F = 0.42                          # the outline: this share of the paint's strength
WASH = (0.10, 0.22)                    # the wisps: from these shares of it up to the outline
WASH_SIGMA = 0.6                       # how far the wisps are smoothed, painting px
QUANTS = [0, .3, .6, .85, 1]           # the tone bands, by quantile of the paint's lightness
TONE_SIGMA = 0.8                       # how far the tones are smoothed, painting px
TONE_MIN = 6                           # a tone's smallest patch, painting px
OPT = '1.5'                            # potrace's curve tolerance
SOFT, WASH_SOFT = 0.5, 0.6             # the tones' and the wisps' softening in the SVG, units

# A thread in ink: the room round it (across, along: its wash), how much thinner the ink is
# where the gold is lightest, the bands of its strength (shares of it at its heart), and how far
# it is smoothed along and across (painting px)
INK_PAD = (3, 6)
INK_TONE = 0.4
INK_BANDS = (0.10, 0.28, 0.5, 0.75)
INK_SIGMA = (3, 0.35)

TOK = re.compile(r'[MmLlCcZz]|-?\d*\.?\d+(?:e-?\d+)?')
hexc = lambda rgb: '#%02x%02x%02x' % tuple(int(round(min(255, max(0, v)))) for v in rgb)
zoom = lambda a, o=3: ndi.zoom(a, S, order=o, grid_mode=True, mode='nearest')


def num(v, q):
    """A coordinate on the grid of 1/q unit, as short as it can be written."""
    t = f'{round(v * q) / q:.1f}'.rstrip('0').rstrip('.')
    t = '0' if t in ('-0', '') else t
    return t.replace('0.', '.', 1) if t.startswith(('0.', '-0.')) else t


def trace(mask, q):
    """potrace a boolean mask (at S x, y down) -> compact path data in painting px, on a grid
    of 1/q unit, each point relative to the one before."""
    if not mask.any():
        return ''
    h, w = mask.shape
    with tempfile.TemporaryDirectory() as td:
        pbm = os.path.join(td, 'm.pbm')
        Image.fromarray((~mask).astype(np.uint8) * 255).convert('1').save(pbm)
        svg = subprocess.run(['potrace', pbm, '-b', 'svg', '-o', '-', '-t', '20', '-a', '1.1',
                              '-O', OPT, '--flat'], capture_output=True, text=True, check=True).stdout
    tx, ty, sx, sy = map(float, re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', svg).groups())
    k = w / float(re.search(r'width="([\d.]+)pt"', svg).group(1)) / S
    X = lambda x: (tx + sx * x) * k
    Y = lambda y: (ty + sy * y) * k
    out = []
    px = py = None                     # the last point written, on the grid

    def rel(points):
        nonlocal px, py
        parts = []
        for a, b in points:
            ga, gb = round(X(a) * q) / q, round(Y(b) * q) / q
            dx, dy = num(ga - px, q), num(gb - py, q)
            parts.append(dx + ('' if dy.startswith('-') else ' ') + dy)
        px, py = round(X(points[-1][0]) * q) / q, round(Y(points[-1][1]) * q) / q
        return ' '.join(parts)

    for d in re.findall(r' d="([^"]+)"', svg):
        toks = TOK.findall(d); i = 0; cmd = None; cx = cy = 0.0
        while i < len(toks):
            t = toks[i]
            if t in 'MmLlCcZz':
                cmd = t; i += 1
                if t in 'Zz':
                    out.append('Z')
                continue
            relative = cmd in 'mlc'
            n = 3 if cmd in 'Cc' else 1
            pts = [(float(toks[i + 2 * j]), float(toks[i + 2 * j + 1])) for j in range(n)]; i += 2 * n
            if relative:
                pts = [(a + cx, b + cy) for a, b in pts]
            cx, cy = pts[-1]
            if cmd in 'Mm' and px is None:
                px, py = round(X(pts[0][0]) * q) / q, round(Y(pts[0][1]) * q) / q
                out.append(f'M{num(px, q)} {num(py, q)}')
            else:
                out.append({'M': 'm', 'm': 'm', 'L': 'l', 'l': 'l', 'C': 'c', 'c': 'c'}[cmd] + rel(pts))
            if cmd in 'Mm':
                cmd = 'l' if cmd == 'm' else 'L'
    return ''.join(out)


def keep_big(m, min_px):
    lab, n = ndi.label(m)
    if not n:
        return m
    sizes = ndi.sum(m, lab, range(1, n + 1))
    return np.isin(lab, 1 + np.nonzero(sizes >= min_px)[0])


def sheet(name):
    """A sheet's paint colour and its strength (its alpha, 0-255)."""
    im = np.asarray(Image.open(os.path.join(SRC, name)).convert('RGBA')).astype(np.float32)
    return im[..., :3], im[..., 3]


def runs(cols, gap):
    """Where a sheet's marks lie along it: runs of columns (or rows) with paint, joined across
    gaps narrower than `gap`."""
    on = np.flatnonzero(cols)
    out = []
    for x in on:
        if out and x - out[-1][1] <= gap:
            out[-1][1] = x
        else:
            out.append([x, x])
    return out


def locate(src, index, pad):
    """A mark on its sheet (the index-th, left to right): the sheet's colour and strength, the
    paint found on it, and the mark's box with `pad` (across, along) round it."""
    im, d = sheet(src)
    paint0 = keep_big(d > 0.08 * np.percentile(d, 99.5), 30)
    marks = runs(paint0.any(0), 40)
    x0, x1 = marks[index - 1]
    ys = np.flatnonzero(paint0[:, x0:x1 + 1].any(1))
    y0, y1 = ys[0], ys[-1]
    X0, Y0 = max(0, x0 - pad[0]), max(0, y0 - pad[1])
    X1, Y1 = min(im.shape[1], x1 + pad[0] + 1), min(im.shape[0], y1 + pad[1] + 1)
    return im, d, paint0, (X0, Y0, X1, Y1)


def build(kind, index):
    src, pad, stretched, q = SHEETS[kind]
    trace_ = lambda m: trace(m, q)
    im, d, paint0, (X0, Y0, X1, Y1) = locate(src, index, pad)
    col, dc = im[Y0:Y1, X0:X1], d[Y0:Y1, X0:X1]
    core = float(np.percentile(dc[paint0[Y0:Y1, X0:X1]], 90))
    dU = ndi.gaussian_filter(zoom(dc), 0.35 * S)
    dW = ndi.gaussian_filter(zoom(dc), WASH_SIGMA * S)
    CU = np.stack([ndi.gaussian_filter(zoom(col[..., c]), 0.6 * S) for c in range(3)], -1)
    LU = ndi.gaussian_filter(zoom(col.mean(-1)), TONE_SIGMA * S)
    body = keep_big(dU > BODY_F * core, 6 * S * S)
    washes = []
    if not stretched:
        reach = ndi.binary_dilation(body, iterations=4 * S)
        levels, a_prev = [WASH[0], WASH[1], BODY_F], 0.0
        for lo, hi in zip(levels[:-1], levels[1:]):
            m = keep_big(reach & (dW > lo * core), 3 * S * S)
            a_tot = (lo + hi) / 2
            washes.append((round(1 - (1 - a_tot) / (1 - a_prev), 3), trace_(m)))
            a_prev = a_tot
    inner = ndi.binary_erosion(body, iterations=S)
    if inner.sum() < 50 * S:
        inner = body
    Li, Ci = LU[inner], CU[inner]
    ts = [float(np.quantile(Li, q)) for q in QUANTS]
    base = np.median(Ci[Li < ts[1]], 0)
    wash_col = np.median(Ci[Li < ts[2]], 0)
    tones = []
    for k in range(1, len(QUANTS) - 1 if not stretched else 1):
        band = (Li >= ts[k]) & (Li < ts[k + 1])
        m = keep_big(ndi.binary_opening(body & (LU >= ts[k]), iterations=max(1, S // 2)), TONE_MIN * S * S)
        tones.append((hexc(np.median(Ci[band], 0)), trace_(m)))
    return dict(w=X1 - X0, h=Y1 - Y0, stretched=stretched, body=(hexc(base), trace_(body)),
                washes=[(hexc(wash_col), o, dd) for o, dd in washes if dd],
                tones=[(c, dd) for c, dd in tones if dd])


def build_ink(index):
    """A thread in ink: the bands of its strength as ink, turned to run across (its start at
    the left), each with the opacity that brings the stack to the band's strength."""
    src, _, _, q = SHEETS['thread']
    im, d, paint0, (X0, Y0, X1, Y1) = locate(src, index, INK_PAD)
    a, light = d[Y0:Y1, X0:X1], im[Y0:Y1, X0:X1].mean(-1)
    lo, hi = np.percentile(light[a > 0.5 * 255], [5, 95])
    ink = a * (1 - INK_TONE * np.clip((light - lo) / max(1, hi - lo), 0, 1))
    core = float(np.percentile(ink[paint0[Y0:Y1, X0:X1]], 90))
    inkU = ndi.gaussian_filter(zoom(ink), (INK_SIGMA[0] * S, INK_SIGMA[1] * S))
    bands, a_prev = [], 0.0
    for b, b_next in zip(INK_BANDS, INK_BANDS[1:] + (None,)):
        a_tot = 1.0 if b_next is None else (b + b_next) / 2
        m = keep_big(inkU > b * core, 3 * S * S)
        bands.append((round(1 - (1 - a_tot) / (1 - a_prev), 3), trace(m.T, q)))
        a_prev = a_tot
    return dict(w=Y1 - Y0, h=X1 - X0, bands=[(o, dd) for o, dd in bands if dd])


def ink_svg(j):
    w, h = j['w'], j['h']
    opacity = lambda o: '' if o >= 1 else f' fill-opacity="{o}"'
    return '\n'.join([
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" preserveAspectRatio="none" aria-hidden="true">',
        *[f'<path fill="currentColor"{opacity(o)} d="{dd}"/>' for o, dd in j['bands']], '</svg>', ''])


def svg_of(p, j):
    w, h = j['w'], j['h']
    fit = ' preserveAspectRatio="none"' if j['stretched'] else ''
    defs = [
        f'<filter id="{p}-soft" filterUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}"><feGaussianBlur stdDeviation="{SOFT}"/></filter>',
        f'<clipPath id="{p}-clip"><use href="#{p}-body"/></clipPath>',
    ]
    body = []
    if j['washes']:
        defs.append(f'<filter id="{p}-wash" filterUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}"><feGaussianBlur stdDeviation="{WASH_SOFT}"/></filter>')
        body.append(f'<g filter="url(#{p}-wash)">')
        body += [f'<path fill="{c}" fill-opacity="{o}" d="{dd}"/>' for c, o, dd in j['washes']]
        body.append('</g>')
    fill, dd = j['body']
    body.append(f'<path id="{p}-body" fill="{fill}" d="{dd}"/>')
    if j['tones']:
        body.append(f'<g clip-path="url(#{p}-clip)"><g filter="url(#{p}-soft)">')
        body += [f'<path fill="{c}" d="{d_}"/>' for c, d_ in j['tones']]
        body.append('</g></g>')
    return '\n'.join([
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"{fit} aria-hidden="true">',
        '<defs>', *defs, '</defs>', *body, '</svg>', ''])


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    asked = (sys.argv[1].split(',') if len(sys.argv) > 1 else
             [f'{k}-{i}' for k, i in MARKS.items()] + [f'thread-{i}-ink' for i in INKS])
    for name in asked:
        if name.endswith('-ink'):
            j = build_ink(int(name[:-len('-ink')].rsplit('-', 1)[1]))
            svg = ink_svg(j)
            open(os.path.join(OUT, name + '.svg'), 'w').write(svg)
            print(name, f'{j["w"]}x{j["h"]}', f'{len(svg) / 1024:.1f} KB', 'bands', len(j['bands']))
            continue
        kind, index = name.rsplit('-', 1)
        j = build(kind, int(index))
        # the ones the design draws are named for their kind alone
        file = kind if MARKS.get(kind) == int(index) else name
        svg = svg_of(file, j)
        open(os.path.join(OUT, file + '.svg'), 'w').write(svg)
        print(file, f'{j["w"]}x{j["h"]}', f'{len(svg) / 1024:.1f} KB', 'tones', len(j['tones']), 'washes', len(j['washes']))
