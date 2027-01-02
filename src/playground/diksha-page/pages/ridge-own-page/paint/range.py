# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy", "numba", "opencv-python-headless"]
# ///
"""
The real range (pages/ridge-true: its drawing, and what of it is snow, rock and mist) in the oil of the painted night (pages/ridge-own/paint/oil.py), at its hours.
They are the same mountains, and never the same picture: each hour stands somewhere else before them (VIEWS).
morning  all of them, hardly there, under the three steps
evening  near to the long wall of snow at the left: the last light is on it, and night comes up out of the valley
dark     before the near mountain's long shoulder, by night; light: the same with the light of the initiation behind it. Both are one sheet, and lie on one another
dawn     near to the sharp peak at the right: the old moon, thin, an hour before the sun

    uv run src/playground/diksha-page/pages/ridge-own-page/paint/range.py <folder> [morning evening dark light dawn] [--rough]
"""
import importlib
import sys
import time
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parents[1] / "ridge-own/paint"), str(HERE.parents[1] / "ridge-true/paint")]
import oil  # noqa: E402
from oil import Sheet, hexa, lch, noise, sides, soft, to_rgb  # noqa: E402

PAPER, SAND, NIGHT = hexa("#fef2dc"), hexa("#f7e6c9"), hexa("#172024")  # --paper, --paper-2, --night-painted in dusk: the grounds a picture comes out of and goes into


def ramp(v, stops):
    at, c = [s[0] for s in stops], np.array([s[1] for s in stops])
    return np.stack([np.interp(v, at, c[:, i]) for i in range(3)], -1).astype(np.float32)


def mix(a, b, t):
    return (a + (np.asarray(b, np.float32) - a) * np.asarray(t, np.float32)[..., None]).astype(np.float32)


def blur(a, s):
    return cv2.GaussianBlur(a.astype(np.float32), (0, 0), s)


# left, right: how much of the drawing's width one sees (0 to 1); high: the picture's height, its width is 1440, or `wide`; top: how far down it the heads of the range are; from_left: where the light comes from
VIEWS = {
    "morning": dict(left=0, right=1, high=810, top=.446),
    "evening": dict(left=.0, right=.575, high=860, top=.43),
    "dark": dict(left=.053, right=1.113, wide=2400, high=1000, top=.63),
    "light": dict(left=.053, right=1.113, wide=2400, high=1000, top=.63),
    "dawn": dict(left=.465, right=1, high=900, top=.52, from_left=True),
}
HEADS = 722  # how far down the drawing the highest of its heads is


def drawing(folder):
    """What there is, 2880 x 1620, before any hour has come over it, lit from the right and from the left. Made once (it takes a while) and kept in the folder."""
    kept = Path(folder) / "drawing.npz"
    if not kept.exists():
        true, grey = importlib.import_module("range"), np.array([.3, .4, .3], np.float32)  # pages/ridge-true/paint/range.py
        right = true.morning() @ grey
        true.facing = lambda z, s, was=true.facing: was(z[:, ::-1], s)[:, ::-1]
        true.MASSES["far"] = [[], []]  # its broad shades are drawn for the light from the right
        np.savez(kept, right=right.astype(np.float32), left=(true.morning() @ grey).astype(np.float32), **{f"e_{k}": v for k, v in true.EDGE.items()})
    return np.load(kept)


