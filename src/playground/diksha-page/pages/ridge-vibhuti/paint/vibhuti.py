# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "scipy", "opencv-python-headless", "pillow>=11.3"]
# ///
"""The pictures of "What is Diksha?" in `ridge-vibhuti` (VibhutiSky.jsx), all out of the site's own: assets/paintings/tripundra-mist-dusk.png, in which three lines of light already
stand in the clouds, and the true moon (given/parts/moon/moon-face-large.webp).

  In one frame, the painting's with more sky over it for the title (1672 × 1201):
    lit      the clouds with all their gold, and nothing in the place it comes from
    unlit    the same clouds, the gold gone out of them
    near     how much of what stands there the nearest clouds hide (half as large)
    end      lit, with the three lines: the still picture, for where nothing is drawn
  By themselves:
    sign     the three lines: red, the strokes themselves; green and blue, the light close round them and further off
    face     the moon, warmed to the gold of the clouds and softened by the same paper

    uv run src/playground/diksha-page/pages/ridge-vibhuti/paint/vibhuti.py
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as soft, map_coordinates

HERE = Path(__file__).resolve().parent
OUT = HERE.parent
ROOT = HERE.parents[5]
NIGHT = np.array([23, 32, 36]) / 255          # --night-painted of `dusk`
UP = 260                                      # so much sky more over the painting
MOON = (836, 226 + UP)                        # where the moon stands, and the lines after it
rng = np.random.default_rng(108)


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def blur(a, s):
    return soft(a, (s, s, 0) if a.ndim == 3 else s)


def light_of(a):
    return a @ np.array([0.3, 0.55, 0.15])


def noise(shape, s):
    n = soft(rng.standard_normal(shape), s, mode='wrap')
    return n / n.std()


def save(name, a, **how):
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(OUT / name, **how)


# ---------- The painting without its lines, and more sky over it ----------

paint = np.asarray(Image.open(ROOT / 'assets/paintings/tripundra-mist-dusk.png').convert('RGB')).astype(float) / 255
h, w, _ = paint.shape
y, x = np.mgrid[0:h, 0:w].astype(float)

# The lines and their point go: what is round them goes on under them, with the quiet clouds of its own foot
hole = smooth(((np.abs(x - 838) / 150) ** 3 + (np.abs(y - 213) / 62) ** 3) ** (1 / 3), 1.0, 0.62)
keep = (1 - hole)[..., None] ** 3 + 1e-5
under = blur(blur(paint * keep, 26) / blur(np.repeat(keep, 3, 2), 26), 8)
forms = light_of(paint) / light_of(blur(paint, 34))
forms = np.roll(np.clip(0.5 * forms + 0.5 * blur(forms, 2.5), 0.6, 1.5), (-(690 - 213), 120), axis=(0, 1))[..., None] ** 0.62
paint = paint * (1 - hole[..., None]) + under * forms * hole[..., None]

# The sky over it: its own dark clouds from further down, turned over
more = paint[::-1, ::-1][20:20 + UP + 150]
calm = 0.45 * smooth(np.arange(UP + 150)[:, None], 60, 250)[..., None]
more = more * (1 - calm) + np.array([12, 27, 39]) / 255 * calm
tall = np.zeros((h + UP, w, 3))
tall[UP:] = paint
seam = smooth(np.arange(UP + 150)[:, None] + noise((UP + 150, w), 34) * 24, UP - 6, UP + 84)
seam = np.maximum(seam, smooth(np.arange(UP + 150)[:, None], UP + 70, UP + 148))[..., None]
tall[:UP] = paint[0]
tall[:UP + 150] = more * (1 - seam) + tall[:UP + 150] * seam
H = h + UP
y, x = np.mgrid[0:H, 0:w].astype(float)
far = np.hypot(x - MOON[0], y - MOON[1])

# ---------- lit: the painter's clouds, their darkest the page's night ----------
lit = tall + 0.34 * (NIGHT - np.array([10, 24, 35]) / 255)

# ---------- unlit: the same forms in the night's slate ----------
L = light_of(lit)
wide = blur(L, 46)
form = np.log((L + 0.02) / (wide + 0.02))
form = np.where(form > 0, 0.62 * np.tanh(form / 0.62), form)
# Where the gold came from it is no lighter than elsewhere: nothing is there
stood = np.exp(-(np.hypot(x - 838, (y - UP - 200) * 1.15) / 165) ** 4)
form = form * (1 - 0.6 * stood)
base = 0.112 + 0.17 * np.clip(wide - 0.11, 0, 0.3) * (1 - 0.85 * stood)
U = base * np.exp(form * 1.25)
cold = np.array([0.66, 1.04, 1.36])
slate = np.array([0.90, 1.00, 1.14])
t = smooth(U, 0.08, 0.24)[..., None]
unlit = U[..., None] * (cold * (1 - t) + slate * t)

save('lit.avif', lit, quality=62, speed=3)
save('unlit.avif', unlit, quality=58, speed=3)

# ---------- near: the clouds before the moon's foot, along their own gold crests ----------
RIDGE = [(560, 274), (573, 287), (600, 294), (613, 296), (622, 313), (630, 327), (640, 336), (660, 338), (675, 341), (695, 339), (703, 334), (725, 333), (742, 337), (755, 345), (761, 356), (771, 360),
         (788, 358), (802, 356), (830, 352), (862, 347), (886, 340), (893, 328), (903, 314), (914, 303), (930, 297), (950, 294), (965, 295), (983, 289), (1000, 288), (1040, 300), (1100, 318)]
rx, ry = np.array(RIDGE, float).T
line = np.interp(np.arange(w), rx, ry) + UP
# Crisp along a crest; where there is only mist between the two clouds, a long way
mist = np.exp(-((np.arange(w) - 836) / 38.0) ** 2)
line = line + 10 * mist
deep = 2.2 + 26 * mist
tooth = light_of(blur(tall, 0.8) - blur(tall, 5))
near = smooth(y - line[None] + tooth * 60 + noise((H, w), 9) * 5 * mist[None], -deep[None], deep[None])
save('near.webp', np.asarray(Image.fromarray((near * 255).astype(np.uint8)).resize((w // 2, H // 2), Image.LANCZOS)) / 255, quality=80, method=6)

# ---------- sign: three strokes of a hand ----------
S = 3                                         # drawn so much finer than the painting
HALF = (236, 78)                              # half its box, in the painting's points
sh, sw = HALF[1] * 2 * S, HALF[0] * 2 * S
sy, sx = np.mgrid[0:sh, 0:sw].astype(float)
sx, sy = sx / S - HALF[0], sy / S - HALF[1]
fine = soft(rng.standard_normal((sh, sw)), 0.9); fine /= fine.std()
grit = noise((sh, sw), 2.4)
strokes = np.zeros((sh, sw))
#            middle      half   thick  falls   bows
for cx, cy, half, thick, falls, bows in [(-4, -30, 158, 7.4, -1.3, 2.4), (4, 0.5, 172, 8.0, 0.8, 3.0), (-1, 31, 150, 7.2, 1.5, 2.2)]:
    t = (sx - cx) / half
    wander = np.interp(sx[0], np.linspace(-HALF[0], HALF[0], 15), rng.standard_normal(15) * 0.55)
    wander = soft(wander, 20)
    swell = soft(np.interp(sx[0], np.linspace(-HALF[0], HALF[0], 34), rng.standard_normal(34)), 14)
    middle = cy + falls * t + bows * (0.4 - t * t) + wander[None]
    body = np.clip(1 - np.abs(t) ** 3.2, 0, 1) ** 0.8
    v = (sy - middle) / (thick * (0.34 + 0.66 * body) * (1 + 0.16 * swell[None]))
    # The hairs of it, only just to be seen: long, each of its own strength, and each runs out where it likes
    hairs = soft(rng.standard_normal((sh, sw)), (4.5, 260), mode='wrap'); hairs /= hairs.std()
    runs = soft(rng.standard_normal((sh, sw)), (5, 90), mode='wrap'); runs /= runs.std()
    edge = smooth(np.abs(v) + 0.05 * grit + 0.07 * runs, 1.34, 0.28)
    out = smooth(np.abs(t) + 0.06 * runs + 0.025 * grit, 1.02, 0.44)
    dry = np.clip(0.90 + 0.10 * hairs + (0.05 + 0.20 * np.abs(t) + 0.14 * np.abs(v)) * (0.6 * fine + 0.4 * grit) * 0.5, 0, 1.1)
    strokes = np.maximum(strokes, edge * out * dry)
    # Powder that lies beside it
    dust = np.exp(-(np.abs(v) / 2.5) ** 1.5) * smooth(np.abs(t), 1.12, 0.3) * smooth(fine + 0.5 * grit, 1.9, 3.0)
    strokes = np.maximum(strokes, dust * 0.34)
strokes = np.clip(strokes, 0, 1)
# And the point between them, as the painting has it: a grain of light, not a disc
point = smooth(np.hypot((sx - 1) / 1.06, sy + 0.5) + 0.22 * grit + 0.1 * fine, 9.8, 5.4)
gap = smooth(np.hypot((sx - 1) / 1.5, sy + 0.5) + 0.3 * grit, 7, 19)
strokes = np.maximum(strokes * gap, point)
close = soft(strokes, 3.2 * S)
wide_ = soft(strokes, 15 * S)
sign = np.dstack([strokes, close / close.max(), wide_ / wide_.max()])
edge = smooth(np.abs(sx) / HALF[0], 1, 0.86) * smooth(np.abs(sy) / HALF[1], 1, 0.72)
save('sign.webp', sign * np.dstack([np.ones_like(edge), edge, edge]), quality=88, method=6)

# ---------- end: as VibhutiSky draws it at rest (vibhutiLight.js, the same sums) ----------
def at(layer):
    """The sign's box in the frame."""
    px = (x - MOON[0] + HALF[0]) * S
    py = (y - (MOON[1] - 6) + HALF[1]) * S
    return map_coordinates(layer, [py, px], order=1, cval=0)
