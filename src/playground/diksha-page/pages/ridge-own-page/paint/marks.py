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
    """One finger of ash on paper: the same finger as by night (night.py, `ash`), nearly dry. What lies there are the ways of the skin, long and thin, each with its own beginning and end; the paper is between them, and nothing is
    rubbed in. By day it is a light cool grey"""
    g = np.random.default_rng(seed)
    W, H = round(w * k), round(h * k)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)

    def grain(size, long=1.0):
        n = cv2.GaussianBlur(g.standard_normal((H, W)).astype(np.float32), (0, 0), sigmaX=size * long * k, sigmaY=size * k)
        return n / n.std()

    tooth = .5 + .16 * grain(.28, 2.2) + .12 * grain(.6, 2.6) + .07 * grain(2.0, 5)
    u, a = (x / W - .5) * 2.1, g.uniform(0, 6, 4)
    T = .27 * H
    mid = H * .5 + T * (.34 * u * u - .1) + T * .12 * np.sin(u * 2.7 + a[0]) + T * .05 * np.sin(u * 5.3 + a[1])
    v = (y - mid) / (T * (.92 - .26 * np.abs(u) ** 1.8 + .06 * np.sin(u * 4.1 + a[2])))
    body, lines = np.zeros((H, W), np.float32), 15
    for q in (np.arange(lines) + .5) / lines * 2 - 1:
        q += g.normal(0, .03)
        begins, ends = -.99 + .34 * abs(q) ** 1.5 + g.uniform(0, .22), 1.0 - .36 * abs(q) ** 1.5 - g.uniform(0, .30)
        full = g.uniform(.55, 1.12) * (1 - .30 * q * q) * (1 + .22 * np.sin(u * g.uniform(3, 8) + g.uniform(0, 6)))
        thin = g.uniform(.040, .085)
        body += full * np.exp(-(((v - q - .03 * np.sin(u * 3 + 6 * q)) / thin) ** 2)) * soft(begins - .03, begins + .16, u) * soft(ends + .05, ends - .34, u)
    much = np.clip(body, 0, 1.2)
    lies = soft(-.10, .34, much - tooth) * soft(.05, .25, much) * (.42 + .42 * np.clip(much, 0, 1))
    tone = lch(.785, .012, 272) * np.ones((H, W, 1)) + np.stack([.014 * grain(1.0, 1.5) - .05 * np.clip(much - .6, 0, 1), 0 * u, .004 * u], -1)
    return np.dstack([to_rgb(tone), 255 * np.clip(lies, 0, .9)])


if __name__ == "__main__":
    folder = sys.argv[1]
    pictures = {"day": day(1440, 420, 2, 51), "day-phone": day(800, 320, 2.4, 75), **{f"ash-{i + 1}": ash(s) for i, s in enumerate((3, 12, 8))}}
    for name, p in pictures.items():
        order = [2, 1, 0, 3][:p.shape[2]]
        cv2.imwrite(f"{folder}/{name}.png", np.clip(p[..., order], 0, 255).round().astype(np.uint8))
