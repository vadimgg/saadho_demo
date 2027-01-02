# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy", "numba", "opencv-python-headless"]
# ///
"""
The real range (pages/ridge-true: its drawing, and what of it is snow, rock and mist) in the oil of the painted night (pages/ridge-own/paint/oil.py), at three hours:
morning (hardly there, under the steps), evening (the last light is on the snow, night comes up out of the valleys) and first light (the thin moon of Mahashivratri's morning, the first sun on the highest snow).

    uv run src/playground/diksha-page/pages/ridge-own-page/paint/range.py <folder> [morning evening first] [--rough]
"""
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


class Land:
    """What there is, 2880 x 1620, before any hour has come over it. Made once (it takes a while) and kept in the folder."""

    def __init__(self, folder):
        kept = Path(folder) / "land.npz"
        if not kept.exists():
            import importlib

            true = importlib.import_module("range")  # pages/ridge-true/paint/range.py

            day = true.morning()
            np.savez(kept, light=(day @ np.array([.3, .4, .3], np.float32)).astype(np.float32), **{f"e_{k}": v for k, v in true.EDGE.items()})
        d = np.load(kept)
        self.light, self.edge = d["light"], {k[2:]: d[k] for k in d.files if k.startswith("e_")}
        self.h, self.w = self.light.shape
        self.y, self.x = np.mgrid[0:self.h, 0:self.w].astype(np.float32)
        self.dark = soft(246, 203, self.light)  # rock, wood and the snow's own shade
        below = {k: self.y - e[None] for k, e in self.edge.items()}
        self.below = below
        self.near = np.maximum.reduce([below[k] for k in ("brown", "left", "right", "foothill", "spurfar")])
        self.snow = (below["far"] > 0) & (self.near < 0)
        self.hills = (self.near >= 0)
        self.top = np.maximum(below["far"], self.near)

    def way(self):
        """Down the slopes, along the ribs; further down it lies as mist does."""
        g = blur(self.light, 5)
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
        low = soft(60, 330, self.top + 40 * noise(self.h, self.w, 420, 120, 7)) * soft(.55, .68, self.y / self.h)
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

    def paint(self, sky, sky_way, ground, where_quiet, fine=1.0, body=1.0):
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
        # Air between the far snow and what stands before it, and the mist in the valleys: a wide soft brush, along
        return s, s.lit(where=where_quiet.astype(np.float32))


def blur3(a, s):
    return cv2.GaussianBlur(a, (0, 0), max(.6, s))


class Evening(Hour):
    def picture(self):
        y, x, v = self.y, self.x, self.y / self.h
        d = self.clouds(.10, [(330, 120, .75), (600, 70, .35)], calm=.12)
        low = soft(.06, .44, v)
        air = ramp(v + .03 * self.n(900, 200, 21), [(0, PAPER), (.07, PAPER), (.2, lch(.935, .048, 76)), (.32, lch(.89, .078, 66)), (.42, lch(.865, .09, 58)), (.5, lch(.84, .085, 46))])
        # A cloud before the evening: its body rose and slate, its lower rim lit from where the sun has gone, at the left
        thick, rim = soft(-.02, .34, d), self.under(d, .16)
        bodyc = ramp(v, [(.05, lch(.90, .03, 70)), (.18, lch(.80, .045, 40)), (.34, lch(.69, .055, 15)), (.46, lch(.66, .05, 350))])
        t = mix(air, bodyc, thick * .86 * soft(.05, .16, v))
        left = .55 + .45 * soft(2300, 300, x)
        t = mix(t, lch(.945, .085, 80), np.clip(rim * .95 * left * soft(.06, .2, v), 0, 1))
        # The land
        k = self.dark
        lit = ramp(v, [(.44, lch(.905, .07, 58)), (.50, lch(.86, .07, 42)), (.56, lch(.76, .05, 20)), (.66, lch(.58, .035, 290)), (.78, lch(.42, .03, 255)), (.9, lch(.27, .022, 240)), (.96, NIGHT)])
        shade = ramp(v, [(.44, lch(.66, .05, 300)), (.50, lch(.60, .05, 288)), (.58, lch(.51, .042, 275)), (.68, lch(.40, .034, 258)), (.8, lch(.28, .026, 244)), (.92, NIGHT)])
        g = mix(lit, shade, np.clip(k * 1.05, 0, 1))
        hill = soft(-2, 2, self.near)
        g[..., 0] += hill * .05 * np.clip(blur(self.light, 3) - blur(self.light, 40), -12, 12) / 8  # its own small lights
        g = mix(g, lch(.60, .05, 20), hill * soft(.62, .45, v) * .22)
        g = mix(g, NIGHT, soft(.84, .955, v + .012 * self.n(500, 120, 31)))
        return t, self.sky_way(d, -6), g, soft(.0, .1, v) * soft(.97, .88, v)