class Land:
    """The range as one sees it from one place"""

    def __init__(self, folder, left, right, high, top, wide=1440, from_left=False):
        d = drawing(folder)
        light, edges = d["left" if from_left else "right"], {k[2:]: d[k] for k in d.files if k.startswith("e_")}
        H, W = light.shape
        self.w, self.h = wide * 2, high * 2
        self.near_by = z = self.w / W / (right - left)
        self.y, self.x = np.mgrid[0:self.h, 0:self.w].astype(np.float32)
        X, Y = self.x / z + left * W, (self.y - top * self.h) / z + HEADS
        X = W - 1 - np.abs(W - 1 - np.abs(X))  # past its ends the range goes on as it came
        self.light = cv2.remap(light, X, Y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        self.level = Y / H  # how far down the land is: the same mist lies at the same height of it
        self.edge = {k: (np.interp(X[0], np.arange(W), np.minimum(e, 8000)).astype(np.float32) - HEADS) * z + top * self.h for k, e in edges.items()}
        self.X = X
        self.dark = soft(246, 203, self.light)  # rock, wood and the snow's own shade
        self.below = below = {k: self.y - e[None] for k, e in self.edge.items()}
        self.near = np.maximum.reduce([below[k] for k in ("brown", "left", "right", "foothill", "spurfar")])
        self.snow = (below["far"] > 0) & (self.near < 0)
        self.hills = self.near >= 0
        self.top = np.maximum(below["far"], self.near)

    def way(self):
        """Down the slopes, along the ribs; further down it lies as mist does."""
        z = self.near_by
        g = blur(self.light, 5 * z ** .5)
        gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=5), cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=5)
        a, m = np.arctan2(gx, -gy), np.hypot(gx, gy)
        m = np.minimum(1.5, m / np.percentile(m[self.snow], 75))
        # Where nothing is told, a slope falls to the side its edge falls to
        fall = np.zeros_like(self.light)
        for name in ("far", "foothill", "spurfar", "left", "brown", "right"):
            e = np.clip(self.edge[name], 0, self.h)
            s = np.gradient(cv2.GaussianBlur(e.reshape(1, -1).astype(np.float32), (0, 0), 46)[0])
            lean = np.pi / 2 - np.clip(s, -1, 1) * .55
            fall = np.where(self.below[name] > 0, lean[None], fall)
        c, s = m * np.cos(2 * a) + .7 * np.cos(2 * fall), m * np.sin(2 * a) + .7 * np.sin(2 * fall)
        low = soft(60 * z, 330 * z, self.top + 40 * noise(self.h, self.w, 420, 120, 7)) * soft(.55, .68, self.level)
        lie = .10 * noise(self.h, self.w, 500, 140, 8)
        c, s = c * (1 - low) + 1.4 * low * np.cos(2 * lie), s * (1 - low) + 1.4 * low * np.sin(2 * lie)
        return (np.arctan2(blur(s, 5), blur(c, 5)) / 2).astype(np.float32)


class Hour:
    def __init__(self, land, seed):
        self.__dict__.update(land.__dict__)
        self.land, self.seed = land, seed

    def n(self, across, down, seed, angle=0):
        return noise(self.h, self.w, across, down, seed, angle)

    def clouds(self, slope, banks, much=.85, calm=0.0):
        """How thick the clouds are, as the painted night has them: banks [(how far down at the middle, how thick, how much)]"""
        climb = self.y + slope * (self.x - self.w / 2)
        d = sum(k * np.exp(-((climb - at) / wide) ** 2) for at, wide, k in banks) - calm
        t, a, s = 0, 1, 0
        for i in range(6):
            t, s = t + a * self.n(1000 / 1.9 ** i, 300 / 1.9 ** i, self.seed + i, -np.degrees(np.arctan(slope))), s + a
            a *= .55
        d = d + much * t / s - .30
        bent = [self.n(700, 380, self.seed + 50) * 80, self.n(560, 300, self.seed + 51) * 46]
        return cv2.remap(d.astype(np.float32), self.x + bent[0], self.y + bent[1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)

    def under(self, d, wide):
        """Where a cloud's lower side is, 0 to 1: the sun stands below it, so only that side is lit, and never all of it"""
        g = blur(d, 7)
        down = np.clip(-cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=5), 0, None)
        down = np.minimum(1, down / np.percentile(down[d > -.1], 88))
        return down * soft(-.08, .05, d) * np.exp(-np.clip(d, 0, None) / wide) * soft(-.5, .5, self.n(420, 90, self.seed + 77))

    def sky_way(self, d, slant):
        g = blur(d, 16)
        gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=5), cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=5)
        a, m = np.arctan2(gx, -gy), np.hypot(gx, gy)
        m = np.minimum(1.5, m / np.percentile(m, 80))
        sl = np.radians(slant + 8 * self.n(700, 400, 9))
        c, s = .8 * m * np.cos(2 * a) + .6 * np.cos(2 * sl), .8 * m * np.sin(2 * a) + .6 * np.sin(2 * sl)
        return (np.arctan2(blur(s, 12), blur(c, 12)) / 2).astype(np.float32)

    def paint(self, sky, sky_way, ground, fine=1.0, body=1.0):
        """sky and ground: what is to be seen; the sky first, then the far snow over its edge, then what stands before that, then the mist"""
        s = Sheet(self.h, self.w, sky[2, 2], 2.0, 5)
        way = self.land.way()
        how = dict(spread=.011, wet=.5, body=body)
        for w, l, e in ((44, 230, 0), (26, 150, .006), (14, 84, .009), (8, 46, .014)):
            s.lay(blur3(sky, w * .35), sky_way, w, l, where=self.top < 24, least=e, stray=.05 + .002 * w, jitter=.006, dense=.5, **how)
        keep = soft(-1.5, 1.5, self.below["far"]).astype(np.float32)
        for w, l, e in ((15, 62, 0), (8, 36, .010), (4.6, 21, .016), (2.8, 13, .022)):
            s.lay(blur3(ground, w * .22), way, w, l, where=self.snow, keep=keep, least=e * fine, stray=.055, jitter=.009, dense=.5, spread=.013, wet=.25, body=1.25 * body)
        keep = soft(-1.5, 1.5, self.near).astype(np.float32)
        for w, l, e in ((30, 120, 0), (16, 74, .008), (8.5, 40, .012), (5, 22, .018)):
            s.lay(blur3(ground, w * .25), way, w, l, where=self.hills, keep=keep, least=e * fine, stray=.05 + .001 * w, jitter=.007, dense=.5, spread=.012, wet=.4, body=body)
        return s


