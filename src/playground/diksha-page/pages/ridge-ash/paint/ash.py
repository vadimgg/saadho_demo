# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "scipy", "pillow>=11.3"]
# ///
"""The stone and the ash of "What is Diksha?" (AshWall.jsx). No picture of a moon that fades into a picture of lines: what is made here is how much ash lies where, and the
hand's own path, and ashPainter.js draws powder on this very stone from it.

    grain.webp           the stone's fine grain, one tile (512 css px, twice as sharp): light is high, dark is hollow. The page lays it over the wall, and the ash holds by it
    wall.webp            the same stone's large unevenness, its cracks and worn places, 1920 css px wide, at its edges one even slate
    ash-wide.webp        how much ash, in two pictures one over the other: the moon as it was rubbed on; the three lines as the fingers left them
    ash-narrow.webp      the same for a phone, where the lines are shorter for the moon's size
    hand.json            where each finger goes, how broad it is, and how much ash it has before it on its way: what the lines are made of is carried here, not invented

The moon is the true one (given/parts/moon/moon-face-large.webp, NASA's): where it is dark, less ash was rubbed on.

    uv run src/playground/diksha-page/pages/ridge-ash/paint/ash.py
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates

HERE = Path(__file__).resolve().parent
OUT = HERE.parent
MOON = OUT.parents[1] / 'given/parts/moon/moon-face-large.webp'
rng = np.random.default_rng(11)


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def even(a):
    return (a - a.mean()) / (a.std() + 1e-9)


def noise(shape, sy, sx=None, wrap=False):
    """Soft unevenness of about this size in px, mean 0, deviation 1."""
    sx = sy if sx is None else sx
    small = (max(1, int(sy // 4)), max(1, int(sx // 4)))
    if wrap:
        small = (1, 1)
    h, w = shape[0] // small[0] + 8, shape[1] // small[1] + 8
    if wrap:
        h, w = shape
    a = gaussian_filter(rng.standard_normal((h, w)), (sy / small[0], sx / small[1]), mode='wrap')
    if not wrap:
        ys = np.linspace(3, h - 5, shape[0])
        xs = np.linspace(3, w - 5, shape[1])
        a = map_coordinates(a, np.meshgrid(ys, xs, indexing='ij'), order=3)
    return even(a)


def save(name, a, quality):
    Image.fromarray(np.clip(a * 255 + rng.uniform(-.5, .5, a.shape) + .5, 0, 255).astype(np.uint8)).save(OUT / name, quality=quality, method=6)


# ---------- the stone ----------

def grain(n=1024):
    """Hewn stone from very near: grains of two sizes, pits, and a little light from above left."""
    shape = (n, n)
    fine, mid, wide = noise(shape, 1.0, wrap=True), noise(shape, 2.4, wrap=True), noise(shape, 11, wrap=True)
    # Pits and little chips: where two unevennesses are low together, with steep sides
    pits = smooth(noise(shape, 3.4, wrap=True) + .6 * wide, 1.5, 2.3)
    chips = smooth(noise(shape, 8, 12, wrap=True) + .5 * mid, 1.5, 1.9)
    high = .42 * fine + .50 * mid + .22 * wide - 1.9 * pits - .9 * chips
    lit = np.roll(high, (-1, -1), (0, 1)) - np.roll(high, (1, 1), (0, 1))
    # What is high is light, and so is what faces the light
    return np.clip(.515 + .060 * even(high) + .050 * even(gaussian_filter(lit, .6, mode='wrap')), 0, 1)


def wall(w=1920, h=1240):
    """The large forms, as light and dark round a middle value: worn hollows, a few seams of the rock, hewn faces."""
    shape = (h, w)
    y, x = np.mgrid[0:h, 0:w].astype(float)
    bent = 46 * noise(shape, 90) + 16 * noise(shape, 26)
    form = .7 * noise(shape, 120, 190) + .55 * noise(shape, 42, 60) + .3 * noise(shape, 15, 22)
    # Hewn faces: planes that meet in soft edges
    faces = np.full(shape, -9.)
    for _ in range(46):
        a = rng.uniform(0, 2 * np.pi)
        cx, cy = rng.uniform(0, w), rng.uniform(0, h)
        tilt = rng.uniform(.3, 1)
        faces = np.maximum(faces, 1.6 - np.hypot((x + bent - cx) / 250, (y + bent * .7 - cy) / 170) + .12 * tilt * (np.cos(a) * (x - cx) + np.sin(a) * (y - cy)) / 100)
    high = .5 * form + 1.1 * even(faces)
    lit = gaussian_filter(high, 2.2)
    lit = np.roll(lit, (-3, -3), (0, 1)) - np.roll(lit, (3, 3), (0, 1))
    ledge = np.sin(3.2 * high + .02 * (y + .35 * x) + .5 * noise(shape, 30))
    ledge = gaussian_filter(smooth(ledge, -.2, .25), 1.6)
    step = np.roll(ledge, (-3, -2), (0, 1)) - np.roll(ledge, (3, 2), (0, 1))
    out = .47 + .050 * form + .075 * np.clip(even(lit), -2.5, 2.5) + .05 * step * np.clip(.6 + .8 * noise(shape, 110), 0, 2)
    # Seams of the rock: thin, broken, never straight, with a light edge below
    for x0, y0, x1, y1, deep in [(-40, 300, 1180, 560, .9), (1010, 515, 1980, 250, .6), (1480, -30, 1700, 420, .5)]:
        t = np.linspace(0, 1, 1600)
        jag = np.cumsum(rng.standard_normal(1600))
        jag = gaussian_filter1d(jag - np.linspace(jag[0], jag[-1], 1600), 11)
        lx, ly = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        long = np.hypot(x1 - x0, y1 - y0)
        px = lx - (y1 - y0) / long * jag * 1.5 + 9 * np.sin(t * 9)
        py = ly + (x1 - x0) / long * jag * 1.5
        line = np.zeros(shape)
        ok = (px > 1) & (px < w - 2) & (py > 1) & (py < h - 2)
        part = np.clip(.55 + .6 * gaussian_filter1d(rng.standard_normal(1600), 60) * 15, 0, 1)
        np.add.at(line, (py[ok].astype(int), px[ok].astype(int)), (deep * part)[ok])
        thin, broad = np.clip(gaussian_filter(line, 1.1) * 4, 0, 1), np.clip(gaussian_filter(line, 5) * 7, 0, 1)
        out += -.20 * thin - .045 * broad + .05 * np.roll(thin, (3, 2), (0, 1))
    rim = smooth(np.minimum(x, w - x) / 330, 0, 1) * smooth(np.minimum(y, h - y) / 200, 0, 1)
    return np.clip(.47 + (out - .47) * rim, 0, 1)


# ---------- the ash. Everything in widths of the moon: it stands in the box 0..1, 0..1 ----------

HANDS = {
    # box: what the picture shows, left, top, right, bottom. fingers: from, to, where its middle lies, half its breadth.
    # seas: how much ash the moon's dark places have: less on a phone, where the stone's grain is large for so small a moon
    'wide': {'box': [-.2, -.2, 2.65, 1.26], 'fingers': [[.085, 2.19, .165, .112], [-.012, 2.46, .500, .122], [.09, 2.04, .832, .108]], 'arch': .05, 'rise': -.030, 'runs': 2.5, 'seas': .33},
    'narrow': {'box': [-.12, -.2, 1.95, 1.26], 'fingers': [[.085, 1.64, .165, .110], [-.012, 1.82, .500, .121], [.09, 1.55, .832, .106]], 'arch': .035, 'rise': -.022, 'runs': 1.15, 'seas': .21},
}
PX = 440


def path(hand, k, x):
    """The middle of a finger's way: an arm's turn, no ruler. Not quite the same for each. (ashPainter.js has the same line.)"""
    a, b, y, _ = hand['fingers'][k]
    m = (x - a) / (b - a)
    return y + hand['rise'] * (x - .5) - hand['arch'] * (1 + .35 * (k - 1)) * (1 - (2 * m - 1) ** 2) + .012 * np.sin(5.1 * m + 2.1 * k)


def moon_in_ash(hand):
    x0, y0, x1, y1 = hand['box']
    w, h = round((x1 - x0) * PX), round((y1 - y0) * PX)
    y, x = np.mgrid[0:h, 0:w] / PX
    x, y = x + x0, y + y0
    face = Image.open(MOON).convert('RGBA')
    n = face.width
    a = np.asarray(face, float) / 255
    light = a[..., :3].mean(-1) * (a[..., 3] > .5) + .6 * (a[..., 3] <= .5)
    # The disc is 94% of the picture
    u, v = (.5 + (x - .5) * .94) * n, (.5 + (y - .5) * .94) * n
    soft = gaussian_filter(light, 7)
    m = map_coordinates(soft, [v, u], order=1, mode='nearest')
    inside = np.hypot(x - .5, y - .5)
    lo, hi = np.percentile(m[inside < .47], [3, 95])
    m = np.clip((m - lo) / (hi - lo), 0, 1)
    # Rubbed on with the flat of the hand: in short turns, thick in places; its rim is as the hand came to it
    turn = np.arctan2(y - .5, x - .5)
    shape = x.shape
    rub = .5 * noise(shape, 7, 60) + .5 * map_coordinates(noise((1100, 1100), 6, 60), [(.5 + (y - .5) * .7 + (x - .5) * .7) * 540 + 200, (.5 + (x - .5) * .7 - (y - .5) * .7) * 540 + 200], order=1, mode='wrap')
    thick = hand['seas'] + (.88 - hand['seas']) * m ** 1.15
    thick *= 1 + .13 * rub + .10 * noise(shape, 16) + .06 * noise(shape, 5)
    rim = .492 + .0035 * noise(shape, 60) + .0035 * noise(shape, 6)
    there = smooth(rim - inside, -.007, .018)
    # A breath of dust round it, more below
    off = np.maximum(0, inside - .49)
    dust = .13 * np.exp(-off / .045) * (1 + .5 * np.sin(turn)) * np.clip(1 + .5 * noise(shape, 22), 0, 2)
    return np.clip(thick * there + dust * (1 - there), 0, 1), x, y


def drawn(name, hand):
    moon, x, y = moon_in_ash(hand)
    shape = moon.shape
    # Where there is any to press on: no ash comes from nowhere
    any = np.clip(gaussian_filter(moon, .022 * PX) / .24, 0, 1)
    x0, y0, x1, y1 = hand['box']
    rest = np.zeros(shape)
    touched = np.zeros(shape)
    loads = []
    step = 1 / PX
    for k, (a, b, _, half) in enumerate(hand['fingers']):
        rows = 121
        v = np.linspace(-1.12, 1.12, rows)
        xs = np.arange(a, b + .12, step)
        cols = len(xs)
        way = path(hand, k, xs)
        # How the fingertip lies on the stone: its skin is finer and rougher across, the same all along
        skin = .35 * even(gaussian_filter1d(rng.standard_normal(rows), 1.6)) + .6 * even(gaussian_filter1d(rng.standard_normal(rows), 6))
        along = noise((rows, cols), 1.6, 190) * .5 + noise((rows, cols), 3.5, 90) * .5
        load = np.zeros(rows)
        bank = np.zeros(cols)
        left = np.zeros((rows, cols))
        full = smooth(1.06 - np.abs(v), 0, .16)
        # Row after row it lifts: the last of it is a few streaks
        ends = b - (.10 + .13 * (b - a) * np.clip(.5 + .42 * skin + .25 * noise((rows, 1), 2)[:, 0], 0, 1.5)) * (.6 + .6 * np.abs(v))
        for i, at in enumerate(xs):
            lies = map_coordinates(moon, [(way[i] + v * half - y0) * PX, np.full(rows, (at - x0) * PX)], order=1)
            lies = lies * smooth(at - a, -.01, .05)
            m = (at - a) / (b - a)
            # Gently on, pressed, and light at the end
            press = smooth(m, 0, .05)
            # Where it is laid on it presses most, and most stays
            laid = (1 - smooth(m, .05, .34)) * smooth(at - a - .10 * v ** 2, -.01, .05)
            laid = laid * map_coordinates(any, [(way[i] + v * half - y0) * PX, np.full(rows, (at - x0) * PX)], order=1)
            keeps = (.10 + .3 * laid) * lies
            load += (lies - keeps) * full
            grip = np.clip(1 + .22 * skin + .42 * along[:, i], .12, 2.3)
            dry = smooth(m, .42, 1)
            gives = load * step / hand['runs'] * np.clip(grip - .55 * dry * (1 - smooth(load, 0, .25)) * (1.1 - grip), .03, 3) * 1.9 * press * (.62 + 1.15 * m)
            gives *= smooth(ends - at, -.03, .18 * (b - a) / 2.5) ** .8
            gives = np.minimum(gives, load)
            load -= gives
            load = gaussian_filter1d(load, .55)
            bank[i] = (load * full).sum() * step
            # What it gives lies thicker than it was: pressed on
            left[:, i] = (keeps + gives + .22 * laid * np.clip(grip, .5, 1.4)) * full
        loads.append((xs, bank))
        # Onto the stone
        vv = (y - path(hand, k, x)) / half
        rr, cc = (vv + 1.12) / 2.24 * (rows - 1), (x - a) / step
        ok = (np.abs(vv) < 1.12) & (x > a - .01) & (x < b + .11)
        here = np.zeros(shape)
        here[ok] = map_coordinates(left, [rr[ok], cc[ok]], order=1, mode='constant')
        rest = np.maximum(rest, here)
        touched = np.maximum(touched, smooth(1.12 - np.abs(vv), 0, .1) * (x > a - .02) * (x < b))
    most = np.percentile(rest[rest > .02], 96)
    rest = np.clip(rest / most, 0, None) ** .62 * .88
    rest = np.where(rest > .7, .7 + .25 * (1 - np.exp(-(rest - .7) / .25)), rest)
    # Their edges are powder's, and under each lies what came down from it
    rest = np.clip(rest * (1 + .09 * noise(shape, 5) + .08 * noise(shape, 14)), 0, 1)
    fell = np.zeros(shape)
    run = gaussian_filter(rest, 2)
    for i in range(1, 70):
        run = np.roll(run, 1, 0) * .955
        fell = np.maximum(fell, run * .17)
    fell *= np.clip(.55 + .75 * noise(shape, 26, 2.2), 0, 2.2)
    dust = .06 * gaussian_filter(rest, 20)
    # Of the moon between the fingers a trace stays in the grain
    trace = .05 * moon * np.clip(.7 + .6 * noise(shape, 20), 0, 2)
    rest = np.clip(np.maximum(rest, fell * (1 - smooth(rest, 0, .3))) + np.maximum(dust, trace) * (1 - rest), 0, 1)
    fade = smooth(np.minimum(np.minimum(x - x0, x1 - x), np.minimum(y - y0, y1 - y)), 0, .1)
    save(f'ash-{name}.webp', np.vstack([moon * fade, rest * fade]), 82)
    top = max(bank.max() for _, bank in loads)
    return {**hand, 'loads': [[round(float(np.interp(a + (b - a) * i / 24, xs, bank) / top), 3) for i in range(25)] for (a, b, *_), (xs, bank) in zip(hand['fingers'], loads)]}


if __name__ == '__main__':
    save('grain.webp', grain(), 74)
    save('wall.webp', wall(), 80)
    (OUT / 'hand.json').write_text(json.dumps({name: drawn(name, hand) for name, hand in HANDS.items()}, indent=1).replace('\n    ', ' ').replace('\n   ]', ' ]') + '\n')
