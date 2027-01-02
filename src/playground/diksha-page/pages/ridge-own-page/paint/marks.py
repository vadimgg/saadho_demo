# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy", "numba", "opencv-python-headless"]
# ///
"""
What is hardly more than a ground (the brush is pages/ridge-own/paint/oil.py):
  day      the edge between the night and the paper under it: the night thins out over the paper. 1440 x 420 of the page's points, and a phone's, 800 x 320
  ash-1…3  a stroke of ash on the paper, for each of the three steps: see-through. 380 x 40

    uv run src/playground/diksha-page/pages/ridge-own-page/paint/marks.py <folder>
"""
import sys
from pathlib import Path

import cv2
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "ridge-own/paint"))
from oil import Sheet, hexa, lch, noise, sides, soft, to_rgb  # noqa: E402

PAPER, NIGHT = hexa("#fef2dc"), hexa("#172024")


def day(w, h, scale, seed, much=1.0):
    """The night thins out over the paper in long clouds, and the lowest of them has the first light"""
    k = scale
    W, H = round(w * k), round(h * k)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    v = y / H
    n = lambda across, down, s: noise(H, W, across * k, down * k, seed + s, 3)
    d = v + much * (.17 * n(900, 120, 0) + .10 * n(520, 46, 1) + .045 * n(260, 22, 2)) * soft(0, .3, v) * soft(1, .72, v)
    at = [(0, NIGHT), (.20, NIGHT), (.32, lch(.30, .032, 250)), (.42, lch(.42, .042, 275)), (.49, lch(.56, .05, 330)), (.555, lch(.72, .07, 40)), (.62, lch(.86, .07, 68)), (.72, lch(.93, .045, 78)), (.84, PAPER), (1, PAPER)]
    c = np.array([s[1] for s in at])
    t = np.stack([np.interp(d, [s[0] for s in at], c[:, i]) for i in range(3)], -1).astype(np.float32)
    g = cv2.GaussianBlur(d.astype(np.float32), (0, 0), 7 * k)
    a = np.arctan2(cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=5), -cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=5))
    a = np.arctan2(np.sin(2 * a), np.cos(2 * a) + .6) / 2  # along the clouds, and never far from lying
    s = Sheet(H, W, NIGHT, k, 5)
    for width, long, least in ((40, 240, -1), (24, 150, .006), (13, 86, .010), (7, 48, .016)):
        s.lay(cv2.GaussianBlur(t, (0, 0), width * .18 * k), a.astype(np.float32), width, long, least=least, stray=.06 + .003 * width, jitter=.007, spread=.012, wet=.5)
    s.look += (PAPER - s.look) * soft(.86, .98, v)[..., None]
    s.look += (NIGHT - s.look) * soft(.10, .01, v)[..., None]
    return sides(s.lit(where=soft(.01, .1, v) * soft(.99, .85, v)))


def ash(seed, w=380, h=40, k=3.0):
    """One finger of ash on paper. It is powder (night.py, `ash`), and on what is light one sees its shadow side: a cool grey, darker where it lies thick, and the paper through it"""
    g = np.random.default_rng(seed)
    W, H = round(w * k), round(h * k)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)

    def grain(size, long=1.0):
        n = cv2.GaussianBlur(g.standard_normal((H, W)).astype(np.float32), (0, 0), sigmaX=size * long * k, sigmaY=size * k)
        return n / n.std()

    tooth = .5 + .17 * grain(.3, 3) + .11 * grain(.55, 5) + .08 * grain(2.0, 6)
    u, a = (x / W - .5) * 2.16, g.uniform(0, 6, 4)
    T = .30 * H
    mid = H * .5 + T * (.34 * u * u - .1) + T * .12 * np.sin(u * 2.7 + a[0]) + T * .05 * np.sin(u * 5.3 + a[1])
    wide = T * (.86 - .34 * np.abs(u) ** 1.8 + .07 * np.sin(u * 4.1 + a[2]) + .04 * np.sin(u * 11 + a[3]))
    v = (y - mid) / wide
    at = [((np.clip(u, -1.3, 1.3) + 1.3) / 2.6 * 1023).astype(np.float32), ((np.clip(v, -2.5, 2.5) + 2.5) / 5 * 1023).astype(np.float32)]
    ways = [cv2.remap(cv2.resize(g.standard_normal(size).astype(np.float32), (1024, 1024), interpolation=cv2.INTER_CUBIC), *at, cv2.INTER_LINEAR) for size in ((16, 6), (34, 11), (70, 17))]
    streak = .20 * ways[0] + .17 * ways[1] + .11 * ways[2]
    along, across = soft(1.1, .25, np.abs(u + .05)), np.exp(-np.abs(v) ** 2.6)
    much = along * across * (1 + streak) + .2 * along * np.exp(-np.abs(v) / .8)
    lies = soft(-.16, .46, much - tooth) * soft(.04, .22, much)
    film = along ** .6 * np.exp(-np.abs(v * .95) ** 2.2) * np.clip(.46 + 1.2 * streak, .05, .85)
    lies = np.clip(1 - (1 - lies * (.35 + .5 * np.clip(much, 0, 1))) * (1 - film), 0, .94) * soft(0, .1, x / W) * soft(1, .9, x / W)
    tone = lch(.79, .014, 275) * np.ones((H, W, 1)) + np.stack([.05 * grain(1.0, 1.5) * .4 - .10 * np.clip(much, 0, 1) + .22 * streak * across, 0 * u, .006 * u], -1)
    return np.dstack([to_rgb(tone), 255 * lies])


if __name__ == "__main__":
    folder = sys.argv[1]
    pictures = {"day": day(1440, 420, 2, 51), "day-phone": day(800, 320, 2.4, 47), **{f"ash-{i + 1}": ash(s) for i, s in enumerate((3, 12, 21))}}
    for name, p in pictures.items():
        order = [2, 1, 0, 3][:p.shape[2]]
        cv2.imwrite(f"{folder}/{name}.png", np.clip(p[..., order], 0, 255).round().astype(np.uint8))