def blur3(a, s):
    return cv2.GaussianBlur(a, (0, 0), max(.6, s))


class Morning(Hour):
    def picture(self):
        y, x, v = self.y, self.x, self.y / self.h
        d = self.clouds(.08, [(430, 130, .7), (640, 60, .3)], calm=.1)
        air = ramp(v, [(0, PAPER), (.25, PAPER), (.40, lch(.94, .042, 75)), (.5, lch(.922, .05, 67))])
        t = mix(air, lch(.93, .038, 62), soft(0, .34, d) * .7 * soft(.03, .2, v))
        t = mix(t, lch(.985, .02, 88), self.under(d, .2) * soft(.03, .2, v))
        lit = ramp(v, [(.44, lch(.985, .022, 84)), (.53, lch(.965, .032, 72)), (.62, lch(.95, .032, 76)), (.75, PAPER)])
        shade = ramp(v, [(.44, lch(.745, .026, 268)), (.52, lch(.785, .024, 266)), (.60, lch(.855, .018, 262)), (.70, lch(.91, .016, 60)), (.80, lch(.945, .028, 84)), (.95, PAPER)])
        g = mix(lit, shade, np.clip(self.dark * 1.05, 0, 1))
        g = mix(g, PAPER, soft(.72, .86, v + .012 * self.n(500, 120, 31)))
        return t, self.sky_way(d, -5), g, .8 * soft(.0, .1, v) * soft(.97, .88, v)


class Evening(Hour):
    def picture(self):
        x, v, l = self.x, self.y / self.h, self.level + .008 * self.n(700, 160, 33)
        d = self.clouds(.12, [(330, 110, .75), (560, 60, .4)], calm=.12)
        air = ramp(v + .03 * self.n(900, 200, 21), [(0, PAPER), (.06, PAPER), (.18, lch(.935, .048, 76)), (.29, lch(.89, .078, 66)), (.38, lch(.865, .09, 58)), (.5, lch(.84, .085, 46))])
        # A cloud before the evening: its body rose and slate, its lower side lit from where the sun has gone, at the right
        thick, rim = soft(-.02, .34, d), self.under(d, .16)
        body = ramp(v, [(.05, lch(.90, .03, 70)), (.16, lch(.80, .045, 40)), (.30, lch(.69, .055, 15)), (.44, lch(.66, .05, 350))])
        t = mix(air, body, thick * .86 * soft(.05, .16, v))
        t = mix(t, lch(.945, .085, 80), np.clip(rim * .95 * (.5 + .5 * soft(300, 2300, x)) * soft(.06, .2, v), 0, 1))
        lit = ramp(l, [(.44, lch(.905, .07, 58)), (.49, lch(.865, .075, 44)), (.54, lch(.77, .06, 22)), (.60, lch(.64, .045, 330)), (.68, lch(.47, .034, 275)), (.76, lch(.33, .026, 250)), (.84, NIGHT)])
        shade = ramp(l, [(.44, lch(.67, .05, 305)), (.49, lch(.60, .05, 290)), (.56, lch(.50, .042, 277)), (.64, lch(.39, .034, 262)), (.74, lch(.27, .026, 246)), (.82, NIGHT)])
        g = mix(lit, shade, np.clip(self.dark * 1.05, 0, 1))
        hill = soft(-2, 2, self.near)
        g[..., 0] += hill * .05 * np.clip(blur(self.light, 4) - blur(self.light, 60), -12, 12) / 8  # its own small lights
        # Mist lies between the wall and the hill before it, and has the last of the light
        g = mix(g, lch(.60, .05, 350), np.exp(-((l - .585) / .03) ** 2) * (1 - hill) * .6)
        g = mix(g, NIGHT, soft(.80, .955, v + .012 * self.n(500, 120, 31)))
        return t, self.sky_way(d, -6), g, soft(.0, .1, v) * soft(.97, .88, v)


