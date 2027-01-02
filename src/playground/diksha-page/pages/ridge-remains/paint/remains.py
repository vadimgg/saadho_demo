# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "scipy", "opencv-python-headless", "pillow>=11.3"]
# ///
"""The pictures of "What is left of the moon" (RemainsSky.jsx), out of the site's own painting assets/paintings/tripundra-mist-dusk.png, in which three lines shine in the clouds.
Each in one frame, FRAME, the painting with more of its own dark cloud over it:

  lit     the clouds in gold, the three lines taken out: the moon stands there
  night   the same clouds, stroke for stroke, with the gold gone out of them
  near    how near the cloud is (white): the crests that lie before the moon's foot
  stars   a few, where the night between the clouds is deepest

and by itself, in the moon's own measure (ASH):

  ash     three strokes of ash as three fingers leave them, a little wider than the moon

    uv run src/playground/diksha-page/pages/ridge-remains/paint/remains.py [--look <folder>]     --look: how they lie together, to judge them by; writes nothing else
"""
import argparse
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as soft, gaussian_filter1d as soft1

HERE = Path(__file__).resolve().parent
OUT = HERE.parent
ROOT = OUT.parents[4]
rng = np.random.default_rng(108)

UP = 330                                 # how much is added over it
MOON = (836, 222, 160)                   # its middle and half its width, in the painting
W, H = 1672, 941 + UP
NIGHT = np.array([23, 32, 36]) / 255     # --night-painted of `dusk`


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def light_of(a):
    return a @ np.array([0.299, 0.587, 0.114])


def save(name, a, quality, kind='avif', **more):
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype('uint8')).save(OUT / f'{name}.{kind}', quality=quality, **more)


painting = np.asarray(Image.open(ROOT / 'assets/paintings/tripundra-mist-dusk.png').convert('RGB')) / 255

# ---------- The three lines go out of it: the light of the place, and the tooth of the paper from beside them ----------
ys, xs = np.mgrid[0:941, 0:1672].astype(float)
lines = smooth(np.maximum(np.abs(xs - 840) / 118, np.abs(ys - 213) / 42), 1.0, 0.82)
around = 1 - smooth(np.maximum(np.abs(xs - 840) / 118, np.abs(ys - 213) / 42), 1.02, 0.98)
under = np.dstack([soft(painting[..., c] * around, 26) for c in range(3)]) / (soft(around, 26)[..., None] + 1e-4)
tooth = painting - np.dstack([soft(painting[..., c], 7) for c in range(3)])
plain = under + np.roll(tooth, (96, 30), (0, 1))
painting = painting + (plain - painting) * lines[..., None]

# ---------- More sky: its own dark foot, turned over, over its head ----------
foot = painting[941 - UP - 90:][::-1].copy()
foot = foot * (0.94 * light_of(painting[:70]).mean() / light_of(foot[-120:]).mean())
lit = np.zeros((H, W, 3))
lit[UP:] = painting
over = smooth(np.arange(UP + 90.0), UP + 84, UP - 20)[:, None, None]
lit[: UP + 90] = foot * over + lit[: UP + 90] * (1 - over)
mx, my, mr = MOON[0], MOON[1] + UP, MOON[2]
Y, X = np.mgrid[0:H, 0:W].astype(float)
far = np.hypot(X - mx, Y - my) / mr

# ---------- The gold goes out: what is broad in the light becomes even, what is fine stays; and every tone is the night's ----------
L = np.log(light_of(lit) + 0.012)
broad = soft(L, 46)
fine = L - broad
mid = soft(fine, 2.2)
tone = np.exp(-2.30 + 0.52 * (broad - broad.mean()) + 0.86 * mid + 0.62 * (fine - mid))
tone = np.where(tone > 0.24, 0.24 + 0.45 * (tone - 0.24), tone)
steps = np.array([0, 0.05, 0.11, 0.2, 0.36])
colours = np.array([[3, 8, 13], [10, 18, 26], [25, 35, 43], [55, 66, 73], [104, 112, 114]]) / 255
night = np.dstack([np.interp(tone, steps, colours[:, c]) for c in range(3)])
# Its darkest is no darker than the page's night beside it
lit = 0.010 + lit * np.array([1.02, 0.99, 0.985])

