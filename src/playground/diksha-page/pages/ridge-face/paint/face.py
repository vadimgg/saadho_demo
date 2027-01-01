# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "scipy", "opencv-python-headless", "pillow>=11.3"]
# ///
"""The pictures of "The Sacred Initiation" where Shiva and Shakti are in the place of the moon (FaceOverRange.jsx), all out of the site's own:
assets/paintings/shiva-shakti-face.webp, the mountains by night (given/parts/moon/night-range.webp) and the true moon (given/parts/moon/moon-face-large.webp).

  In his painting's frame (1678 × 937), one light in three hours:
    first-light  before he is there: wide and low behind the mountains, uneven through the painting's own clouds
    dusk         the clouds round him have their light, and he is the dark between them
    him          he is seen; his cold half is almost the night
    mist         of the clouds under his shoulders only what is light, to lie before the mountains
  In the mountains' frame (1600 × 900):
    range        the same range with the light behind it: dark, a thin warm edge, warm haze in its valleys
  By itself:
    moon         the moon of the beginning, thin: where the painting had its own, which is painted over with the hair round it

    uv run src/playground/diksha-page/pages/ridge-face/paint/face.py [--look <file>]     --look: all of them as they lie at 1440, one under the other, to judge them by
"""
import argparse
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as soft

HERE = Path(__file__).resolve().parent
OUT = HERE.parent
GIVEN = OUT.parents[1] / 'given/parts/moon'
PAINTINGS = Path('assets/paintings')
NIGHT = np.array([0x17, 0x20, 0x24]) / 255  # --night-painted
WARM = np.array([0.95, 0.62, 0.33])  # --pigment-apricot, a little deeper: what comes through cloud
rng = np.random.default_rng(7)


def load(path, mode='RGB'):
    return np.asarray(Image.open(path).convert(mode)).astype(float) / 255


def save(name, a, quality):
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype('uint8')).save(OUT / f'{name}.avif', quality=quality, speed=2, subsampling='4:4:4')


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def blur(a, s):
    return np.dstack([soft(a[..., i], s) for i in range(a.shape[-1])]) if a.ndim == 3 else soft(a, s)


def light_of(a):
    return a @ np.array([0.3, 0.5, 0.2])


# ---------- his painting, its own moon painted over ----------

def moon_in(p, box):
    """The painted crescent: the largest light, pale thing in the box."""
    x0, y0, x1, y1 = box
    cut = p[y0:y1, x0:x1]
    pale = (cut.mean(-1) > 0.55) & (cut[..., 0] - cut[..., 2] < 0.36)
    _, parts, stats, _ = cv2.connectedComponentsWithStats(pale.astype('uint8'))
    full = np.zeros(p.shape[:2], 'uint8')
    full[y0:y1, x0:x1] = parts == 1 + np.argmax(stats[1:, 4])
    return full


def painted_over(p, hole, near, size=13):
    """Fills `hole` from its edge inwards, piece by piece, each with the piece from round about (`near`) that goes on best from what is there: hair goes on as hair, cloud as cloud."""
    x0, y0, x1, y1 = near
    a = (p[y0:y1, x0:x1] * 255).astype('float32')
    gone = hole[y0:y1, x0:x1].astype(bool)
    r = size // 2
    whole = ~cv2.dilate(gone.astype('uint8'), np.ones((size, size))).astype(bool)
    whole = whole[r:-r, r:-r]
    source = a.copy()
    while gone.any():
        edge = gone & cv2.dilate((~gone).astype('uint8'), np.ones((3, 3))).astype(bool)
        known = cv2.boxFilter((~gone).astype('float32'), -1, (size, size))
        y, x = np.unravel_index(np.argmax(np.where(edge, known, -1)), gone.shape)
        cut = np.s_[y - r:y + r + 1, x - r:x + r + 1]
        has = (~gone[cut]).astype('float32')
        cost = cv2.matchTemplate(source, a[cut], cv2.TM_SQDIFF, mask=np.dstack([has] * 3))
        yy, xx = np.mgrid[0:cost.shape[0], 0:cost.shape[1]]
        cost = np.where(whole, cost * (1 + np.hypot(yy + r - y, xx + r - x) / 120), np.inf)
        j, i = np.unravel_index(np.argmin(cost), cost.shape)
        piece = source[j:j + size, i:i + size]
        new = gone[cut]
        a[cut][new] = piece[new]
        gone[cut] = False
    out = p.copy()
    w = soft(hole[y0:y1, x0:x1].astype(float), 0.8)[..., None]
    w = np.maximum(w, hole[y0:y1, x0:x1, None])
    out[y0:y1, x0:x1] = p[y0:y1, x0:x1] * (1 - w) + a / 255 * w
    return out


