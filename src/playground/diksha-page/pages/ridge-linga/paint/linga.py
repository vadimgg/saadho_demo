"""
The pictures of "The pillar was Shiva" (LingaLight.jsx), from the site's own: shiva-shakti-linga, golden-pillar-slate and the moon that rises at the beginning.

    light.webp         the pillar's painting with its mountains sunk in the night: the light alone. Point by point over golden-pillar-slate, so that one goes into the other and the light stays
    linga-1672, -2880  the Linga, its cold half on the slate of --night-painted, its painted moon taken out; behind its head stands the pillar's own light, at the very place it has before (PILLAR)
    open-1 … open-4    how he comes out of the light: where he is clear first, and where last. Small and soft; each is laid as a mask over the same picture
    moon.webp          the full moon of the beginning as it is when new, at the place, the size and the turn of the painted one

    python3 linga.py   (numpy, scipy, Pillow, opencv-python-headless)

The painting is 1672 wide and on a sharp screen is drawn almost twice as large. What makes that look soft is its grain, which grows with it: so the grain is taken out, the forms are
made larger, and a paper's grain is laid over them again at the picture's own size. The ash on his forehead gets back its edge, and the flame and the drop are drawn anew over the painted ones,
as large and in the same place. The forms themselves are no finer than they were painted: one painting of 2800 or more would be better.
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

HERE = Path(__file__).resolve().parent
OUT = HERE.parent
SITE = HERE.parents[5]
PAINTINGS = SITE / 'assets/paintings'
NIGHT = np.array([0x17, 0x20, 0x24]) / 255

W, H = 1672, 941
AXIS = 841           # the seam between night and fire, across the painting
# Where the pillar's painting lies on this one (linga-light.css has the same three): its middle on the seam, its foot behind the first fold
PILLAR = {'scale': 1.06, 'x': AXIS - 836.5 * 1.06, 'y': 622 - 652 * 1.06}


def load(path, mode='RGB'):
    return np.asarray(Image.open(path).convert(mode)).astype('float32') / 255


def save(a, name, **how):
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype('uint8')).save(OUT / name, method=6, **how)


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def soft(a, s):
    return gaussian_filter(a, (s, s, 0) if a.ndim == 3 else s)


def mix(a, b, t):
    return a + (b - a) * (t[..., None] if np.ndim(t) == 2 and np.ndim(a) == 3 else t)


yy, xx = np.mgrid[0:H, 0:W].astype('float32')

# ---------- The light alone ----------
pillar = load(PAINTINGS / 'golden-pillar-slate.webp')
pillar[-6:] = pillar[-7]                       # its last rows are violet
# What the light is just over the mountains goes on down and goes out, in amber and not in the green that gold and slate make
AMBER = np.float32([1, 1.3, 1.7])
foot = gaussian_filter(pillar[572:600].mean(0), (5, 0))
side = xx - 836.5
down = np.clip((yy - 560) / 160, 0, None)
along = (836.5 + side * (1 + 0.35 * down ** 2)).clip(0, W - 1)
goes_on = cv2.remap(np.broadcast_to(foot[None], (4, W, 3)).astype('float32').copy(), along.astype('float32'), np.ones_like(along), cv2.INTER_LINEAR)
goes_on += np.roll(pillar - soft(pillar, 3), 120, 0) * 0.8
goes_on = mix(pillar, goes_on, smooth(yy, 556, 604))
# Its foot goes out softly and round; the glow that lay on the mountains goes with them, and most of the mist, so that a pillar is left and no flame
warm = smooth(soft(goes_on[..., 0] - goes_on[..., 2], 6), 0.0, 0.18)
glows = (1 - smooth(yy + 26 * (side / 90) ** 2, 540, 730)) * (1 - 0.94 * smooth(np.abs(side), 34, 168) * smooth(yy, 400, 560))
mist = np.exp(-(side / 380) ** 2) * (1 - smooth(yy, 360, 690))
# Where its glow is gone there is the mist from beside it, or the place would be darker than the night round it
cold = (goes_on - NIGHT) * mist[..., None]
beside = soft(cold * (1 - warm)[..., None], 26) / np.maximum(soft(1 - warm, 26), 0.05)[..., None]
light = NIGHT + mix(cold, beside, warm) * (1 - warm * glows)[..., None] + (goes_on - NIGHT) * (warm[..., None] * np.clip(glows, 0, 1)[..., None] ** AMBER)
save(light, 'light.webp', quality=90)

# ---------- The Linga: its moon out, its cold half on the slate ----------
linga = load(PAINTINGS / 'shiva-shakti-linga.webp')
x0, y0, x1, y1 = 700, 225, 815, 335
cut = linga[y0:y1, x0:x1]
lit = ((cut.mean(-1) > 0.58) & (cut[..., 0] - cut[..., 2] < 0.36)).astype('uint8')
_, parts, stats, _ = cv2.connectedComponentsWithStats(lit)
gone = np.zeros((H, W), 'uint8')
gone[y0:y1, x0:x1] = parts == 1 + np.argmax(stats[1:, 4])
gone = cv2.dilate(gone, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))
filled = cv2.inpaint((linga * 255).astype('uint8'), gone, 7, cv2.INPAINT_TELEA).astype('float32') / 255
linga = mix(linga, mix(filled, soft(filled, 5), soft(gone.astype('float32'), 2)), np.clip(soft(gone.astype('float32'), 2) * 1.6, 0, 1))

# Its forms without the grain
forms = linga.copy()
for _ in range(3):
    forms = cv2.bilateralFilter(forms, 11, 0.09, 4)
forms = mix(forms, cv2.GaussianBlur(forms, (0, 0), 1.6), np.float32(0.6))


def to_slate(p):
    lab = cv2.cvtColor(p.astype('float32'), cv2.COLOR_RGB2LAB)
    n = cv2.cvtColor(np.float32([[NIGHT]]), cv2.COLOR_RGB2LAB)[0, 0]
    cold = lab.copy()
    cold[..., 1] = lab[..., 1] * 0.5 + n[1] * 0.5
    cold[..., 2] = lab[..., 2] * 0.45 + n[2] * 0.55
    cold[..., 0] = np.maximum(lab[..., 0], n[0] * 0.96) * 0.97 + 0.3
    return np.clip(cv2.cvtColor(mix(cold, lab, smooth(lab[..., 2], 0, 14)).astype('float32'), cv2.COLOR_LAB2RGB), 0, 1)


forms = to_slate(forms)

# His outline: where his head and his shoulders are, in front of the light
rng = np.random.default_rng(5)
head = np.hypot(xx - AXIS, np.minimum(yy - 400, 0) * 109 / 98)       # round above
shoulders = np.interp(yy[:, 0], [400, 440, 480, 520, 560], [109, 116, 130, 152, 185])[:, None]
ragged = gaussian_filter(rng.normal(size=(H, W)), 3)
body = smooth(shoulders - head + ragged / ragged.std() * 1.5, -5, 6) * (1 - smooth(yy, 545, 600))

# ---------- The pillar's light behind his head, and on up into the night ----------
place = np.float32([[PILLAR['scale'], 0, PILLAR['x']], [0, PILLAR['scale'], PILLAR['y']]])
stood = cv2.warpAffine(light.astype('float32'), place, (W, H), flags=cv2.INTER_CUBIC, borderValue=[float(c) for c in NIGHT])
off = np.abs(xx - AXIS)
rise = smooth(yy, 52, 330)
core = np.exp(-((off / (9 + 17 * rise)) ** 2)) * rise ** 1.1
glow = np.exp(-((off / (20 + 52 * rise)) ** 1.5)) * rise ** 1.2
behind = (1 - body) * (1 - smooth(yy, 310, 400))
with_light = mix(forms, np.float32([0.93, 0.56, 0.20]), (glow * 0.62 * behind)[..., None] ** AMBER ** 0.5)
with_light = mix(with_light, np.float32([1.0, 0.84, 0.47]), (core * 0.9 * behind)[..., None] ** AMBER ** 0.6)

# On the slate the light in the seam has gone green: amber again
seam = np.exp(-((off - 8) / 26) ** 2) * smooth(yy, 425, 470) * (1 - smooth(yy, 540, 575)) * smooth(xx, AXIS - 14, AXIS + 2)
with_light = mix(with_light, with_light.mean(-1, keepdims=True) * np.float32([1.42, 0.98, 0.56]), seam * 0.7)

# ---------- Larger, and the grain at its true size ----------
K = 2880 / W


def larger(a, k=K):
    return cv2.resize(a.astype('float32'), (round(W * k), round(H * k)), interpolation=cv2.INTER_CUBIC)


big = larger(with_light)
big = np.clip(big + (big - soft(big, 2.2)) * 0.7, 0, 1)

# The ash and the flame on his forehead: brighter than what is round them, in the painting itself
bx0, by0, bx1, by1 = 785, 345, 900, 445
brow = linga[by0:by1, bx0:bx1]
round_it = cv2.medianBlur((brow * 255).astype('uint8'), 31).astype('float32') / 255
mark = smooth((brow - round_it).mean(-1), 0.07, 0.22)
by, bx = np.mgrid[by0:by1, bx0:bx1].astype('float32')
mark = soft(mark * smooth(np.abs(bx - AXIS), 5, 8), 0.6)           # the ash; the flame is drawn over it
large = lambda a: cv2.resize(a, None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC)
mark4 = smooth(soft(large(mark), 2.4), 0.3, 0.62)
tint4 = soft(large(cv2.dilate(brow * (mark > 0.5)[..., None], np.ones((5, 5)))), 2)
full = np.zeros((H * 4, W * 4), 'float32')
tint = np.zeros((H * 4, W * 4, 3), 'float32')
full[by0 * 4:by1 * 4, bx0 * 4:bx1 * 4] = mark4
tint[by0 * 4:by1 * 4, bx0 * 4:bx1 * 4] = tint4
size = (big.shape[1], big.shape[0])
mark = cv2.resize(full, size, interpolation=cv2.INTER_AREA)
big = mix(big, cv2.resize(tint, size, interpolation=cv2.INTER_AREA), mark * 0.94)

# The flame and the drop under it, where they are and as large as they are
fy, fx = np.mgrid[0:big.shape[0], 0:big.shape[1]].astype('float32') / K
u = (fy - 392) / 39
flame = smooth(5.6 * np.clip(1 - u * u, 0, 1) ** 1.25 - np.abs(fx - AXIS - 0.5 * np.sin(fy / 9)), -0.5, 0.6) * (np.abs(u) < 1)
flame = np.maximum(flame, smooth(3.6 - np.hypot(fx - AXIS, fy - 434), -0.5, 0.6))
big = mix(big, np.float32([0.95, 0.68, 0.34]) * (1 - 0.1 * np.abs(u.clip(-1, 1)))[..., None], flame * 0.92)
mark = np.maximum(mark, flame)

# The paper, as fine as this picture's own points
noise = rng.normal(size=big.shape[:2]).astype('float32')
fine = gaussian_filter(noise, (0.7, 1.1)) - gaussian_filter(noise, (2.2, 3.2))
noise = rng.normal(size=big.shape[:2]).astype('float32')
coarse = gaussian_filter(noise, (2.0, 3.0)) - gaussian_filter(noise, (6, 9))
tooth = fine / fine.std() + 0.7 * coarse / coarse.std()
lum = big.mean(-1)
big = np.clip(big * (1 + tooth * (0.013 + 0.011 * smooth(lum, 0.1, 0.5)) * (1 - 0.5 * mark))[..., None], 0, 1)
save(big, 'linga-2880.webp', quality=82)
small = cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA)
save(small, 'linga-1672.webp', quality=86)

# ---------- How he comes out of the light ----------
# The light spreads behind him first, so that his shoulders stand in it; then what is left of the pillar before him grows narrow, down to the seam and the flame on his forehead
near = np.hypot(off / 700, np.where(yy < 340, (340 - yy) / 330, np.maximum(yy - 480, 0) / 260))
time_out = 0.02 + 0.98 * np.clip(near, 0, 1)
time_in = 0.58 - 0.38 * np.clip(off / 105, 0, 1) ** 0.8 - 0.1 * smooth(yy, 400, 540) * (1 - smooth(off, 30, 80))
time_in = time_in + 0.3 * smooth(yy, 430, 590) * smooth(off, 45, 165)        # the folds of his foot as late as those beside them
# In front of him, and down where the pillar's foot was
inside = np.maximum(body, smooth(130 - off, -40, 40) * smooth(yy, 500, 560) * (1 - smooth(yy, 560, 720)))
time = mix(time_out[..., None], time_in[..., None], soft(inside, 5))[..., 0]
uneven = gaussian_filter(rng.normal(size=(H, W)), (30, 60))
time = soft(time + uneven / uneven.std() * 0.02, 4)
for n, (a, b) in enumerate([(0.05, 0.26), (0.18, 0.42), (0.32, 0.60), (0.48, 0.92)], 1):
    m = cv2.resize((1 - smooth(time, a, b)).astype('float32'), (418, 235), interpolation=cv2.INTER_AREA)
    save(np.dstack([np.ones((235, 418, 3), 'float32'), m]), f'open-{n}.webp', quality=60, alpha_quality=90)

# Where the whole goes out into the night: on no side in a straight line
wave = gaussian_filter(rng.normal(size=(H, W)), (40, 90))
wave = wave / wave.std()
edge = smooth(xx + wave * 32, 110, 600) * smooth(W - xx + wave * 32, 110, 600) * smooth(yy + wave * 6 * smooth(off, 60, 300), 40, 250 - 170 * np.exp(-(off / 90) ** 2)) * (1 - smooth(yy + wave * 16, 580, 738))
edge = cv2.resize(edge.astype('float32'), (418, 235), interpolation=cv2.INTER_AREA)
save(np.dstack([np.ones((235, 418, 3), 'float32'), edge]), 'edge.webp', quality=60, alpha_quality=92)

# ---------- The moon on his head ----------
face = load(SITE / 'src/playground/diksha-page/given/parts/moon/moon-face-large.webp', 'RGBA')
n = face.shape[0]
my, mx = np.mgrid[0:n, 0:n]
r = 0.94 * n / 2
X, Y = (mx - (n - 1) / 2) / r, (my - (n - 1) / 2) / r
Z = np.sqrt(np.clip(1 - X * X - Y * Y, 0, 1))
part, turn = 0.13, np.radians(43)               # how much of it is lit, and its lit edge: down and to the right
i = np.arccos(1 - 2 * part)
sun = (np.cos(turn) * Y + np.sin(turn) * X) * np.sin(i) - np.cos(i) * Z
alpha = smooth(sun, 0, 0.13) * smooth(-np.hypot(X, Y), -1.0, -0.982)
seas = face[..., :3].mean(-1, keepdims=True)
ivory = np.clip((0.62 + 0.42 * seas) * np.float32([1, 0.95, 0.84]), 0, 1)
moon = Image.fromarray((np.dstack([ivory, alpha]) * 255 + 0.5).astype('uint8')).resize((320, 320), Image.LANCZOS)
moon.save(OUT / 'moon.webp', quality=90, method=6)