class FirstLight(Hour):
    MOON = (.395, .175, 25)  # where it stands, as shares of the picture, and how large: points of the page

    def picture(self):
        y, x, v = self.y, self.x, self.y / self.h
        d = self.clouds(.07, [(470, 60, .55), (610, 46, .6)], calm=.16)
        air = ramp(v + .02 * self.n(900, 200, 21), [(0, NIGHT), (.05, NIGHT), (.16, lch(.30, .03, 246)), (.26, lch(.42, .04, 250)), (.33, lch(.56, .042, 262)), (.39, lch(.71, .045, 40)), (.44, lch(.84, .085, 68)), (.5, lch(.88, .09, 74))])
        at = np.exp(-((x - 1950) / 1150) ** 2)  # the sun is behind the mountain
        air = mix(air, ramp(v, [(.1, NIGHT), (.3, lch(.40, .035, 262)), (.42, lch(.63, .045, 20)), (.5, lch(.72, .06, 45))]), .75 * (1 - at) * soft(.2, .4, v))
        thick, rim = soft(0, .3, d), self.under(d, .15)
        t = mix(air, ramp(v, [(.1, lch(.26, .026, 250)), (.3, lch(.36, .035, 275)), (.42, lch(.50, .045, 330))]), thick * .85)
        t = mix(t, ramp(v, [(.15, lch(.45, .04, 300)), (.3, lch(.70, .08, 45)), (.42, lch(.89, .11, 74))]), np.clip(rim * (.35 + .75 * at) * soft(.14, .3, v), 0, 1))
        k = self.dark
        near = lambda X, Y, w, h: np.exp(-(((x - X) / w) ** 2) - ((y - Y) / h) ** 2 * (y > Y))
        sun = np.clip(near(2040, 722, 200, 112) + .66 * near(2320, 772, 120, 54) + .6 * near(2640, 766, 130, 52) + .55 * near(1180, 742, 200, 50) + .3 * near(378, 772, 120, 34), 0, 1)
        lit = ramp(v, [(.44, lch(.67, .035, 275)), (.52, lch(.62, .035, 270)), (.6, lch(.62, .03, 290)), (.68, lch(.72, .035, 40)), (.78, lch(.86, .045, 72)), (.9, SAND)])
        lit = mix(lit, lch(.91, .115, 78), sun)
        shade = ramp(v, [(.44, lch(.43, .04, 262)), (.55, lch(.42, .036, 258)), (.64, lch(.50, .03, 268)), (.74, lch(.68, .03, 50)), (.84, lch(.85, .04, 74)), (.92, SAND)])
        g = mix(lit, mix(shade, lch(.62, .07, 50), sun * .5), np.clip(k * 1.05, 0, 1))
        hill = soft(-2, 2, self.near)
        g[..., 0] += hill * .05 * np.clip(blur(self.light, 3) - blur(self.light, 40), -12, 12) / 8
        g = mix(g, SAND, soft(.80, .93, v + .012 * self.n(500, 120, 31)))
        return t, self.sky_way(d, -4), g, soft(.0, .1, v) * soft(.95, .86, v)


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