# ---------- What lies before the moon: under these crests (found by eye, and then by the edge itself) ----------
CREST = np.array([(0, 240), (40, 290), (75, 308), (120, 305), (160, 325), (210, 320), (260, 300), (330, 302), (380, 320), (410, 345), (440, 372), (480, 374), (520, 368), (560, 380), (610, 362),
                  (660, 338), (740, 320), (800, 325), (835, 285), (860, 245), (920, 200), (1000, 182), (1050, 182), (1110, 165), (1160, 170), (1200, 185), (1250, 200), (1280, 225),
                  (1320, 235), (1370, 225), (1400, 250), (1440, 275)]) / 3 + np.array([620, 240])
xs1 = np.arange(1672.0)
crest = np.interp(xs1, CREST[:, 0], CREST[:, 1])
steep = -np.gradient(soft(light_of(painting), 0.9), axis=0)
for x in range(620, 1100):
    y = int(round(crest[x]))
    near_ = np.arange(y - 5, y + 6)
    crest[x] = near_[np.argmax(steep[near_, x] - 0.0012 * np.abs(near_ - y))]
misty = smooth(np.abs(xs1 - 812), 84, 40)
crest = soft1(crest, 1.1) * (1 - misty) + soft1(crest, 13) * misty
# In the middle the clouds are only mist: the moon goes down into it slowly
vague = 1.3 + 21 * smooth(np.abs(xs1 - 812), 78, 24)
rough = soft(rng.normal(size=(941, 1672)), (4, 9))
rough = rough / rough.std()
near = smooth((ys - crest) / vague + rough * 0.16 + 0.15, -1, 1.1)
near = near * (0.80 + 0.20 * smooth(ys - crest, 0, 26))
near = np.vstack([np.zeros((UP, W)), near]).astype('float32')

# ---------- A few stars, where no cloud is ----------
open_ = soft(tone, 14)
stars = np.zeros((H * 2, W * 2, 4))
stars[..., :3] = np.array([0.93, 0.93, 0.90])
placed = []
while len(placed) < 46:
    x, y = rng.uniform(40, W - 40), rng.uniform(70, UP + 300)
    d = np.hypot(x - mx, (y - my)) / mr
    if open_[int(y), int(x)] > 0.098 or d < 1.55 or any(np.hypot(x - a, y - b) < 62 for a, b in placed):
        continue
    if abs(x - mx) < 190 and y < my:      # the heading stands there
        continue
    placed.append((x, y))
    size = rng.choice([1.2, 1.5, 1.9, 2.5], p=[0.42, 0.32, 0.18, 0.08])
    strength = rng.uniform(0.5, 0.95) * (0.7 + 0.22 * size)
    warm = rng.uniform(0, 1)
    x2, y2 = x * 2, y * 2
    b = int(12 * size)
    yy, xx = np.mgrid[int(y2) - b:int(y2) + b + 1, int(x2) - b:int(x2) + b + 1]
    r = np.hypot(xx - x2, yy - y2)
    a = np.clip(strength * (np.exp(-(r / size) ** 2) + 0.10 * np.exp(-(r / (3.2 * size)) ** 2)), 0, 1)
    part = stars[yy[0, 0]:yy[-1, 0] + 1, xx[0, 0]:xx[0, -1] + 1]
    part[..., 3] = np.maximum(part[..., 3], a)
    part[..., :3] = np.array([0.86, 0.91, 0.97]) * (1 - warm) + np.array([0.99, 0.93, 0.82]) * warm
stars[..., 3] *= stars[..., 3] > 0.012

