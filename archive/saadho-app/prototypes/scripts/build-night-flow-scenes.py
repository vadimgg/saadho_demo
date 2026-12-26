"""
Grades the night's scenes for the Sacred Flow of the Night (FlowScenes) into one set, and the
dawn it ends in to meet the poem's below it (In the Grace of Shiva), and writes the web copies
the page loads:

  ../assests/paintings/mahashivratri/   the originals, never changed
      night-flow-<name>.png                 the scenes, and the flow's foot (daybreak-sunrise)
      grace-of-shiva-dawn.png               the poem's ground
  src/paintings/                        the web copies (1672x941, WebP 82)
      night-flow/<name>.webp
      grace-of-shiva/dawn.webp

Each scene is a small glowing subject on the near-black violet night (#0D0713), painted one at a
time, so their light came out differently: one a wide, saturated orange cloud, the next a dim
gold in cool violet haze. Each is graded toward the set's own middle, measured in OKLab inside
the part of the painting the page shows (its radial mask, flow-scenes.css), so that the six
read as one light:

  the mist    L 0.2-0.4   plum into violet: chroma about 0.055, hue 340-350
  the glow    L 0.4-0.7   bronze into amber: chroma about 0.095, hue about 30
  the light   L 0.7-1     honey and old gold, calm, never neon: chroma about 0.13, hue about 60,
                          its hearts paling toward #F6E1B5

Each painting has its own parameters (GRADES), all applied as smooth curves of the pixel's own
lightness in OKLab, so there are no thresholds to band and the watercolour's grain is carried
through untouched:
  glow          lightness added to the glow's body (L about 0.62, fading to nothing at 0.3 and
                0.95): below zero the cloud dims and draws in round its subject
  heart         how far the brightest light is lifted toward white (a share of what is left)
  chroma        chroma of the glow and the light, as a factor
  heart_chroma  chroma of the hearts alone, as a factor (toward pale gold, #F6E1B5)
  warmth        hue turn of the glow and the light, in degrees: up toward gold, down toward red
  haze          chroma of the mist, as a factor
  haze_hue      hue turn of the mist, in degrees: up toward plum, down toward blue-violet
The night is kept: nothing changes at or below the painting's own ground (its edges' lightness,
measured), and the grade comes in over the next few steps of lightness, so the page's dissolve
into the night still meets the same colour. A colour lifted out of sRGB is brought back by
lowering its chroma, not by clipping, so its hue holds.

The night ends in a dawn that runs on into the poem, in two paintings that meet on the page: the
flow's foot (night-flow-daybreak-sunrise.png, the sun in a fold of plum mountains, its clouds
dissolving into the dawn's paper) and the poem's ground below it (grace-of-shiva-dawn.png, the
paper, and rose and lilac mountains along its foot with the sun between them). They are graded
toward one morning (DAWN), meeting between the two:

  the mountains    L 0.3-0.75   plum and mauve into rose: chroma about 0.11, hue 345-15
  the clouds       L 0.6-0.85   rose into apricot: chroma about 0.12, hue 10-45
  the sun's light  L 0.8-0.95   apricot into honey: hue 55-80

Each is graded by three smooth curves of the pixel's lightness (light, chroma, turn: each a few
points of OKLab L, eased between them, neutral at both ends), and keeps its grounds exactly as
painted: the colours within a step of each ground (its median over a run of rows: the night at
the transition's top and the paper at its foot; the poem's paper, its yellower top edge and its
foot) are left alone, and
the grade comes in over the next few steps, so the night still dissolves into #0D0713 and both
papers still meet --paper-dawn without a line.

The study's sunrise and daybreak apart (night-flow-sunrise.png, night-flow-daybreak.png) are not
graded: their web copies stay plain conversions (magick <original> -quality 82 -define
webp:method=6 <out>.webp). Re-run this when a painting here changes, and tune its line in GRADES
or DAWN from --measure; never edit the WebP files by hand.

Run from prototypes/:
  uv run --no-project --with pillow --with numpy python3 scripts/build-night-flow-scenes.py
      [names]          only these (dhyan,prasadam, or daybreak-sunrise,grace-of-shiva-dawn)
      [--out DIR]      write PNGs there instead, to look at a grade without changing the page
      [--measure]      print each painting's colours before and after
"""

import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '../../assests/paintings/mahashivratri'))
OUT = os.path.normpath(os.path.join(HERE, '../src/paintings'))