face = load(PAINTINGS / 'shiva-shakti-face.webp')
H, W = face.shape[:2]
yy, xx = np.mgrid[0:H, 0:W].astype(float)
SEAM = 849  # where his half and hers meet
theirs = moon_in(face, (705, 255, 815, 365))
face = painted_over(face, cv2.dilate(theirs, np.ones((9, 9))), (640, 200, 850, 420))

# Over his head the two skies meet in a straight line: there they pass into one another
over = (1 - smooth(yy, 205, 245)) * np.exp(-((xx - SEAM) / 46) ** 2)
wide = np.dstack([soft(face[..., i], (3, 34)) for i in range(3)]) + face - blur(face, 3)
face += (wide - face) * np.clip(over * 1.5, 0, 1)[..., None]


def toned(p):
    """Its blue night brought to the page's slate; what is warm stays as it is painted, a little less yellow."""
    lab = cv2.cvtColor(p.astype('float32'), cv2.COLOR_RGB2LAB)
    slate = cv2.cvtColor(NIGHT[None, None].astype('float32'), cv2.COLOR_RGB2LAB)[0, 0]
    warm = smooth(lab[..., 2], -2, 20)[..., None]
    cold = lab.copy()
    cold[..., 1] = lab[..., 1] * 0.4 + slate[1] * 0.6
    cold[..., 2] = lab[..., 2] * 0.4 + slate[2] * 0.6
    lab[..., 2] *= 0.92
    return np.clip(cv2.cvtColor((cold * (1 - warm) + lab * warm).astype('float32'), cv2.COLOR_LAB2RGB), 0, 1)


def lit(p, by):
    """The painting with so much of its light (`by`, 0 to 1 at each point), over the night. Nothing in it is darker than the night for more than a shade."""
    over = p - NIGHT
    over = np.where(over < 0, over * 0.45, over) * np.array([1, 0.95, 0.97])  # a little light over slate would be olive
    return NIGHT + over * by[..., None]


def spot(x, y, rx, ry, power=2.0):
    return np.exp(-(((np.abs(xx - x) / rx) ** power) + (np.abs(yy - y) / ry) ** power))


tone = toned(face)
# The brightest places go on less bright: no light flashes here
l = light_of(tone)
tone *= (np.where(l > 0.42, 0.42 + (l - 0.42) * 0.55, l) / np.maximum(l, 1e-3))[..., None]
# The painting ends unevenly, as its clouds do
cloudy = soft(rng.normal(size=(H, W)), (26, 62))
cloudy = cloudy / cloudy.std() + 1.1 * (light_of(face) - soft(light_of(face), 90)) / 0.06
cloudy = soft(np.clip(cloudy, -2.2, 2.2), 12)
far = np.hypot((xx - SEAM) / 720, (yy - 520) / np.where(yy < 520, 375, 400)) - 0.065 * cloudy
ends = (1 - smooth(far, 0.18, 1.0)) ** 1.15

head = np.clip(spot(SEAM, 440, 190, 250, 3) * 1.25, 0, 1)
his = head * (1 - smooth(xx, SEAM - 5, SEAM + 5)) * smooth(yy, 330, 380) * np.clip(spot(SEAM, 480, 105, 170, 4) * 1.3, 0, 1)
by = ends * (0.60 + 0.28 * head) * (1 - 0.30 * his)
him = lit(tone, by)