class Dawn(Hour):
    """The morning after the night of Shiva. The moon is an old one, a day before it is new: an hour before the sun it stands over the place where that will rise, and its thin lit edge looks down to it"""

    MOON = (.335, .205, 27)  # where it stands, as shares of the picture, and how large: points of the page
    SUN = (.06, .70)

    def picture(self):
        y, x, v, l = self.y, self.x, self.y / self.h, self.level + .008 * self.n(700, 160, 33)
        d = self.clouds(-.05, [(700, 56, .55), (880, 50, .6)], calm=.17)
        sx, sy = self.SUN[0] * self.w, self.SUN[1] * self.h
        far = np.hypot((x - sx) / 1.55, (y - sy) * 1.12) / self.h + .03 * self.n(900, 200, 21)  # how far from where the sun will be: the day comes from there
        air = ramp(far, [(.10, lch(.915, .095, 80)), (.20, lch(.875, .095, 72)), (.30, lch(.79, .08, 56)), (.40, lch(.665, .055, 30)), (.50, lch(.535, .045, 300)), (.62, lch(.415, .042, 262)), (.78, lch(.30, .032, 248)), (.95, lch(.24, .024, 242))])
        air = mix(air, NIGHT, soft(.20, .02, v))
        thick, rim = soft(0, .3, d), self.under(d, .15)
        t = mix(air, ramp(far, [(.12, lch(.70, .07, 35)), (.35, lch(.52, .05, 335)), (.6, lch(.36, .035, 275)), (.9, lch(.25, .026, 250))]), thick * .8)
        t = mix(t, ramp(far, [(.2, lch(.92, .11, 80)), (.45, lch(.74, .08, 48)), (.75, lch(.45, .04, 300))]), np.clip(rim * 1.05 * soft(.95, .25, far), 0, 1))
        k = np.clip(self.dark * 1.15, 0, 1)
        near = lambda X, Y, w, h: np.exp(-(((self.X - X) / w) ** 2) - ((l * 1620 - Y) / h) ** 2 * (l * 1620 > Y))
        # The first of the light: on the heads, and on what looks to the left
        sun = np.clip(near(2040, 722, 200, 104) + .72 * near(2320, 772, 130, 54) + .62 * near(2640, 766, 130, 50), 0, 1) * (1 - self.hills)
        lit = ramp(l, [(.44, lch(.69, .035, 285)), (.52, lch(.62, .036, 275)), (.60, lch(.62, .032, 300)), (.67, lch(.73, .035, 45)), (.75, lch(.88, .045, 74)), (.82, SAND)])
        shade = ramp(l, [(.44, lch(.44, .04, 264)), (.54, lch(.43, .037, 262)), (.61, lch(.50, .032, 285)), (.68, lch(.68, .034, 45)), (.76, lch(.87, .045, 74)), (.82, SAND)])
        g = mix(mix(lit, lch(.915, .11, 78), sun), mix(shade, lch(.60, .065, 42), sun * .45), k)
        hill = soft(-2, 2, self.near)
        g[..., 0] += hill * .05 * np.clip(blur(self.light, 4) - blur(self.light, 60), -12, 12) / 8
        # The side of the near mountain that looks to where the sun will be has a breath of it
        g = mix(g, lch(.74, .07, 48), hill * np.exp(-np.hypot(x - sx, (y - sy) * 1.3) / 560) * .6)
        g = mix(g, SAND, soft(.80, .94, v + .012 * self.n(500, 120, 31)))
        return t, self.sky_way(d, 3), g, soft(.0, .1, v) * soft(.95, .86, v)