# How the set's hue turns with lightness from its mist to its light, in degrees per unit of
# OKLab L (measured: about 15 degrees for every 0.1, plum at 0.35 to gold at 0.75)
FOLLOW = 150

NEUTRAL = dict(glow=0.0, heart=0.0, chroma=1.0, heart_chroma=1.0, warmth=0.0, haze=1.0, haze_hue=0.0)

# Each scene's grade, from its measures against the set's middle (--measure prints them): what
# was off, as chroma (C) and hue inside what the page shows, and what the grade does about it
GRADES = {
    # The palest light (glow C 0.087, light 0.117), a pink bronze, in the bluest violet mist:
    # given the set's chroma, warmed toward gold, its mist turned toward plum
    'abhishekam': dict(chroma=1.15, warmth=6, haze=0.85, haze_hue=10),
    # The hottest flame (light C 0.145, the brightest heart): calmed a little, mostly at its heart
    'yagya': dict(chroma=0.92, heart_chroma=0.9),
    # Near the middle, a little pale and yellow: a touch more colour
    'satsang': dict(chroma=1.06, warmth=-2),
    # No heart (its brightest L 0.72, the set's 0.81) and the reddest light: its drum lit, the
    # light turned toward gold
    'kirtan': dict(heart=0.3, chroma=0.95, warmth=5),
    # The outlier: nearly twice the set's lit area (4.7%, the set's 2.5%), the most saturated
    # (glow C 0.120, light 0.158) and orange where the others' mist is plum. Dimmed and brought to
    # the set's chroma, its heart kept, it reads as the same amber; it stays the widest light
    'dhyan': dict(glow=-0.06, heart=0.15, chroma=0.78, heart_chroma=1.1, warmth=3, haze=0.82, haze_hue=-4),
    # The darkest of the set, its gold in the coolest, bluest haze (hue 332°): its light lifted,
    # its mist turned toward plum
    'prasadam': dict(glow=0.04, heart=0.1, haze=1.05, haze_hue=14, warmth=3),
}

# The dawn's two paintings: the original, the web copy, the grounds kept as painted (runs of rows,
# as shares of the height) and the three curves, each (L, value) points: lightness added, chroma
# as a factor, hue turned in degrees (up toward apricot and gold, down toward rose and lilac).
# Measured where it is painted (--measure), at the same lightness the transition was 15-20°
# more orange than the poem and 0.02-0.03 richer in chroma, and reached far darker
DAWN = {
    # The night's end: deep plum ridges (C 0.091, hue 345°), coral clouds (C 0.129, 14°) and an
    # orange sun's light (C 0.128, 37°). Its plum eased toward mauve, its coral toward rose, and
    # its orange paled toward apricot and honey round the sun, all a little calmer; its night
    # and its paper as painted
    'daybreak-sunrise': dict(
        original='night-flow-daybreak-sunrise.png', web='night-flow/daybreak-sunrise.webp',
        grounds=((0, 0.01), (0.99, 1)),
        light=((0.45, 0), (0.75, 0.02), (0.9, 0)),
        chroma=((0.25, 1), (0.4, 0.92), (0.6, 0.88), (0.8, 0.9), (0.92, 1)),
        turn=((0.25, 0), (0.4, -4), (0.6, -5), (0.7, -2), (0.78, 3), (0.86, 3), (0.95, 0)),
    ),
    # The poem's ground: pale rose mountains (C 0.105, hue 6°) under the paper. Their bodies a
    # little deeper and richer, turned a little warmer, the light along the ridges toward
    # apricot; its paper as painted
    'grace-of-shiva-dawn': dict(
        original='grace-of-shiva-dawn.png', web='grace-of-shiva/dawn.webp',
        grounds=((0, 0.02), (0.15, 0.6), (0.99, 1)),
        light=((0.55, 0), (0.7, -0.04), (0.86, 0)),
        chroma=((0.5, 1), (0.65, 1.15), (0.8, 1.1), (0.92, 1)),
        turn=((0.5, 0), (0.65, 4), (0.78, 4), (0.86, -4), (0.95, 0)),
    ),
}

# Where the page shows each scene: its focus (assets.js), the middle of the radial mask
FOCUS = {
    'abhishekam': (0.62, 0.55), 'yagya': (0.66, 0.56), 'satsang': (0.72, 0.50),
    'kirtan': (0.71, 0.53), 'dhyan': (0.69, 0.56), 'prasadam': (0.68, 0.56),
}

