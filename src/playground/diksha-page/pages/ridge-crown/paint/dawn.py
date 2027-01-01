"""
The mountains of the Path (assets/paintings/misty-mountains.webp, ours) at the last dawn of the page, twice, point by point the same:

    night-*.avif   before the sun: the snow has only what the night gives, and the thin moon's light where it rests on the summit
    light-*.avif   the first sun on the snow, the colours of ridge's own first light (pages/ridge/paint/hours.mjs)

In both, mist lies in three of the mountain's folds. It is baked into each, so that it takes its colour from the same light as the snow beside it: behind a ridge where that
stands before it, over the rock where it doesn't, and gone at its ends. No strip of it is a stroke: where the snow is bright it can hardly be told from it.

    python3 src/playground/diksha-page/pages/ridge-crown/paint/dawn.py      (numpy, opencv, pillow)
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent.parent
ROOT = HERE.parents[4]
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE
MIST = 1.0 if len(sys.argv) < 3 else float(sys.argv[2])
S = 1.8                       # drawn at 2880 wide; every place below is told in the painting's own 1600 x 900
W, H = 2880, 1620
rng = np.random.default_rng(5)

blur = lambda a, x, y=None: cv2.GaussianBlur(a.astype('float32'), (0, 0), x * S, sigmaY=(y or x) * S)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def read(path, mode):
    return np.asarray(Image.open(ROOT / path).convert(mode)).astype('float32')


def large(a):
    return cv2.resize(a, (W, H), interpolation=cv2.INTER_CUBIC)


yy, xx = np.mgrid[0:H, 0:W].astype('float32') / S
v = yy / 900

# ---------- The land: its line drawn smooth again, and the sky's colour kept out of its edge ----------
day = read('assets/paintings/misty-mountains.webp', 'RGB')
cut = read('src/playground/diksha-page/given/parts/moon/night-range.webp', 'RGBA')[..., 3] / 255
land = smooth(0.36, 0.64, blur(large(cut), 1.15))
light = day @ np.float32([0.3, 0.4, 0.3])
inside = cv2.erode((cut > 0.5).astype('uint8'), np.ones((5, 5), 'uint8'))
near = cv2.dilate((cut > 0.02).astype('uint8'), np.ones((19, 19), 'uint8')) - inside
light = large(cv2.inpaint(np.clip(light * (inside + near), 0, 255).astype('uint8'), near, 3, cv2.INPAINT_NS).astype('float32'))
dark = smooth(243, 205, light)                # 0 snow and mist, 1 rock and wood


# ---------- Mist ----------
def noise(x, y):
    """Uneven by about one, x wide and y high (in the painting's points)."""
    n = blur(rng.normal(size=(H, W)), x / 2.4, y / 2.4)
    return n / n.std()


def line(points):
    """A line through these points, its height at every column."""
    p = np.float32(points)
    return np.interp(xx[0], p[:, 0], p[:, 1])[None, :]


def under(points, soft=0.7):
    """What lies under a ridge's line, as far as the line goes; where it ends, the mist comes round it."""
    p = np.float32(points)
    return smooth(-soft, soft, yy - line(points)) * smooth(p[0, 0] - 16, p[0, 0] + 6, xx) * smooth(p[-1, 0] + 34, p[-1, 0] - 10, xx)


# The ridges that stand before a fold
SPUR = [(945, 545), (968, 533), (990, 520), (1013, 509), (1034, 498), (1050, 494), (1060, 489), (1068, 487)]
RIB = [(1127, 590), (1134, 566), (1143, 551), (1158, 530), (1166, 523), (1184, 532), (1192, 540), (1203, 544), (1216, 558), (1240, 566), (1262, 578), (1300, 590)]

wisp = noise(44, 9) + 0.7 * noise(20, 6) + 0.45 * noise(9, 4)
wisp /= wisp.std()
sway = noise(64, 40)


def fold(points, high, low, strength, behind=None, seed=0):
    """Mist along a line: thin above, lying heavier below it, its ends drawn out."""
    p = np.float32(points)
    u = np.clip((xx - p[0, 0]) / (p[-1, 0] - p[0, 0]), 0, 1)
    ends = smooth(0, 0.34, u) * smooth(1, 0.6, u)
    body = ends * (1 + 0.3 * np.roll(sway, seed * 311, 1))
    d = yy - blur(np.repeat(line(points), H, 0), 9, 0.01) - 2.6 * np.roll(sway, seed * 173, 1) - 2.2 * np.roll(wisp, seed * 97, 1)
    up, down = np.maximum(high * body, 0.4), np.maximum(low * body, 0.4)
    m = np.where(d < 0, np.exp(-((d / up) ** 2)), np.exp(-((d / down) ** 2)))
    m = m * ends ** 0.7 * np.clip(0.78 + 0.26 * np.roll(wisp, seed * 211, 1), 0, 1) * strength
    return m * (1 - under(behind)) if behind else m


folds = [
    fold([(1040, 462), (1090, 467), (1140, 465), (1200, 458)], 5, 9, 0.78, None, 1),
    fold([(984, 494), (1050, 499), (1120, 499), (1180, 495), (1256, 487)], 6, 11, 0.85, SPUR, 2),
    fold([(958, 528), (1040, 534), (1120, 536), (1200, 531), (1306, 522)], 7, 14, 0.88, RIB, 3),
]
mist = 1 - np.prod([1 - np.clip(f, 0, 1) for f in folds], axis=0)
mist *= MIST


# ---------- The two hours ----------
def down(steps):
    """A colour by how far down the picture it is: [[height, colour], ...]"""
    hs, cs = [s[0] for s in steps], np.float32([s[1] for s in steps])
    i = np.clip(np.searchsorted(hs, v[:, 0], 'right') - 1, 0, len(hs) - 2)
    t = smooth(0, 1, (v[:, 0] - np.float32(hs)[i]) / (np.float32(hs)[i + 1] - np.float32(hs)[i]))[:, None]
    return (cs[i] * (1 - t) + cs[i + 1] * t)[:, None, :]


SAND = [247, 230, 201]
HOURS = {
    'night': dict(
        snow=down([[0.44, [92, 106, 117]], [0.54, [76, 91, 101]], [0.66, [70, 84, 93]], [0.73, [98, 107, 113]], [0.79, [138, 140, 139]], [0.855, [199, 188, 170]], [0.915, SAND]]),
        rock=down([[0.44, [34, 45, 52]], [0.56, [36, 48, 55]], [0.66, [50, 63, 71]], [0.73, [82, 92, 99]], [0.79, [126, 129, 129]], [0.855, [192, 181, 164]], [0.915, SAND]]),
        mist=down([[0.5, [92, 107, 117]], [0.62, [84, 98, 108]]]),
    ),
    'light': dict(
        snow=down([[0.44, [250, 205, 134]], [0.52, [214, 184, 148]], [0.62, [156, 160, 162]], [0.74, [214, 204, 188]], [0.9, SAND]]),
        rock=down([[0.44, [74, 90, 102]], [0.56, [82, 98, 110]], [0.66, [118, 128, 134]], [0.78, [190, 184, 174]], [0.9, SAND]]),
        mist=down([[0.5, [249, 222, 176]], [0.56, [232, 212, 184]], [0.62, [206, 200, 188]]]),
    ),
}
PEAK = (1121, 404)
for name, hour in HOURS.items():
    colour = hour['snow'] * (1 - dark[..., None]) + hour['rock'] * dark[..., None]
    if name == 'night':
        # The thin moon's own light on the snow it rests on
        near = np.exp(-np.hypot((xx - PEAK[0]) / 62, (yy - PEAK[1]) / 46) ** 1.6)[..., None]
        colour = colour + near * (np.float32([66, 66, 58]) * (1 - dark[..., None]) + np.float32([30, 31, 29]) * dark[..., None])
    colour = colour * (1 - mist[..., None]) + hour['mist'] * mist[..., None]
    colour += rng.normal(size=(H, W, 1)) * 0.7    # no bands in the smooth places
    picture = Image.fromarray(np.dstack([np.clip(colour, 0, 255), land * 255]).round().astype('uint8'))
    picture.save(OUT / f'{name}-2880.avif', quality=62, speed=3)
    picture.resize((1600, 900), Image.LANCZOS).save(OUT / f'{name}-1600.avif', quality=64, speed=3)
    print(name, *[(OUT / f'{name}-{w}.avif').stat().st_size // 1024 for w in (1600, 2880)], 'kB')