# ---------- The three strokes ----------
AW, AH = 1760, 860                       # ASH: its picture, 1.76 of the moon's widths wide
ONE = 1000                               # the moon's width in it
ay, ax = np.mgrid[0:AH, 0:AW].astype('float32')


def noise(h, w, sy, sx):
    n = soft(rng.normal(size=(h + 80, w + 80)), (sy, sx), mode='wrap')[40:-40, 40:-40]
    return n / n.std()


def stroke(cy, a, b, half, bow, lean):
    """One finger's: how much ash lies where. A finger is many fine lines beside each other; each takes up and runs out at a place of its own."""
    u = (ax[0] / AW - a) / (b - a)
    c = 2 * u - 1
    wander = soft1(rng.normal(size=AW), 130)
    line = cy + bow * (0.33 - c * c) + lean * c + wander / wander.std() * 1.6
    # It is as broad as the finger nearly all the way; only its ends are narrower
    broad_ = half * (0.50 + 0.50 * np.clip(np.sin(np.pi * np.clip(0.06 + 0.84 * u, 0, 1)), 0, 1) ** 0.6)
    broad_ *= 1 + 0.06 * (lambda n: n / n.std())(soft1(rng.normal(size=AW), 60))
    v = (ay - line) / broad_
    V, U = 96, 620
    hairs = 0.50 * noise(V, U, 1.7, 60) + 0.62 * noise(V, U, 5, 90) + 0.30 * noise(V, U, 1.1, 18)
    begins = soft1(rng.normal(size=V), 2.5)
    begins = 0.035 * begins / begins.std()
    ends = soft1(rng.normal(size=V), 1.8)
    ends = 0.075 * ends / ends.std()
    at_v, at_u = ((v + 1.4) / 2.8 * (V - 1)).astype('float32'), np.broadcast_to((np.clip(u, 0, 1) * (U - 1)).astype('float32'), v.shape).copy()
    streak = cv2.remap(hairs.astype('float32'), at_u, at_v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    first = np.interp(v, np.linspace(-1.4, 1.4, V), begins)
    last = np.interp(v, np.linspace(-1.4, 1.4, V), ends)
    # Pressed most a little before the middle
    press = smooth(u + first, 0.0, 0.30) * (1 - smooth(u + last, 0.50, 1.02)) ** 0.9
    across = np.exp(-np.abs(v / 0.84) ** 2.7)
    patch = noise(AH, AW, 9, 60)
    grain = 0.62 * noise(AH, AW, 0.95, 1.05) + 0.50 * noise(AH, AW, 2.1, 2.6) + 0.42 * noise(AH, AW, 5, 8)
    bed = 1.10 * press * across + (0.13 * streak + 0.10 * patch) * np.minimum(1, 1.7 * press * across + 0.05)
    # Powder: where little lies it is grains, where much lies one sees only that it isn't even
    return np.clip(smooth(bed + 0.17 * grain * np.clip(1.5 - bed, 0.60, 1.3), 0.08, 1.30), 0, 1) * smooth(across * press, 0.008, 0.06)


#                middle, y    from   to   half its height   its bow   how it leans
ash = np.zeros((AH, AW))
dust = np.zeros((AH, AW))
for place in [(266, 0.105, 0.905, 37, 30, -5), (424, 0.040, 0.968, 41, 35, 1), (584, 0.130, 0.878, 36, 31, 5)]:
    laid = stroke(*place)
    ash = np.maximum(ash, laid)
    # What didn't hold: a breath of it about the stroke, and more of it below
    dust = np.maximum(dust, 0.60 * soft(laid, (15, 30)) + 0.40 * np.roll(soft(laid, (32, 46)), 28, 0))
specks = np.clip(soft((rng.random((AH, AW)) < 0.010 * (dust / dust.max()) ** 0.8).astype(float), 0.9) * 3.2, 0, 1) * np.clip(0.5 + 0.3 * noise(AH, AW, 3, 3), 0, 1)
cloudy = np.clip(0.80 + 0.30 * noise(AH, AW, 16, 34) + 0.16 * noise(AH, AW, 1, 1.2), 0, 2)
amount = 1 - (1 - 0.86 * ash) * (1 - np.clip(0.36 * dust * cloudy, 0, 1)) * (1 - 0.55 * specks)
# Nothing reaches the picture's edge
amount *= smooth(ax, 0, 60) * smooth(ax, AW, AW - 60) * smooth(ay, 0, 50) * smooth(ay, AH, AH - 50)
relief = np.clip(0.16 + 0.70 * ash + 0.045 * noise(AH, AW, 0.8, 1.1) + 0.05 * noise(AH, AW, 1.8, 40) + 0.05 * noise(AH, AW, 9, 60), 0, 1)
strokes = np.dstack([np.interp(relief, [0, 0.5, 1], [p, q, r]) for p, q, r in ((0.50, 0.70, 0.890), (0.475, 0.655, 0.835), (0.445, 0.59, 0.752))] + [amount])

parser = argparse.ArgumentParser()
parser.add_argument('--look')
look = parser.parse_args().look
if look:
    face = np.asarray(Image.open(OUT.parents[1] / 'given/parts/moon/moon-face-large.webp').convert('RGBA')) / 255
    painted = np.asarray(Image.open(ROOT / 'assets/paintings/moon-face.webp').convert('RGBA')) / 255

    def over_(s, a, x0, y0, o=1):
        h, w = a.shape[:2]
        s[y0:y0 + h, x0:x0 + w] += (a[..., :3] - s[y0:y0 + h, x0:x0 + w]) * a[..., 3:] * o

    def put(a, wide):
        return cv2.resize(a.astype('float32'), (wide, round(a.shape[0] * wide / a.shape[1])), interpolation=cv2.INTER_AREA if wide < a.shape[1] else cv2.INTER_CUBIC).astype(float)

    def moon(s, pic, share, tint):
        m = put(pic, round(2 * mr / share))
        m[..., :3] = np.clip(m[..., :3] * tint, 0, 1)
        o = s.copy()
        glow = np.exp(-np.maximum(far - 1, 0) * 7) * 0.42 + np.exp(-np.maximum(far - 1, 0) * 2.1) * 0.13
        o += glow[..., None] * np.array([0.9, 0.65, 0.33]) * (1 - 0.7 * near[..., None])
        h, w = m.shape[:2]
        over_(o, m, mx - w // 2, my - h // 2)
        return o * (1 - near[..., None]) + (s + glow[..., None] * 0.35 * np.array([0.9, 0.65, 0.33])) * near[..., None]

    def out(name, a):
        Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(Path(look) / name, quality=93)

    out('lit.jpg', lit)
    out('night.jpg', night)
    out('full-true.jpg', moon(lit, face, 0.94, np.array([1.06, 0.99, 0.84])))
    out('full-painted.jpg', moon(lit, painted, 0.94, 1))
    end = night.copy()
    over_(end, put(stars, W), 0, 0)
    a = put(strokes, round(2 * mr * AW / ONE))
    over_(end, a, mx - a.shape[1] // 2, my - a.shape[0] // 2)
    out('end.jpg', end)
    big = cv2.resize(night[my - 190:my + 190, mx - 300:mx + 300].astype('float32'), (1560, 988), interpolation=cv2.INTER_CUBIC).astype(float)
    a = put(strokes, round(1560 * 2 * mr * AW / ONE / 600))
    over_(big, a, 780 - a.shape[1] // 2, 494 - a.shape[0] // 2)
    out('near.jpg', big)
else:
    save('lit', lit, 72)
    save('night', night, 74)
    save('near', cv2.resize(near, (W // 2, H // 2), interpolation=cv2.INTER_AREA), 80, 'webp')
    save('stars', stars, 60, 'webp', alpha_quality=100)
    save('ash', strokes, 84, 'webp', alpha_quality=100, exact=True)