# ---------- OKLab ----------
M1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929],
               [0.2119034982, 0.6806995451, 0.1073969566],
               [0.0883024619, 0.2817188376, 0.6299787005]])
M2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468],
               [1.9779984951, -2.4285922050, 0.4505937099],
               [0.0259040371, 0.7827717662, -0.8086757660]])
M2I = np.linalg.inv(M2)
M1I = np.linalg.inv(M1)


def to_linear(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def to_srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def oklab(rgb):
    return np.cbrt(to_linear(rgb) @ M1.T) @ M2.T


def linear_from_oklab(lab):
    return ((lab @ M2I.T) ** 3) @ M1I.T


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def into_gamut(lab):
    """Lowers the chroma of colours outside sRGB until they fit, keeping lightness and hue."""
    lin = linear_from_oklab(lab)
    out = np.any((lin < -1e-6) | (lin > 1 + 1e-6), axis=-1)
    if not out.any():
        return lin
    px = lab[out]
    lo, hi = np.zeros(len(px)), np.ones(len(px))
    for _ in range(14):
        mid = (lo + hi) / 2
        test = linear_from_oklab(np.stack([px[:, 0], px[:, 1] * mid, px[:, 2] * mid], -1))
        fits = np.all((test >= -1e-6) & (test <= 1 + 1e-6), axis=-1)
        lo, hi = np.where(fits, mid, lo), np.where(fits, hi, mid)
    lin[out] = linear_from_oklab(np.stack([px[:, 0], px[:, 1] * lo, px[:, 2] * lo], -1))
    return lin


# ---------- The grade ----------
def ground_lightness(lab):
    """The painting's own night: the median lightness of its outer band."""
    L = lab[..., 0]
    b = max(4, L.shape[0] // 40)
    edge = np.concatenate([L[:b].ravel(), L[-b:].ravel(), L[:, :b].ravel(), L[:, -b:].ravel()])
    return float(np.median(edge))


def grade(rgb, p):
    p = {**NEUTRAL, **p}
    lab = oklab(rgb)
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]

    # Untouched at the painting's ground, coming in over the next steps of lightness
    night = ground_lightness(lab)
    ground = smoothstep(night + 0.015, night + 0.08, L)
    lit = smoothstep(0.30, 0.62, L)          # the glow and the light; below it, the mist
    heart = smoothstep(0.62, 0.90, L)        # the light's hearts
    mist = ground * (1 - lit)
    lit = ground * lit

    # Lightness: the glow's body (a soft bump, zero at 0.3 and 0.95), then the hearts
    body = np.sin(np.pi * np.clip((L - 0.30) / 0.65, 0, 1)) ** 2
    L2 = L + p['glow'] * body * ground
    L2 = L2 + p['heart'] * (1 - L2) * smoothstep(0.55, 0.92, L2) * ground

    # Chroma and hue, each a blend of the mist's and the light's. A colour made darker or lighter
    # also takes the hue the set has at its new lightness (FOLLOW), so a dimmed glow fades
    # through bronze toward plum, as the paintings' own light does, rather than going brown
    gain = 1 + mist * (p['haze'] - 1) + lit * (p['chroma'] - 1)
    gain = gain * (1 + lit * heart * (p['heart_chroma'] - 1))
    turn = np.radians(mist * p['haze_hue'] + lit * p['warmth'] + FOLLOW * (L2 - L))
    cos, sin = np.cos(turn), np.sin(turn)
    a2 = (a * cos - b * sin) * gain
    b2 = (a * sin + b * cos) * gain

    lin = into_gamut(np.stack([L2, a2, b2], -1))
    out = to_srgb(lin)
    # The night stays exactly as painted
    still = ground[..., None] == 0
    return np.where(still, rgb, out)


# ---------- The dawn's grade ----------
def curve(points, L):
    """A value at each lightness: the points' values, eased from one point to the next."""
    xs, ys = zip(*points)
    out = np.full(L.shape, float(ys[0]))
    for x0, x1, y0, y1 in zip(xs, xs[1:], ys, ys[1:]):
        out += (y1 - y0) * smoothstep(x0, x1, L)
    return out


def kept(lab, grounds):
    """How far the grade reaches each colour: nothing within a step of a ground's colour, all of
    it a few steps away (OKLab distance, 0.015 to 0.06)."""
    h = lab.shape[0]
    reach = np.ones(lab.shape[:2])
    for top, foot in grounds:
        rows = lab[int(top * h):max(int(foot * h), int(top * h) + 1)]
        colour = np.median(rows.reshape(-1, 3), axis=0)
        reach = reach * smoothstep(0.015, 0.06, np.linalg.norm(lab - colour, axis=-1))
    return reach


def grade_dawn(rgb, p):
    lab = oklab(rgb)
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    reach = kept(lab, p['grounds'])
    L2 = L + curve(p['light'], L) * reach
    gain = 1 + (curve(p['chroma'], L) - 1) * reach
    turn = np.radians(curve(p['turn'], L) * reach)
    cos, sin = np.cos(turn), np.sin(turn)
    a2 = (a * cos - b * sin) * gain
    b2 = (a * sin + b * cos) * gain
    out = to_srgb(into_gamut(np.stack([L2, a2, b2], -1)))
    # The grounds stay exactly as painted
    return np.where(reach[..., None] == 0, rgb, out)


# ---------- Measures ----------
def page_mask(h, w, fx, fy):
    """FlowScenes' mask: radial-gradient(closest-side at the focus, #000 45%, transparent)."""
    cx, cy = fx * w, fy * h
    rx, ry = min(cx, w - cx), min(cy, h - cy)
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.hypot((xx + 0.5 - cx) / rx, (yy + 0.5 - cy) / ry)
    return np.clip((1 - r) / 0.55, 0, 1)


def measure(rgb, name):
    lab = oklab(rgb)
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    C = np.hypot(a, b)
    shown = page_mask(*L.shape, *FOCUS.get(name, (0.5, 0.5))) > 0.01

    def band(lo, hi):
        s = shown & (L >= lo) & (L < hi)
        if not s.any():
            return '   -    -  '
        hue = np.degrees(np.arctan2(b[s].mean(), a[s].mean())) % 360
        return f'{C[s].mean():.3f} {hue:3.0f}°'

    lit = (L[shown] > 0.62).mean() * 100
    top = np.percentile(L[shown], 99.9)
    return (f'mist {band(0.2, 0.4)}  glow {band(0.4, 0.7)}  light {band(0.7, 1.01)}  '
            f'lit {lit:4.1f}%  top L {top:.3f}')


def measure_dawn(rgb, grounds):
    """The dawn's colours away from its grounds, as chroma and hue: its mountains' plum and rose,
    its clouds' coral, the apricot round the sun, and the sun."""
    lab = oklab(rgb)
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    C = np.hypot(a, b)
    painted = kept(lab, grounds) > 0.5

    def band(s):
        s = painted & s
        if s.sum() < 100:
            return '   -    -  '
        hue = np.degrees(np.arctan2(b[s].mean(), a[s].mean())) % 360
        return f'{C[s].mean():.3f} {hue:3.0f}°'

    return (f'L.3-.5 {band((L >= 0.3) & (L < 0.5))}  .5-.7 {band((L >= 0.5) & (L < 0.7))}  '
            f'.7-.8 {band((L >= 0.7) & (L < 0.8))}  .8-.88 {band((L >= 0.8) & (L < 0.88))}  '
            f'sun {band((L >= 0.88) & (C > 0.075))}')


def main():
    args = sys.argv[1:]
    out_dir = OUT
    if '--out' in args:
        i = args.index('--out')
        out_dir = args[i + 1]
        del args[i:i + 2]
    show = '--measure' in args
    args = [a for a in args if a != '--measure']
    names = args[0].split(',') if args else [*GRADES, *DAWN]

    for name in names:
        if name in DAWN:
            p = DAWN[name]
            original, web = p['original'], p['web']
        else:
            original, web = f'night-flow-{name}.png', f'night-flow/{name}.webp'
        rgb = np.asarray(Image.open(os.path.join(SRC, original)).convert('RGB'), dtype=np.float64) / 255
        graded = grade_dawn(rgb, p) if name in DAWN else grade(rgb, GRADES[name])
        im = Image.fromarray(np.round(graded * 255).astype(np.uint8))
        if out_dir == OUT:
            path = os.path.join(out_dir, web)
            im.save(path, 'WEBP', quality=82, method=6)
        else:
            os.makedirs(out_dir, exist_ok=True)
            path = os.path.join(out_dir, f'{name}.png')
            im.save(path)
        print(name, '->', os.path.relpath(path))
        if show:
            before = measure_dawn(rgb, p['grounds']) if name in DAWN else measure(rgb, name)
            after = measure_dawn(graded, p['grounds']) if name in DAWN else measure(graded, name)
            print('   before', before)
            print('   after ', after)


if __name__ == '__main__':
    main()
