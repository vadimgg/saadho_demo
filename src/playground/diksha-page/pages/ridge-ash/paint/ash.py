# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "scipy", "pillow>=11.3"]
# ///
"""The stone and the ash of "What is Diksha?" (AshWall.jsx). No picture of a moon that fades into a picture of lines: what is made here is how much ash lies where, before and after,
and the hand's own path; ashPainter.js draws powder on this very stone from it.

    wall.webp            a rock face by night, and a weak warm light on it from the right: 1920 css px wide, half as sharp again
    ash-wide.webp        how much ash, in two pictures one over the other: the moon as it was rubbed on; the three lines as the fingers left them
    ash-narrow.webp      the same for a phone, where the lines are shorter for the moon's size
    hand.json            where each finger goes and how broad it is

The moon is the true one (given/parts/moon/moon-face-large.webp, NASA's): where it is dark, less ash was rubbed on. The rock's tooth is the brushwork of the site's own painting
tripundra-mist-dusk.png.

    uv run src/playground/diksha-page/pages/ridge-ash/paint/ash.py
"""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.signal import fftconvolve

HERE = Path(__file__).resolve().parent
OUT = HERE.parent
PAINTINGS = HERE.parents[5] / 'assets/paintings'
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

W, H = 1920, 1240
# The lot it is drawn by, and how many faces it has. The moon stands at 960, 420
ROCK, FACES = 17, 16


def rock():
    """How high the stone is: large faces as it broke, one of them, in the middle, worn smooth, where the moon is rubbed on; old joints between them, open in places; a few hollows."""
    y, x = np.mgrid[0:H, 0:W].astype(float)
    shape = (H, W)
    wx, wy = (v + 38 * noise(shape, 110) + 13 * noise(shape, 30) + 3.5 * noise(shape, 9) + noise(shape, 4) for v in (x, y))
    faces = [62 - .03 * (wx - 960) + .02 * (wy - 430) - np.maximum(0, np.abs(wx - 930 + .35 * (wy - 430)) - 470) * .20 - np.maximum(0, np.abs(wy - 420 - .12 * (wx - 960)) - 250) * .26]
    for _ in range(FACES):
        cx, cy, turn, slope = rng.uniform(-100, W + 100), rng.uniform(-100, H + 100), rng.uniform(0, 6.28), rng.uniform(.03, .20)
        faces.append(rng.uniform(10, 62) - slope * ((wx - cx) * np.cos(turn) + (wy - cy) * np.sin(turn)) - ((wx - cx) / rng.uniform(260, 520)) ** 2 * 26 - ((wy - cy) / rng.uniform(160, 330)) ** 2 * 26)
    faces = np.sort(np.stack(faces), 0)
    high = faces[-1] - 9 * np.exp(-((faces[-1] - faces[-2]) / 2.2) ** 1.3) * smooth(noise(shape, 120), -.5, .9)
    worn = np.exp(-(((x - 960) / 560) ** 2 + ((y - 425) / 235) ** 2) ** 1.3)
    rough = 1 - .72 * worn
    high += rough * (5 * noise(shape, 60, 80) + 1.9 * noise(shape, 20, 26) * smooth(noise(shape, 110), -.8, 1.3)) + .55 * noise(shape, 9, 11) * smooth(noise(shape, 80), -.3, 1.4) * rough
    for _ in range(26):
        cx, cy, r = rng.uniform(0, W), rng.uniform(60, H - 200), rng.uniform(5, 26)
        if np.hypot((cx - 960) / 480, (cy - 425) / 230) > 1:
            high -= r * .34 * np.exp(-(np.hypot((wx - cx) / 1.3, wy - cy) / r) ** 2.4)
    return gaussian_filter(high, .9), worn


def grazing(high, lx, ly, lz):
    """What a lamp at lx, ly, this far out from the wall, does to it, with the shadows it throws."""
    y, x = np.mgrid[0:H, 0:W].astype(float)
    dy, dx = np.gradient(high)
    far = np.hypot(lx - x, ly - y)
    ux, uy, e = (lx - x) / far, (ly - y) / far, np.arctan2(lz, far)
    falls = (-(dx * ux + dy * uy) * np.cos(e) + np.sin(e)) / np.sqrt(dx * dx + dy * dy + 1)
    before = np.zeros_like(high)
    for i in range(1, 56):
        t = 1.5 * i ** 1.25
        before = np.maximum(before, (map_coordinates(high, [y + uy * t, x + ux * t], order=1, mode='nearest') - high) / t)
    return np.clip(falls, 0, None) * smooth(np.tan(e) - before, -.12, .12)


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