class Light(Hour):
    """The initiation: no moon, and a light that stands where the two mountains meet. It comes from no fire: it is there from the ground to the top of the sky, and the snow beside it has it"""
    AT = 1530

    def picture(self):
        y, x, v = self.y, self.x, self.y / self.h
        d = self.clouds(.04, [(380, 200, .6)], calm=.1)
        sky = ramp(v, [(0, NIGHT), (.1, NIGHT), (.45, lch(.265, .026, 246))])
        sky = mix(sky, lch(.30, .028, 250), soft(0, .4, d) * soft(.02, .2, v))
        sway = self.x - self.AT + 9 * self.n(5000, 240, 61)
        a = np.abs(sway)
        up = soft(-.02, .30, v)  # it thins out upwards
        wide = 1 + .5 * (1 - up)
        core, body, halo = np.exp(-(a / (17 * wide)) ** 2), np.exp(-(a / (46 * wide)) ** 1.6), np.exp(-(a / 190) ** 1.05)
        far = np.exp(-(a / 560) ** 1.2)
        pic = mix(sky, lch(.36, .05, 50), far * .55 * up)
        pic = mix(pic, lch(.52, .105, 56), halo * .8 * up)
        pic = mix(pic, lch(.76, .14, 72), body * .95 * up)
        pic = mix(pic, lch(.95, .07, 88), core * up)
        # The land: night, its snow a little lighter; on the slopes that look to the light, its gold, less the further away
        lit = ramp(v, [(.44, lch(.45, .025, 250)), (.6, lch(.36, .024, 248)), (.72, lch(.27, .02, 244)), (.86, NIGHT)])
        shade = ramp(v, [(.44, lch(.29, .026, 248)), (.6, lch(.25, .022, 246)), (.74, lch(.215, .018, 242)), (.86, NIGHT)])
        g = mix(lit, shade, np.clip(self.dark * 1.05, 0, 1))
        b = blur(self.light, 4)
        slope = cv2.Sobel(b, cv2.CV_32F, 1, 0, ksize=5)
        edge = np.minimum.reduce([self.edge[k] for k in ("brown", "left")])
        turned = np.where(x < self.AT, 1.0, 1.0)
        facing = np.clip(.5 + slope * np.sign(self.AT - x) * turned / 60, 0, 1)
        near = np.exp(-np.abs(x - self.AT) / 430) * soft(.80, .46, v)
        g = mix(g, lch(.70, .125, 66), np.clip(near * (.25 + .75 * facing) * (1 - .55 * self.dark) * 1.15, 0, .92))
        # Where it stands: the mist of the valley is full of it
        foot = np.exp(-((x - self.AT) / 330) ** 2 - ((y - 905) / 120) ** 2)
        g = mix(g, lch(.80, .135, 74), foot * .8)
        g = mix(g, lch(.95, .07, 88), np.exp(-(a / 34) ** 2) * soft(960, 860, y) * .9)
        g = mix(g, NIGHT, soft(.76, .9, v))
        return pic.astype(np.float32), self.stands(d), g, .9 * soft(.0, .1, v) * soft(.95, .84, v)

    def stands(self, d):
        """Near the light the strokes stand with it; further away they lie as the night's do"""
        lie, near = self.sky_way(d, -3), np.exp(-((self.x - self.AT) / 150) ** 2)
        c, s = np.cos(2 * lie) * (1 - near) - near, np.sin(2 * lie) * (1 - near)
        return (np.arctan2(s, c) / 2).astype(np.float32)


def crescent(s, land, place):
    """The moon a day before it is new, an hour before the sun: a hair of light at the side where the sun will come, and the rest of it hardly told"""
    X, Y, R = place[0] * land.w, place[1] * land.h, place[2] * 2
    y, x = land.y, land.x
    a = np.radians(38)  # its lit side looks down to the sun
    u, v = (x - X) * np.cos(a) + (y - Y) * np.sin(a), -(x - X) * np.sin(a) + (y - Y) * np.cos(a)
    inside = soft(1.2, -1.2, np.hypot(u, v) - R)
    other = soft(-1.6, 1.6, np.hypot(u + R * .20, v) - R * 1.03)
    hair = inside * other
    s.look[:] = mix(s.look, lch(.40, .03, 250), inside * .32)
    glow = np.exp(-np.maximum(0, np.hypot(u - R * .5, v) - R * .6) / (R * 1.1)) * .16
    s.look[:] = mix(s.look, lch(.74, .05, 75), glow)
    s.look[:] = mix(s.look, lch(.965, .045, 90), np.clip(hair * 1.1, 0, 1))
    s.thick += hair * .5


HOURS = {"morning": (Morning, 800), "evening": (Evening, 611), "first": (FirstLight, 702), "light": (Light, 903)}

if __name__ == "__main__":
    land = Land(sys.argv[1])
    for name in [a for a in sys.argv[2:] if not a.startswith("--")] or HOURS:
        start = time.time()
        kind, seed = HOURS[name]
        hour = kind(land, seed)
        sky, sky_way, ground, quiet = hour.picture()
        if "--rough" in sys.argv:
            out = to_rgb(np.where((hour.top > 0)[..., None], ground, sky))
        else:
            s, out = hour.paint(sky, sky_way, ground, quiet)
            if name == "first":
                crescent(s, land, FirstLight.MOON)
                out = s.lit(where=quiet.astype(np.float32))
        cv2.imwrite(f"{sys.argv[1]}/{name}.png", sides(out)[..., ::-1].round().astype(np.uint8))
        print(name, round(time.time() - start, 1), "s")