# ---------- the light before he is there ----------
# What he covers is filled with the light of the clouds round him, and with the strokes of other clouds of the same painting
body = np.clip(spot(SEAM, 430, 250, 250, 4) * 1.4, 0, 1)
body = np.maximum(body, np.clip(spot(SEAM, 620, 330, 95, 4) * 1.3, 0, 1))
fill = blur(np.dstack([cv2.resize(cv2.inpaint((cv2.resize(tone, (W // 8, H // 8), interpolation=cv2.INTER_AREA) * 255).astype('uint8'),
      (cv2.resize(body, (W // 8, H // 8)) > 0.25).astype('uint8'), 5, cv2.INPAINT_TELEA), (W, H), interpolation=cv2.INTER_CUBIC) / 255]), 26)
strokes = np.roll(tone, (-40, -560), (0, 1))
strokes = light_of(strokes) - soft(light_of(strokes), 46)
strokes2 = np.roll(tone, (60, 560), (0, 1))
strokes2 = light_of(strokes2) - soft(light_of(strokes2), 46)
side = smooth(xx, SEAM - 150, SEAM + 150)
strokes = (strokes * side + strokes2 * (1 - side))[..., None]
air = tone * (1 - body[..., None]) + np.clip(fill * (1 + 1.9 * strokes), 0, 1) * body[..., None]
al = light_of(air)
drawn = np.clip(0.62 + (soft(al, 1.6) - soft(al, 70)) * 3.4, 0.16, 1.4)  # how the clouds break it
low = np.exp(-((xx - 900) / 560) ** 2) * (1 - smooth(yy, 740, 900)) * np.exp(-np.clip(700 - yy, 0, None) / 150)
low += 0.30 * np.exp(-((xx - 860) / 430) ** 2 - ((yy - 560) / 190) ** 2)
glow = low * drawn
# Thin over slate it is rose, or it would turn to olive; where it is strongest, ivory
thin = np.array([0.44, 0.34, 0.33])
full = np.array([0.90, 0.68, 0.46])
k = smooth(glow, 0.05, 1.1)[..., None]
first = NIGHT + (thin * (1 - k) + full * k - NIGHT) * np.clip(glow * 0.60, 0, 1)[..., None]
paper = soft(rng.normal(size=(H, W)), 1.1) + 1.6 * soft(rng.normal(size=(H, W)), 2.4)  # his painting's paper
first += (paper / paper.std() * 0.008 * np.clip(glow * 2.5, 0, 1))[..., None]

# ---------- the clouds have their light, he is the dark between them ----------
near = np.clip(spot(SEAM, 430, 165, 215, 3) * 1.3, 0, 1)
rim = smooth(light_of(tone), 0.3, 0.5)
face_ = np.clip(spot(SEAM, 480, 108, 190, 4) * 1.35, 0, 1)
dusk = lit(tone, ends * (0.30 + 0.30 * np.exp(-np.clip(740 - yy, 0, None) / 260)) * (1 - 0.72 * near * (1 - 0.35 * rim * (1 - face_))) * (1 - 0.70 * face_))
dusk += np.clip(first - NIGHT, 0, 1) * (0.55 * (1 - near) * (1 - soft(body, 20) * 0.5))[..., None]

# ---------- of the clouds under his shoulders, what is light ----------
m = soft(light_of(tone), 1.2)
m = smooth(m, 0.24, 0.47)
band = np.exp(-(((yy - 728 - 14 * np.sin(xx / 130)) / 50) ** 2)) * np.exp(-(np.abs(xx - 880) / 520) ** 3)
mist_a = np.clip(m * band * (0.52 + 0.3 * np.clip(np.abs(xx - 860) / 260, 0, 1)), 0, 1)
mist = np.dstack([np.clip(NIGHT + (tone - NIGHT) * 0.60, 0, 1), mist_a])

# ---------- the mountains, the light behind them ----------
ridge = load(GIVEN / 'night-range.webp', 'RGBA')
h, w = 900, 1600
# Drawn twice as fine as the range it comes from, its line with it; all lengths are in the frame's own points
FINE = 2
skyline = np.interp((np.arange(w * FINE) + 0.5) / FINE - 0.5, np.arange(w), soft(h - ridge[..., 3].sum(0), 0.45))
below = ridge.copy()  # its edge thins out into the sky: the colour goes on under it
for x, y in enumerate(np.ceil(skyline[::FINE]).astype(int) + 2):
    below[:y, x] = below[y, x]
ridge_ = cv2.resize(below.astype('float32'), (w * FINE, h * FINE), interpolation=cv2.INTER_CUBIC).astype(float)
ry, rx = (np.mgrid[0:h * FINE, 0:w * FINE] + 0.5) / FINE - 0.5
top = skyline
down = ry - top[None, :]
solid = smooth(down, -0.6, 0.6)
there = np.exp(-(np.abs(rx - 880) / 520) ** 2.4)
haze_l = light_of(ridge_[..., :3])
# It stands dark before the light: only a little of its own snow is left
dark = NIGHT * 0.84 + (ridge_[..., :3] - NIGHT) * 0.50
body_ = ridge_[..., :3] * (1 - there[..., None]) + dark * there[..., None]
# Down in the valleys haze has some of the light
valley = smooth(down, 40, 190) * (1 - smooth(ry, 560, 690)) * there
body_ += (WARM - NIGHT) * (valley * 0.10 * (0.6 + 2.2 * np.clip(haze_l - 0.14, 0, 0.3)))[..., None]
# A thin edge where the light comes over it, uneven: more where the ridge lies level
n = soft(rng.normal(size=w * FINE), 20)
n = np.clip(0.56 + 0.5 * n / n.std(), 0.04, 1.2)
edge = np.exp(-np.clip(down, 0, None) / 2.1) * there * n[None, :]
spill = np.exp(-np.clip(down, 0, None) / 17) * there * n[None, :]
body_ += (WARM * 1.02 - body_) * np.clip(edge * 0.58 + spill * 0.13, 0, 1)[..., None]
# Mist stands up behind it and has the light: nothing behind the mountains meets their edge
up = np.clip(soft(top, 26 * FINE)[None, :] - ry + 8, 0, None)
drift = cv2.resize(soft(rng.normal(size=(h, w)), (7, 42)).astype('float32'), (w * FINE, h * FINE)).astype(float)
strands = cv2.resize((soft(al, 1.5) - soft(al, 30)).astype('float32'), (w * FINE, h * FINE)).astype(float)  # the painting's own clouds in it, not an even breath
drift = 0.66 + 0.16 * drift / drift.std() + 5 * strands
bank = np.exp(-(up / 56) ** 1.5) * there * np.clip(drift, 0.06, 1.1) * 0.84
mist_c = NIGHT + (np.array([0.66, 0.46, 0.32]) - NIGHT) * (0.50 + 0.22 * np.clip(drift, 0, 1.2))[..., None]
a = solid + (1 - solid) * bank
range_ = np.dstack([np.clip((body_ * solid[..., None] + mist_c * ((1 - solid) * bank)[..., None]) / np.maximum(a, 1e-4)[..., None], 0, 1), a])

# ---------- the moon of the beginning, thin ----------
disc = load(GIVEN / 'moon-face-large.webp', 'RGBA')
n_ = disc.shape[0]
my, mx = np.mgrid[0:n_, 0:n_]
c, r_ = (n_ - 1) / 2, 0.94 * n_ / 2
X, Y = (mx - c) / r_, (my - c) / r_
Z = np.sqrt(np.clip(1 - X * X - Y * Y, 0, 1))
LIT, TOWARDS = 0.115, np.radians(-36)  # how much of it is lit; its lit edge, from straight down to the right
i = np.arccos(1 - 2 * LIT)
sun = -np.sin(TOWARDS) * X * np.sin(i) + np.cos(TOWARDS) * Y * np.sin(i) - np.cos(i) * Z
shown = disc[..., :3] * 0.84 + np.array([1, 0.93, 0.77]) * 0.16
crescent = np.dstack([np.clip(shown * 1.10 * np.array([1, 0.965, 0.89]), 0, 1), smooth(sun, 0.0, 0.17) * disc[..., 3]])
crescent = np.asarray(Image.fromarray((crescent * 255 + 0.5).astype('uint8')).resize((320, 320), Image.LANCZOS)) / 255



# Where a picture is only night it is nothing: the page's own night is there, the very same
there_ = smooth(ends, 0.02, 0.2)
him, dusk = np.dstack([him, there_]), np.dstack([dusk, np.maximum(there_, smooth(glow, 0.03, 0.16))])
first = np.dstack([first, smooth(soft(glow, 6), 0.03, 0.16)])
small = lambda a, wide: cv2.resize(a.astype('float32'), (wide, round(a.shape[0] * wide / a.shape[1])), interpolation=cv2.INTER_AREA)
save('first-light', small(first, 1120), 80)
save('dusk', dusk, 80)
save('him', him, 86)
save('mist', small(mist, 1120), 76)
save('range', small(range_, 2400), 80)
save('moon', crescent, 92)
# Over all of it a little of one paper: the painting and the mountains lie on the same sheet, and where the light thins out no ring shows
sheet = np.clip(np.abs(rng.normal(size=(240, 240))) * 1.7, 0, 5).round() / 255
Image.fromarray((np.dstack([np.ones((240, 240, 3)), sheet]) * 255 + 0.5).astype('uint8')).save(OUT / 'paper.webp', lossless=True, exact=True, quality=100)

ys, xs = np.nonzero(theirs)
print('their moon:', xs.min(), ys.min(), xs.max(), ys.max())

parser = argparse.ArgumentParser()
parser.add_argument('--look')
look = parser.parse_args().look
if look:
    R = 1440
    at = lambda a, wide: cv2.resize(a.astype('float32'), (wide, round(a.shape[0] * wide / a.shape[1])), interpolation=cv2.INTER_AREA)
    TOP, GO = 0, round(0.755 * H * R / W - 0.5625 * 0.561 * R)

    def scene(back, mix, front, moonlit=0):
        s = np.tile(NIGHT, (900, R, 1)).astype(float)
        b = at(back, R)
        s[: b.shape[0]] += (b[:900, :, :3] - s[: b.shape[0]]) * b[:900, :, 3:]
        if moonlit:
            d = round(R * 0.066)
            k = at(crescent, d)
            x0, y0 = round(R * 0.4155), round(R * 0.1492)
            s[y0:y0 + k.shape[0], x0:x0 + d] += (k[..., :3] - s[y0:y0 + k.shape[0], x0:x0 + d]) * k[..., 3:]
        night_ = at(ridge, R)
        back_ = at(range_, R)
        for lay, o in ((night_, 1), (back_, mix)):
            hh = min(900 - GO, lay.shape[0])
            s[GO:GO + hh] += (lay[:hh, :, :3] - s[GO:GO + hh]) * lay[:hh, :, 3:] * o
        foot = smooth(np.arange(900.0), GO + 810 * (0.5 + 0.07), GO + 810 * 0.86)[:, None, None]
        s += (NIGHT - s) * foot
        f = at(mist, R)
        s[: f.shape[0]] += (f[:900, :, :3] - s[: f.shape[0]]) * f[:900, :, 3:] * front
        return s

    Image.fromarray((np.clip(np.vstack([scene(first, 1, 0.3), scene(dusk, 1, 0.7), scene(him, 1, 1, 1)]), 0, 1) * 255).astype('uint8')).save(look)