def wall():
    """The rock as it is painted: slate by night, umber and a little gold where a lamp outside the picture, at the right, still reaches it; the page's night at its edges and under the words."""
    global rng
    rng = np.random.default_rng(ROCK)
    y, x = np.mgrid[0:H, 0:W].astype(float)
    shape = (H, W)
    high, worn = rock()
    dy, dx = np.gradient(gaussian_filter(high, 1.2))
    lit = grazing(high, 1990, 470, 520)
    lit = .62 * brushed(lit, 11) + .38 * brushed(lit, 5)
    reach = np.exp(-(((x - 1400) / np.where(x < 1400, 640, 330)) ** 2 + ((y - 400 + .10 * (x - 1400)) / 235) ** 2) ** .85)
    sky = np.clip(.55 - 1.26 * dy + .6 * dx, 0, 1.25)
    sky = .6 * brushed(sky, 9) + .4 * sky
    umber = smooth(noise(shape, 150, 210) + .5 * noise(shape, 40, 60), -1, 1.2)[..., None]
    stone = (1 - umber) * np.array([.88, .98, 1.07]) + umber * np.array([1.12, .98, .84])
    night = np.array([.024, .035, .043]) * ((.55 + .75 * sky) * (.55 + .75 * np.exp(-(((x - 800) / 900) ** 2 + ((y - 420) / 420) ** 2))))[..., None]
    lamp = np.array([.315, .150, .044]) * (lit * reach)[..., None]
    a = (night + lamp) * stone + np.array([.018, .0087, .003]) * (reach ** 1.6)[..., None]
    a = np.clip(a / (1 + .55 * a), 0, 1) ** (1 / 2.2)
    # Its tooth, here fine, there smooth, is the brushwork of the page's own painting
    g = np.asarray(Image.open(PAINTINGS / 'tripundra-mist-dusk.png').convert('RGB').crop((0, 330, 1672, 941)).resize((W, H), Image.BICUBIC), float).mean(-1) / 255
    tooth = (g - gaussian_filter(g, 5)) / (gaussian_filter(g, 24) + .05)
    wash = (gaussian_filter(g, 5) - gaussian_filter(g, 46)) / (gaussian_filter(g, 46) + .06)
    fine = .35 + .9 * smooth(noise(shape, 90, 120), -.9, 1.3) * (1 - .35 * worn)
    a *= (1 + np.clip(tooth, -.3, .3) * 1.5 * fine + np.clip(wash, -.35, .35) * .5)[..., None]
    edge = np.array([23, 32, 36]) / 255
    seen = smooth(y, 0, 210) * (1 - smooth(y, 540, 1000)) * (.45 + .55 * smooth(x, 0, 520) * (1 - smooth(x, 1560, W)))
    a = edge + (a - edge) * (.25 + .75 * seen)[..., None]
    big = np.stack([np.asarray(Image.fromarray(a[..., i].astype(np.float32)).resize((W * 3 // 2, H * 3 // 2), Image.LANCZOS)) for i in range(3)], -1)
    return np.clip(big, 0, 1)


# ---------- the ash. Everything in widths of the moon: it stands in the box 0..1, 0..1 ----------

HANDS = {
    # box: what the picture shows, left, top, right, bottom. fingers: from, to, where its middle lies under the moon's middle, half its breadth where it is fullest.
    # seas: how much ash the moon's dark places have: less on a phone, where the grain is large for so small a moon
    'wide': {'box': [-.90, -.12, 1.90, 1.24], 'fingers': [[-.58, 1.67, .30, .046], [-.76, 1.76, .49, .052], [-.62, 1.52, .68, .045]], 'arch': .095, 'seas': .30},
    'narrow': {'box': [-.52, -.12, 1.52, 1.24], 'fingers': [[-.33, 1.37, .30, .048], [-.44, 1.44, .49, .054], [-.36, 1.28, .68, .047]], 'arch': .062, 'seas': .22},
}
PX = 640


def path(hand, k, x):
    """The middle of a finger's way: all three in one arc, as over a brow, and none by a ruler. (ashPainter.js has the same line.)"""
    a, b, y, _ = hand['fingers'][k]
    return y + hand['arch'] * ((x - .5) / (hand['fingers'][1][1] - .5)) ** 2 + .006 * np.sin(4.1 * (x - a) / (b - a) + 2.1 * k) + .0022 * np.sin(13 * x + 4 * k)


def fullness(hand, k, x):
    """How much a finger has on it: almost nothing as it is laid on, all it can hold where the moon was, and then less and less. 0 to 1"""
    a, b, *_ = hand['fingers'][k]
    return smooth(x, a - .04, .40) ** .62 * (1 - smooth(x, .52, b + .03)) ** .72


def breadth(hand, k, x):
    """Half its breadth there. (ashPainter.js too.)"""
    return hand['fingers'][k][3] * (.40 + .60 * smooth(fullness(hand, k, x), .1, 1))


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
    rub = .5 * noise(shape, 10, 90) + .5 * map_coordinates(noise((1100, 1100), 6, 60), [(.5 + (y - .5) * .7 + (x - .5) * .7) * 540 + 200, (.5 + (x - .5) * .7 - (y - .5) * .7) * 540 + 200], order=1, mode='wrap')
    thick = hand['seas'] + (.88 - hand['seas']) * m ** 1.15
    thick *= 1 + .13 * rub + .09 * noise(shape, 26) + .05 * noise(shape, 8)
    rim = .492 + .0035 * noise(shape, 90) + .0022 * noise(shape, 9)
    there = smooth(rim - inside, -.010, .026)
    # A breath of dust round it, more below
    off = np.maximum(0, inside - .49)
    dust = .13 * np.exp(-off / .045) * (1 + .5 * np.sin(turn)) * np.clip(1 + .5 * noise(shape, 22), 0, 2)
    return np.clip(thick * there + dust * (1 - there), 0, 1), x, y


def drawn(name, hand):
    moon, x, y = moon_in_ash(hand)
    shape = moon.shape
    x0, y0, x1, y1 = hand['box']
    rest = np.zeros(shape)
    for k, (a, b, *_) in enumerate(hand['fingers']):
        has = fullness(hand, k, x)
        v = (y - path(hand, k, x)) / breadth(hand, k, x)
        # How the fingertip lies on the stone: fine streaks, long ones, each with its own end
        rows, cols = 220, shape[1]
        streaks = .50 * noise((rows, cols), 1.5, 150) + .34 * noise((rows, cols), 4, 260) + .30 * noise((rows, cols), 9, 120)
        streak = map_coordinates(streaks, [np.clip((v + 1.3) / 2.6 * (rows - 1), 0, rows - 1), (x - x0) * PX], order=1)
        edge = np.abs(v) + .035 * noise(shape, 2.5, 12) + .03 * noise(shape, 14, 120) + .12 * (1 - has) * streak
        body = 1 - smooth(edge, .42, 1.14)
        # Full, it is one soft body; the drier, the more only its streaks are left, and they break
        lies = has * 1.25 - .16 - (1 - has) * (.10 - .36 * streak + .12 * noise(shape, 3, 14)) + .05 * streak
        here = smooth(lies, -.06, .62) * body * smooth(has, .02, .12)
        here *= 1 + .15 * streak + .10 * noise(shape, 9, 40)
        rest = np.maximum(rest, here * (.48 + .42 * has))
    # A breath of dust round them, and under them a little that came down
    fell = np.zeros(shape)
    run = gaussian_filter(rest, 2)
    for _ in range(90):
        run = np.roll(run, 1, 0) * .958
        fell = np.maximum(fell, run * .15)
    fell *= np.clip(.35 + .8 * noise(shape, 40, 3), 0, 2.2)
    dust = .10 * gaussian_filter(rest, 12) + .07 * gaussian_filter(rest, 40)
    # Of the moon a trace stays in the grain
    trace = .035 * moon * np.clip(.7 + .7 * noise(shape, 30), 0, 2)
    rest = np.clip(rest + (1 - smooth(rest, 0, .4)) * (np.maximum(fell, trace) + dust), 0, 1)
    fade = smooth(np.minimum(np.minimum(x - x0, x1 - x), np.minimum(y - y0, y1 - y)), 0, .08)
    save(f'ash-{name}.webp', np.vstack([moon * fade, rest * fade]), 84)
    return hand


if __name__ == '__main__':
    if 'ash' not in sys.argv:
        save('wall.webp', wall(), 82)
    (OUT / 'hand.json').write_text(json.dumps({name: drawn(name, hand) for name, hand in HANDS.items()}, indent=1).replace('\n    ', ' ').replace('\n   ]', ' ]') + '\n')
