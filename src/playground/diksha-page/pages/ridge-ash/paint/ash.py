# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "scipy", "pillow>=11.3"]
# ///
"""The stone and the ash of "What is Diksha?" (AshWall.jsx). No picture of a moon that fades into a picture of lines: what is made here is how much ash lies where, and the
hand's own path, and ashPainter.js draws powder on this very stone from it.

    grain.webp           the stone's fine grain, one tile (512 css px, twice as sharp): light is high, dark is hollow. The page lays it over the wall, and the ash holds by it
    wall.webp            the rock itself, as it is painted: 1920 css px wide
    ash-wide.webp        how much ash, in two pictures one over the other: the moon as it was rubbed on; the three lines as the fingers left them
    ash-narrow.webp      the same for a phone, where the lines are shorter for the moon's size
    hand.json            where each finger goes, how broad it is, and how much ash it has before it on its way: what the lines are made of is carried here, not invented

The moon is the true one (given/parts/moon/moon-face-large.webp, NASA's): where it is dark, less ash was rubbed on.

    uv run src/playground/diksha-page/pages/ridge-ash/paint/ash.py
"""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates
from scipy.signal import fftconvolve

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
    """The tooth of the stone, and of the paper it is painted on: fine and soft, with no mark in it that one would find again in the next tile."""
    shape = (n, n)
    fine, mid, wide = noise(shape, 1.1, wrap=True), noise(shape, 2.5, 3.2, wrap=True), noise(shape, 8, wrap=True)
    high = .46 * fine + .56 * mid + .20 * wide
    lit = np.roll(high, (-1, -1), (0, 1)) - np.roll(high, (1, 1), (0, 1))
    return np.clip(.5 + .075 * even(high) + .045 * even(gaussian_filter(lit, .7, mode='wrap')), 0, 1)


W, H = 1920, 1240


def planes(n):
    """Faces of the rock as it broke: each flat and a little tilted, the highest of them seen at every place; one of them, in the middle, is large, and what happens happens on it."""
    y, x = np.mgrid[0:H, 0:W].astype(float)
    shape = (H, W)
    wx, wy = (v + 30 * noise(shape, 85) + 9 * noise(shape, 22) + 1.2 * noise(shape, 8) for v in (x, y))
    high = 40 - .010 * (wx - 960) + .022 * (wy - 430) - np.maximum(0, np.abs(wx - 940 - .5 * (wy - 430)) - 560) * .16 - np.maximum(0, np.abs(wy - 430 + .10 * (wx - 960)) - 235) * .19
    for _ in range(n):
        cx, cy, a, slope = rng.uniform(-100, W + 100), rng.uniform(-100, H + 100), rng.normal(.7, 1.1), rng.uniform(.03, .13)
        high = np.maximum(high, rng.uniform(0, 24) - slope * ((wx - cx) * np.cos(a) + (wy - cy) * np.sin(a)) - ((wx - cx) / rng.uniform(300, 560)) ** 2 * 20 - ((wy - cy) / rng.uniform(170, 330)) ** 2 * 20)
    return high


def low_light(high, turn=222, rise=17):
    """What a low light from above left does to it, with the shadows it throws."""
    dy, dx = np.gradient(high)
    a, e = np.deg2rad(turn), np.deg2rad(rise)
    lx, ly = np.cos(a), np.sin(a)
    falls = (-(dx * lx + dy * ly) * np.cos(e) + np.sin(e)) / np.sqrt(dx * dx + dy * dy + 1)
    before = np.zeros_like(high)
    y, x = np.mgrid[0:H, 0:W].astype(float)
    for i in range(1, 70):
        t = 1.35 * i ** 1.25
        before = np.maximum(before, (map_coordinates(high, [y + ly * t, x + lx * t], order=1, mode='nearest') - high) / t)
    return .30 + .50 * smooth(np.tan(e) - before, -.10, .14) * np.clip(falls / np.sin(e), 0, 2.6)


def brushed(a, r):
    """Laid as with a round brush: each place takes the tone of the calmest of the eight directions round it, so that planes are even and their edges stay."""
    y, x = np.mgrid[-r:r + 1, -r:r + 1].astype(float)
    far, turn = np.hypot(x, y), np.arctan2(y, x)
    wide = np.pad(a, r, mode='reflect')
    total = weights = 0
    for i in range(8):
        off = np.abs((turn - i * np.pi / 4 + np.pi) % (2 * np.pi) - np.pi)
        k = smooth(.62 - off, -.2, .2) * np.exp(-(far / (.62 * r)) ** 2) * (far <= r)
        k[r, r] = .3
        k /= k.sum()
        mean = fftconvolve(wide, k, 'valid')
        calm = 1 / (1 + (np.clip(fftconvolve(wide * wide, k, 'valid') - mean * mean, 0, None) * 9000) ** 2.5)
        total, weights = total + mean * calm, weights + calm
    return total / weights