class Dark(Hour):
    """The near mountain's long shoulder and the saddle beside it, by night; no moon. They stand dark before the sky"""

    lit = 0
    wide = 190  # how broad the light is where it comes over the mountain: half of it, in the sheet's own pixels
    SADDLE = .76  # how far down the mountain before it is

    def __init__(self, land, seed):
        super().__init__(land, seed)
        self.v, self.off = self.y / self.h, self.x - self.w / 2
        self.up = np.clip((self.SADDLE - self.v) / self.SADDLE, -.1, 1)  # from the shoulder (0) to the sheet's upper end (1)
        self.broad = self.wide * (1 + .55 * np.clip(self.up, 0, 1))  # the light grows wider upwards

    def picture(self):
        v, l = self.v, self.level + .008 * self.n(700, 160, 33)
        d = self.clouds(.05, [(760, 250, .55)], calm=.02) - .6 * np.exp(-(self.off / 560) ** 2)  # no cloud where the light will be
        t = ramp(v, [(0, NIGHT), (.12, NIGHT), (.5, lch(.25, .026, 246)), (.8, lch(.285, .029, 250))])
        t = mix(t, lch(.325, .032, 255), soft(-.05, .5, d) * soft(.08, .34, v) * .9)
        m = np.clip(.5 + .5 * self.n(620, 90, 41) + .25 * self.n(260, 50, 42), 0, 1.2)
        t = mix(t, lch(.325, .031, 255), np.exp(-((v - .74) / .075) ** 2) * (.25 + .5 * m))  # mist, behind them
        lit = ramp(l, [(.44, lch(.40, .026, 255)), (.52, lch(.335, .026, 252)), (.60, lch(.265, .024, 248)), (.68, NIGHT)])
        shade = ramp(l, [(.44, lch(.28, .028, 250)), (.54, lch(.25, .025, 248)), (.66, NIGHT)])
        g = mix(lit, shade, np.clip(self.dark * 1.05, 0, 1))
        g = mix(g, lch(.205, .02, 245), np.exp(-(self.off / 640) ** 2) * .62)
        if self.lit:
            t, g = self.lighted(t, g, d, m)
        g = mix(g, NIGHT, soft(.84, .97, v + .012 * self.n(500, 120, 31)))
        t = mix(t, NIGHT, soft(.10, .0, v))
        return t, self.stands(d), g, .9 * soft(.0, .1, v) * soft(.97, .84, v)

    def stands(self, d):
        """Where the light is, the strokes stand; beside it they lie as the night's do"""
        lie, near = self.sky_way(d, -3), np.exp(-(self.off / (self.broad * 1.25)) ** 4) * soft(1.0, .8, self.up)
        c, s = np.cos(2 * lie) * (1 - near) - near, np.sin(2 * lie) * (1 - near)
        return (np.arctan2(s, c) / 2).astype(np.float32)