SPARK, AMBER, IVORY = np.array([0.98, 0.72, 0.36]), np.array([0.72, 0.42, 0.16]), np.array([1.0, 0.94, 0.76])
r, g, b = (at(soft(sign[..., i], 0.8) * (edge if i else 1))[..., None] for i in range(3))
breath = np.exp(-(far / 128) ** 1.5)[..., None]
glow = AMBER * (0.34 * breath + 0.40 * b) + SPARK * 0.42 * g
end = 1 - (1 - np.clip(lit, 0, 1)) * (1 - np.clip(glow * (0.5 + 1.7 * L[..., None]), 0, 1))
core = smooth(r, 0.25, 0.95)
ink = SPARK * (1 - core) + IVORY * core
end = end * (1 - r) + np.maximum(ink, end) * r
save('end.avif', end, quality=62, speed=3)

# ---------- face: the moon ----------
moon = np.asarray(Image.open(OUT.parents[1] / 'given/parts/moon/moon-face-large.webp').convert('RGBA').resize((1024, 1024), Image.LANCZOS)).astype(np.float32) / 255
rgb, a = moon[..., :3].astype(float), moon[..., 3].astype(float)
Y = light_of(rgb)
# A brush keeps the seas and the larger rays, not every crater
calm = cv2.bilateralFilter(Y.astype(np.float32), 11, 0.10, 5).astype(float)
Y = 0.60 * calm + 0.40 * Y
wash = noise((1024, 1024), 22) * 0.014 + noise((1024, 1024), 1.3) * 0.016
Y = np.clip(Y + wash, 0, 1)
t = np.clip((Y - 0.44) / 0.50, 0, 1)[..., None]
sea, mid, high = np.array([0.52, 0.45, 0.40]), np.array([0.86, 0.75, 0.57]), np.array([1.0, 0.95, 0.80])
face = np.where(t < 0.5, sea + (mid - sea) * t * 2, mid + (high - mid) * (t * 2 - 1))
save('face.webp', np.dstack([face, a]), quality=86, method=6)