#       dark, and lighter and lighter: the page's night, and stone that a little light falls on
TONES = [(0, (21, 28, 33)), (.28, (35, 43, 49)), (.62, (77, 84, 86)), (1, (136, 135, 127))]


# The lot it is drawn by, and how many faces it has
ROCK = (31, 40)


def wall():
    """A rock face by night in one low light from above left, painted in planes as the page's mountains are. Worn smooth where the moon is rubbed on; dark where the words stand."""
    shape = (H, W)
    y, x = np.mgrid[0:H, 0:W].astype(float)
    global rng
    rng = np.random.default_rng(ROCK[0])
    high = planes(ROCK[1])
    rough = 1 - .7 * np.exp(-(((x - 950) / 640) ** 2 + ((y - 430) / 260) ** 2) ** 1.2)
    high = gaussian_filter(high, 1.5) + rough * (2.3 * noise(shape, 44, 64) + .95 * noise(shape, 14, 20) * smooth(noise(shape, 90, 120), -1, 1.2) + .22 * noise(shape, 5, 6))
    lit = gaussian_filter(low_light(high), .8)
    # One small deep shadow at the right is painted over: it drew the eye
    over = np.exp(-(((x - 1432) / 62) ** 2 + ((y - 236) / 96) ** 2) ** 2)
    lit = lit * (1 - over) + gaussian_filter(np.where(over > .3, np.median(lit), lit), 34) * over
    lit = .66 * brushed(lit, 13) + .34 * brushed(lit, 6)
    pool = np.exp(-(((x - 860 - .25 * (y - 420)) / 860) ** 2 + ((y - 395) / 375) ** 2) ** 1.25) * (1 + .12 * noise(shape, 120, 160))
    v = np.clip((.19 + .50 * np.clip(pool, 0, 1.2)) * lit, 0, 1)
    return np.stack([np.interp(v, [t for t, _ in TONES], [c[i] for _, c in TONES]) for i in range(3)], -1) / 255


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


def breadth(hand, k, x):
    """Half its breadth there: it is laid on, presses, and lifts. (ashPainter.js too.)"""
    a, b, _, half = hand['fingers'][k]
    m = np.clip((x - a) / (b - a), 0, 1)
    return half * (.86 + .14 * smooth(m, 0, .22)) * (1 - .34 * smooth(m, .42, 1))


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
    lying = np.clip(gaussian_filter(moon, .05 * PX) / .15, 0, 1)
    x0, y0, x1, y1 = hand['box']
    rest = np.zeros(shape)
    loads = []
    step = 1 / PX
    for k, (a, b, _, half) in enumerate(hand['fingers']):
        rows = 121
        v = np.linspace(-1.12, 1.12, rows)
        xs = np.arange(a, b + .12, step)
        cols = len(xs)
        way, broad = path(hand, k, xs), breadth(hand, k, xs)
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
            lies = map_coordinates(moon, [(way[i] + v * broad[i] - y0) * PX, np.full(rows, (at - x0) * PX)], order=1)
            lies = lies * smooth(at - a, -.01, .05)
            m = (at - a) / (b - a)
            # Gently on, pressed, and light at the end
            press = smooth(m, 0, .05)
            # Where it is laid on it presses most, and most stays
            laid = (1 - smooth(m, .05, .34)) * smooth(at - a - .10 * v ** 2, -.01, .05)
            laid = laid * map_coordinates(lying, [(way[i] + v * broad[i] - y0) * PX, np.full(rows, (at - x0) * PX)], order=1)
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
        vv = (y - path(hand, k, x)) / breadth(hand, k, x)
        rr, cc = (vv + 1.12) / 2.24 * (rows - 1), (x - a) / step
        ok = (np.abs(vv) < 1.12) & (x > a - .01) & (x < b + .11)
        here = np.zeros(shape)
        here[ok] = map_coordinates(left, [rr[ok], cc[ok]], order=1, mode='constant')
        rest = np.maximum(rest, here)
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
    if len(sys.argv) > 1:
        # Only rocks, to choose one by: ash.py <where> <lot> <lot> …
        for lot in sys.argv[2:]:
            ROCK = (int(lot), ROCK[1])
            Image.fromarray((wall() * 255).astype(np.uint8)).save(Path(sys.argv[1]) / f'rock-{lot}.png')
        sys.exit()
    save('grain.webp', grain(), 74)
    save('wall.webp', wall(), 88)
    (OUT / 'hand.json').write_text(json.dumps({name: drawn(name, hand) for name, hand in HANDS.items()}, indent=1).replace('\n    ', ' ').replace('\n   ]', ' ]') + '\n')