class Light(Dark):
    """Shiva as light without beginning and without end: still and warm. It comes up from behind the mountains, so that nobody sees where it begins; upwards it grows wider and paler, until it is only a warmth in the strokes of the
    night, so that nobody sees where it ends"""

    lit = 1

    def lighted(self, t, g, d, m):
        v, a = self.v, np.abs(self.off + 12 * self.n(6000, 700, 61))
        way, fine = self.n(80, 6000, 62), self.n(24, 1500, 63)
        k = np.clip(self.up, 0, 1)
        full = np.clip((1 - k) / .68, 0, 1) ** 1.25 * (.62 + .38 * soft(-.02, .32, k))  # fullest well over the mountains, never in the saddle; then it goes for as long as there is sky
        # The night round it has it too: gold, rose, violet, and then the night's own blue. Low down it lies along behind the whole range
        far = np.exp(-(a / (self.broad * 2.5)) ** 1.1) * full * .62
        low = np.exp(-(a / 1350) ** 1.4) * np.exp(-(np.clip(.775 - v, 0, 1) / .16) ** 1.3) * (.78 + .22 * m)
        glow = np.clip(1 - (1 - far) * (1 - .66 * low), 0, 1)
        air = ramp(glow, [(0, lch(.25, .026, 250)), (.14, lch(.28, .028, 285)), (.3, lch(.335, .034, 350)), (.5, lch(.425, .054, 38)), (.72, lch(.53, .074, 54)), (1, lch(.62, .09, 64))])
        t = mix(t, air, soft(.02, .24, glow))
        # Its clouds have the light on the side that looks to it
        cloud, rim = soft(-.02, .34, d), self.under(d, .2)
        t = mix(t, ramp(glow, [(0, lch(.30, .03, 262)), (.2, lch(.36, .04, 310)), (.5, lch(.43, .055, 10))]), cloud * .7)
        t = mix(t, ramp(glow, [(0, lch(.34, .034, 275)), (.12, lch(.46, .055, 340)), (.4, lch(.64, .085, 48))]), np.clip(rim * soft(.02, .3, glow), 0, 1) * .75)
        much = 1.06 * np.exp(-(a / self.broad) ** 2.2) * full * (1 + (.075 * fine + .06 * way) * soft(.2, .7, full))
        gold = ramp(much, [(0, lch(.48, .074, 46)), (.25, lch(.55, .088, 57)), (.5, lch(.655, .10, 67)), (.78, lch(.785, .10, 76)), (1.1, lch(.895, .078, 85))])
        t = mix(t, gold, 1 - np.exp(-2.6 * much))
        # A thin warm edge on the mountains before it, and the snow beside it has hardly any
        g = mix(g, lch(.42, .046, 50), np.exp(-(a / 620) ** 1.5) * (1 - self.dark) * self.snow * np.exp(-np.clip(self.top, 0, None) / 130) * .6)
        g = mix(g, lch(.72, .10, 66), np.exp(-(a / 560) ** 1.8) * np.exp(-(np.clip(self.top, 0, None) / 8) ** 1.4) * .75)
        return t, g


def glaze(s, hour, sky):
    """Over the light's strokes, once they are dry, its own colour goes again, thin and even: the strokes stay, and none of them ends like a tooth"""
    over = np.exp(-(hour.off / (hour.broad * 1.7)) ** 4) * soft(4, -4, hour.top) * (.34 + .30 * soft(.2, .5, hour.up))
    s.look[:] = mix(s.look, blur3(sky, 9), over)


def crescent(s, hour):
    """A hair of light at the side that looks to the sun, and the rest of it hardly told"""
    (mx, my, R), (sx, sy), k = hour.MOON, hour.SUN, 2
    X, Y, R = mx * hour.w, my * hour.h, R * k
    a = np.arctan2(sy * hour.h - Y, sx * hour.w - X)
    u, v = (hour.x - X) * np.cos(a) + (hour.y - Y) * np.sin(a), -(hour.x - X) * np.sin(a) + (hour.y - Y) * np.cos(a)
    inside = soft(1.2, -1.2, np.hypot(u, v) - R)
    hair = inside * soft(-1.6, 1.6, np.hypot(u + R * .14, v) - R * 1.02)
    s.look[:] = mix(s.look, lch(.40, .03, 255), inside * .34)
    s.look[:] = mix(s.look, lch(.74, .05, 75), np.exp(-np.maximum(0, np.hypot(u - R * .5, v) - R * .6) / (R * 1.1)) * .15)
    s.look[:] = mix(s.look, lch(.965, .045, 90), np.clip(hair * 1.1, 0, 1))
    s.thick += hair * .5


HOURS = {"morning": (Morning, 800), "evening": (Evening, 611), "dark": (Dark, 903), "light": (Light, 903), "dawn": (Dawn, 702)}

if __name__ == "__main__":
    for name in [a for a in sys.argv[2:] if not a.startswith("--")] or HOURS:
        start = time.time()
        kind, seed = HOURS[name]
        hour = kind(Land(sys.argv[1], **VIEWS[name]), seed)
        sky, sky_way, ground, quiet = hour.picture()
        if "--rough" in sys.argv:
            out = to_rgb(np.where((hour.top > 0)[..., None], ground, sky))
        else:
            sheet = hour.paint(sky, sky_way, ground)
            if name == "dawn":
                crescent(sheet, hour)
            if name == "light":
                glaze(sheet, hour, sky)
            out = sheet.lit(where=quiet.astype(np.float32))
        cv2.imwrite(f"{sys.argv[1]}/{name}.png", sides(out)[..., ::-1].round().astype(np.uint8))
        print(name, round(time.time() - start, 1), "s")
