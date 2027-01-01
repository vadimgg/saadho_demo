"""
The moon that rose at the beginning of the page (given/parts/moon/moon-face-large.webp: NASA's CGI Moon Kit, credited there) at two later days of the same month, lit as the sun lights a ball:

    day-moon.webp    the last quarter in the morning sky: half of it, pale, its seas the colour of the sky behind them; the dark half isn't there, as by day it isn't
    thin-moon.webp   the last morning before the new moon: a thin edge of light
    earthshine.webp  the rest of that same moon, in the light the earth gives it: so little that it is only just not the sky

The moon wanes from the right, so what is lit is its left side, and the whole face turns with it, as it does in the sky.

    python3 src/playground/diksha-page/pages/ridge-crown/paint/moons.py      (numpy, opencv, pillow)
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE
face = np.asarray(Image.open(HERE.parents[1] / 'given/parts/moon/moon-face-large.webp').convert('RGBA')).astype('float32') / 255
N = face.shape[0]
MID, R = (N - 1) / 2, 0.47 * N          # the disc is 94% of the picture

yy, xx = np.mgrid[0:N, 0:N].astype('float32')
X, Y = (xx - MID) / R, (yy - MID) / R
Z = np.sqrt(np.clip(1 - X * X - Y * Y, 0, 1))


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


disc = smooth(1.0, 0.988, np.hypot(X, Y))
blank = face[..., :3].mean(-1)
blank = np.where(face[..., 3] > 0.9, blank, np.median(blank[disc > 0.9]))


def turned(towards):
    """The face, turned so that its left side looks `towards` (degrees from straight down, clockwise: 90 is the left)."""
    turn = cv2.getRotationMatrix2D((MID, MID), 90 - towards, 1)
    t = cv2.warpAffine(blank, turn, (N, N), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    lo, hi = np.percentile(t[disc > 0.99], [1, 99])
    return np.clip((t - lo) / (hi - lo), 0, 1)


def sun(share, towards):
    """How high the sun stands over each place: below 0 it is night there. share: how much of the disc is lit."""
    a, i = np.radians(towards), np.arccos(1 - 2 * share)
    return (-np.sin(a) * X + np.cos(a) * Y) * np.sin(i) - np.cos(i) * Z


def save(colour, alpha, size, name, quality=90):
    picture = np.dstack([np.broadcast_to(np.float32(colour), (N, N, 3)) if np.ndim(colour) == 1 else colour, alpha])
    # Made small with its light weighed by how much of it there is, so that no edge takes the colour of what isn't there
    weighed = np.dstack([picture[..., :3] * picture[..., 3:], picture[..., 3:]]).astype('float32')
    small = cv2.resize(weighed, (size, size), interpolation=cv2.INTER_AREA)
    small[..., :3] /= np.maximum(small[..., 3:], 1e-4)
    Image.fromarray((np.clip(small, 0, 1) * 255).round().astype('uint8')).save(OUT / f'{name}.webp', quality=quality, method=6)
    print(name, (OUT / f'{name}.webp').stat().st_size // 1024, 'kB')


mix = lambda a, b, t: np.float32(a) * (1 - t[..., None]) + np.float32(b) * t[..., None]

# By day
DAY = 116
seas = turned(DAY)
lit = smooth(0.0, 0.34, sun(0.53, DAY) + 0.05 * (seas - 0.5))
pale = mix([0.735, 0.79, 0.805], [0.93, 0.945, 0.94], seas ** 0.9)
limb = smooth(0.9, 1.0, np.hypot(X, Y))
pale = pale * (1 - 0.06 * limb[..., None])
save(pale, disc * lit * 0.88, 320, 'day-moon')

# Before the sun
THIN, SHARE = 33, 0.08          # on that morning over the ashram some 45 to 60, and 0.02: a little steeper it would slide off the summit, and thinner nobody would see it
seas = turned(THIN)
high = sun(SHARE, THIN)
edge = smooth(0.0, 0.13, high + 0.03 * (seas - 0.5)) * disc
save(mix([0.9, 0.84, 0.72], [1, 0.975, 0.91], 0.35 + 0.65 * seas), edge, 480, 'thin-moon')
save(mix([0.55, 0.63, 0.68], [0.78, 0.84, 0.87], seas), disc * (0.012 + 0.042 * seas) * (1 - edge), 480, 'earthshine')
