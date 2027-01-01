"""
What stands there: the range of the Path (assets/paintings/misty-mountains.webp, 1600 x 900), as a painter sees it before the first stroke. Which point belongs to which mountain,
how far under its edge it is, where the snow lies in the light, and which way the slope falls. The edges of the near mountains were drawn by hand over the picture.
"""
import cv2
import numpy as np

from painter import W, noise, soft

MIDDLE = [(440, 712), (500, 692), (560, 666), (640, 645), (700, 612), (780, 580), (840, 560), (880, 537), (900, 533), (940, 545), (1000, 558), (1060, 580), (1130, 605), (1200, 640), (1290, 678), (1400, 730)]
LEFT = [(0, 630), (50, 624), (110, 635), (150, 652), (210, 647), (270, 668), (340, 690), (430, 700), (470, 713), (540, 722), (620, 755), (720, 785), (790, 806), (900, 842), (1000, 880)]
RIGHT = [(440, 916), (620, 862), (740, 838), (850, 806), (940, 795), (1000, 765), (1060, 738), (1150, 718), (1200, 698), (1280, 668), (1340, 645), (1380, 625), (1440, 597), (1500, 570), (1560, 546), (1600, 543)]
FRONT = [(1000, 930), (1050, 905), (1130, 868), (1220, 832), (1330, 812), (1420, 788), (1480, 755), (1540, 736), (1600, 738)]


def line(points, seed, rough=2.6):
    """How high an edge is at each x; outside it, far below."""
    xs, ys = zip(*points)
    y = np.interp(np.arange(W), xs, ys, left=4000, right=4000)
    r = np.random.default_rng(seed)
    n = sum(np.interp(np.arange(W), np.arange(0, W + 99, step), r.normal(0, rough * much, len(np.arange(0, W + 99, step)))) for step, much in ((31, 1.3), (11, .8)))
    return y + n


class Form:
    def __init__(self, h, root="."):
        """h: how high the sheet is; the range stands on it where it stands in its picture."""
        self.h = h
        day = cv2.imread(f"{root}/assets/paintings/misty-mountains.webp").astype(np.float32)
        night = cv2.imread(f"{root}/src/playground/diksha-page/given/parts/moon/night-range.webp", cv2.IMREAD_UNCHANGED)
        light = day @ np.array([.3, .4, .3], np.float32)
        light = cv2.bilateralFilter(light, 9, 12, 5)
        sky = np.argmax(night[..., 3] > 127, axis=0).astype(np.float32)
        sky[:145] = np.interp(np.arange(145), [0, 50, 90, 125, 145], [566, 582, 588, 574, 584])
        self.y, self.x = np.mgrid[0:h, 0:W].astype(np.float32)
        grow = lambda a: a[:h] if h <= 900 else np.pad(a, ((0, h - 900), (0, 0)), mode="edge")
        self.light = grow(light)
        self.edges = {"far": sky, "middle": line(MIDDLE, 1), "left": line(LEFT, 2), "right": line(RIGHT, 3), "front": line(FRONT, 4)}
        # Which mountain is in front at each point
        self.plane = np.zeros((h, W), np.uint8)
        self.names = list(self.edges)
        for i, name in enumerate(self.names):
            self.plane[self.y >= self.edges[name]] = i + 1
        self.under = {n: self.y - e for n, e in self.edges.items()}
        self._ways(light)

    def is_(self, name):
        return self.plane == self.names.index(name) + 1

    def _ways(self, light):
        """The way a brush goes at each point: on the snow along the ribs of the rock, elsewhere as the edge above it falls."""
        g = cv2.GaussianBlur(light, (0, 0), 2.2)
        gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)
        b = lambda a: cv2.GaussianBlur(a, (0, 0), 9)
        xx, yy, xy = b(gx * gx), b(gy * gy), b(gx * gy)
        along = .5 * np.arctan2(2 * xy, xx - yy) + np.pi / 2  # across the change
        sure = np.sqrt((xx - yy) ** 2 + 4 * xy ** 2) / (xx + yy + 1e-3)
        h = self.h
        fit = lambda a: a[:h] if h <= 900 else np.pad(a, ((0, h - 900), (0, 0)), mode="edge")
        along, sure = fit(along), fit(sure)
        ways = {}
        for name, e in self.edges.items():
            s = cv2.GaussianBlur(np.where(e < 3000, e, np.nan_to_num(e)).reshape(1, -1).astype(np.float32), (0, 0), 16 if name == "far" else 40)[0]
            tilt = np.clip(np.gradient(s), -.9, .9)
            way = np.arctan(tilt * (1.25 if name == "far" else 1))[None].repeat(h, 0)
            ways[name] = way
        far = ways["far"]
        t = np.clip(sure * 1.2 - .1, 0, 1)
        v = np.exp(2j * along) * t + np.exp(2j * far) * (1 - t) * .7
        ways["far"] = (np.angle(v) / 2).astype(np.float32)
        self.way = {n: np.degrees(w) for n, w in ways.items()}

    def snow(self):
        """0 rock in shade … 1 snow in the light, on the far range. Only there: lower down what is bright in the picture is mist."""
        return soft(205, 247, self.light)
