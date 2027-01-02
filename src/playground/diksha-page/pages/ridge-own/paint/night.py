# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy", "numba", "opencv-python-headless"]
# ///
"""
The picture of "What is Diksha?", painted three times over on one sheet: the full moon in its clouds; the night, laid over it stroke by stroke; and on that dark three strokes of ash.

    uv run src/playground/diksha-page/pages/ridge-own/paint/night.py <folder> [wide tall] [--rough]

lays <folder>/<sheet>-moon.png, -dark.png, -ash.png, and -when.png: for each point the time (0 to 1) at which the night's last stroke came over it (the upper half) and
at which the ash did (the lower half). save.mjs makes the pictures of the page out of them. Nothing of another painting is in it; the moon's true face is given/parts/moon/moon-face-large.webp (NASA's, see there).
"""
import sys
import time

import cv2
import numpy as np

from oil import Sheet, hexa, lch, noise, soft, to_rgb

NIGHT = hexa("#172024")  # --night-painted in dusk: what the sheet's edges are, for the page goes on in it
SLANT = -19
FACE = "src/playground/diksha-page/given/parts/moon/moon-face-large.webp"

# Lengths in the page's points. slope: how the clouds climb; fades: how soon the ash's light is gone; banks: [(how far under the moon's middle, how thick, how much)]; words: where it stays calm for them
SHEETS = {
    "wide": dict(w=1440, h=1040, scale=2, moon=(962, 452, 184), seed=433, slope=.30, banks=[(240, 120, 1.05), (-300, 110, .8)], words=(560, 60), calm=.4, half=336, gap=57, thick=25, fades=1.0),
    "tall": dict(w=800, h=860, scale=2.4, moon=(400, 440, 122), seed=680, slope=.26, banks=[(190, 90, 1.05), (-230, 90, .75)], words=None, half=188, gap=37, thick=17, fades=.62),
}


def ramp(v, stops):
    """Colours by a value: [(at, colour), ...]"""
    at, c = [s[0] for s in stops], np.array([s[1] for s in stops])
    return np.stack([np.interp(v, at, c[:, i]) for i in range(3)], -1).astype(np.float32)


# From no light to much: night, slate, umber, gold, ivory
GOLD = [(0, lch(.205, .02, 236)), (.06, lch(.25, .028, 245)), (.14, lch(.315, .032, 258)), (.24, lch(.39, .03, 290)), (.34, lch(.47, .042, 25)), (.46, lch(.57, .075, 58)), (.6, lch(.69, .105, 68)), (.78, lch(.81, .105, 78)), (1, lch(.91, .075, 87))]


class Night:
    def __init__(self, name, rough=False):
        s = SHEETS[name]
        self.__dict__.update(s)
        self.k = 1.0 if rough else s["scale"]
        self.mx, self.my, self.R = s["moon"]
        self.unit = self.R / 184  # lengths of the sky, for a smaller moon smaller
        self.y, self.x = np.mgrid[0:self.h, 0:self.w].astype(np.float32)
        self.r = np.hypot(self.x - self.mx, self.y - self.my) / self.R
        self.see()

    def n(self, across, down, seed, angle=SLANT):
        return noise(self.h, self.w, across * self.unit, down * self.unit, seed, angle)

    def see(self):
        """How thick the clouds are, and which way they lie."""
        x, y, r, u = self.x, self.y, self.r, self.unit
        climb = y + self.slope * (x - self.mx) - self.my
        d = sum(much * np.exp(-((climb - at) / wide) ** 2) for at, wide, much in self.banks)
        if self.words:
            d = d + self.calm * soft(*self.words, x)
        t, a, s = 0, 1, 0
        for i in range(6):
            t, s = t + a * self.n(430 / 1.9 ** i, 180 / 1.9 ** i, self.seed + i), s + a
            a *= .56
        d = d + .85 * t / s - .34 + .22 * soft(1.5, 3, r)
        bent = [self.n(330, 200, self.seed + 50, -20) * 46 * u, self.n(260, 160, self.seed + 51, -20) * 30 * u]
        self.d = d = cv2.remap(d.astype(np.float32), x + bent[0], y + bent[1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        g = cv2.GaussianBlur(d, (0, 0), 5 * u)
        gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=5, scale=u / 40), cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=5, scale=u / 40)
        dx, dy = (self.mx - x) / (r * self.R + 1), (self.my - y) / (r * self.R + 1)
        self.face = np.tanh(-(gx * dx + gy * dy) * 9)  # the sides that look at the moon
        # A stroke lies along a cloud's edge, along the slant where there is none, and round the moon close to it
        g = cv2.GaussianBlur(d, (0, 0), 9 * u)
        gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=5), cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=5)
        a, m = np.arctan2(gx, -gy), np.hypot(gx, gy)
        m = np.minimum(1.6, m / np.percentile(m, 80))
        sl, round_ = np.radians(SLANT + 7 * self.n(300, 200, 9)), np.arctan2(y - self.my, x - self.mx) + np.pi / 2
        ways = []
        for w in (1.6 * np.exp(-np.maximum(0, r - 1) / .35), 0 * r):
            c = .8 * m * np.cos(2 * a) + .55 * np.cos(2 * sl) + w * np.cos(2 * round_)
            s = .8 * m * np.sin(2 * a) + .55 * np.sin(2 * sl) + w * np.sin(2 * round_)
            c, s = cv2.GaussianBlur(c.astype(np.float32), (0, 0), 7 * u), cv2.GaussianBlur(s.astype(np.float32), (0, 0), 7 * u)
            ways.append(np.arctan2(s, c) / 2)
        self.way, self.after = ways  # after: as if no moon had been there

    # ---------- What is seen ----------
    def light(self, r, haze=1.0):
        """How much light there is on the clouds and in the haze between them; r: how far from what shines, 1 at its edge; haze: 0, only on the clouds"""
        d = self.d
        g, far = np.exp(-np.maximum(0, r - 1) / 1.0), np.exp(-np.maximum(0, r - 1) / 2.6)
        uneven = np.clip(.62 + .5 * self.n(170, 90, 61) + .2 * self.n(50, 30, 62), .12, 1.1)
        rim = soft(-.09, .07, d) * np.exp(-np.clip(d, 0, None) / (.13 + .07 * uneven)) * uneven
        veil = np.clip(.5 + .5 * d, 0, 1)
        lit = haze * g * (.28 + .30 * veil) + .72 * g ** .7 * rim + far * .20 * rim + .15 * far * np.clip(self.face, -.4, 1) * soft(0, .2, d) + .10 * far * haze
        return lit * (1 - .5 * soft(.25, .9, d)) + .02 * self.n(90, 40, 63) * far

    def moonlit(self):
        d, r, far = self.d, self.r, np.exp(-np.maximum(0, self.r - 1) / 2.6)
        t = ramp(self.light(r), GOLD)
        # Away from the gold the light is the moon's own, cool
        cool = far ** .6 * .075 * np.clip(self.face + .15, 0, 1) * soft(.05, .3, d) * soft(1.2, 3, r)
        t[..., 0] += cool
        t[..., 2] -= .25 * cool
        return self.home(t)

    def moonless(self):
        """The same clouds, and no light but what a night has of its own."""
        d = self.d
        v = .30 + .30 * np.clip(self.face, -.5, 1) * soft(-.02, .25, d) + .22 * soft(-.1, .3, d) * np.exp(-np.clip(d, 0, None) / .5) + .10 * self.n(260, 90, 71) - .10 * soft(-.05, -.3, d)
        v *= .45 + .55 * np.exp(-np.maximum(0, self.r - .6) / 3)
        return self.home(ramp(v, [(0, lch(.20, .02, 236)), (.18, lch(.235, .024, 240)), (.36, lch(.285, .03, 250)), (.55, lch(.345, .032, 268)), (.75, lch(.41, .03, 285)), (1, lch(.48, .026, 300))]))

    def ashlit(self, dark):
        """…and a little warmth on what is near the ash: it shines as embers do that are almost out"""
        x, y = (self.x - self.mx) / self.half, (self.y - self.my) / (self.gap * 2.2)
        lit = self.light(.25 + self.fades * np.sqrt(x * x + y * y), haze=.42) * 1.3
        much = soft(.06, .62, lit)[..., None] * .82
        ember = ramp(lit, [(0, lch(.235, .02, 250)), (.2, lch(.285, .024, 280)), (.4, lch(.345, .026, 350)), (.62, lch(.42, .044, 50)), (1, lch(.54, .066, 64))])
        return (dark + (self.home(ember.astype(np.float32)) - dark) * much).astype(np.float32)

    def home(self, t):
        """Its four sides are the night the page goes on in."""
        out = np.maximum(soft(self.h - 190, self.h - 40, self.y + 30 * self.n(200, 60, 81)), soft(120, 20, self.y + 24 * self.n(200, 60, 82)))
        return (t + (NIGHT - t) * out[..., None]).astype(np.float32)

    def disc(self):
        """The moon's true face, as large as it is painted: colours and where it is"""
        f = cv2.imread(FACE, cv2.IMREAD_UNCHANGED).astype(np.float32)[..., 0]
        s = 2 * self.R * self.k / (.94 * f.shape[1])
        f = cv2.GaussianBlur(f, (0, 0), max(.5, .45 / s))
        g = cv2.warpAffine(f, np.array([[s, 0, self.mx * self.k - s * f.shape[1] / 2], [0, s, self.my * self.k - s * f.shape[0] / 2]], np.float32), self.large, flags=cv2.INTER_LINEAR)
        v = np.clip((g / 255 - .35) / .55, 0, 1)
        t = ramp(v, [(0, lch(.60, .035, 62)), (.3, lch(.70, .04, 70)), (.6, lch(.85, .055, 82)), (.85, lch(.94, .05, 89)), (1, lch(.97, .035, 92))])
        return t

    # ---------- The painting ----------
    @property
    def large(self):
        return round(self.w * self.k), round(self.h * self.k)

    def big(self, a):
        return cv2.resize(a.astype(np.float32), self.large, interpolation=cv2.INTER_CUBIC)

    def big_way(self, a):
        return (np.arctan2(self.big(np.sin(2 * a)), self.big(np.cos(2 * a))) / 2).astype(np.float32)

    def sky(self, s, t, way, widths, least, **how):
        longs = {74: 300, 60: 260, 34: 180, 18: 105, 9: 60, 5: 34}
        for w, e in zip(widths, least):
            g = self.big(cv2.GaussianBlur(t, (0, 0), w * .2 * self.unit))
            s.lay(g, way, w * self.unit ** .5, longs[w] * self.unit ** .5, **{**dict(least=e, stray=.045 + .0022 * w, jitter=.007 + .00008 * w, dense=.5, spread=.013, wet=.5), **how})

    def paint(self):
        k, R = self.k, self.R
        s = Sheet(self.large[1], self.large[0], NIGHT, k, 5)
        way, r = self.big_way(self.way), self.big(self.r)
        quiet = self.big(1 - np.maximum(soft(self.h - 60, self.h, self.y), soft(50, 0, self.y)))  # the thickness of the paint, too, goes out at the edges
        both = lambda a, b, t: (np.arctan2((1 - t) * np.sin(2 * a) + t * np.sin(2 * b), (1 - t) * np.cos(2 * a) + t * np.cos(2 * b)) / 2).astype(np.float32)
        # 1. The moon in its clouds
        self.sky(s, self.moonlit(), way, (60, 34, 18, 9), (0, .008, .012, .018))
        face, inn = self.disc(), r < 1.01
        keep = soft(1 + 2.4 / (R * k), 1 - 2.4 / (R * k), r).astype(np.float32)
        bx, by = self.big(self.x) - self.mx, self.big(self.y) - self.my
        turn = np.arctan2(by, bx) + np.pi / 2
        seas = np.radians(-24) + .7 * self.big(self.n(150, 110, 5, 0))
        w = soft(.72, .97, r)
        mway = both(seas, turn, w)
        for w, l, e in ((26, 90, 0), (14, 50, .008), (7.5, 27, .014), (4.5, 16, .026)):
            f = R / 184
            s.lay(cv2.GaussianBlur(face, (0, 0), w * .13 * f * k), mway, w * f, l * f, where=inn, keep=keep, least=e, stray=.085, jitter=.008, body=1.3, wet=.3, dense=.5)
        # The nearest of the clouds passes before its foot
        foot = self.big(soft(-.02, .3, self.d) * soft(.45, 1.0, (self.y - self.my) / R + .25 * (self.x - self.mx) / R))
        front = (foot > .12) & (r < 1.06)
        t = self.big(self.moonlit())
        t[..., 0] += .05 * (1 - foot)
        for w, l, e in ((20, 120, 0), (10, 60, .01)):
            s.lay(t, way, w * self.unit, l * self.unit, where=front, keep=np.clip(foot * 1.5, 0, 1).astype(np.float32), least=e, stray=.12, load=.8, cover=.7, wet=.9, jitter=.01)
        yield "moon", s.lit(where=quiet), None
        # 2. The night comes over it. It goes over the moon as its shadow does, from the right limb to the left; the gold on the clouds goes from outside inwards
        s.when[:] = 0
        high = np.sqrt(R * R - np.minimum(by * by, R * R * .97))
        X = bx / high
        # A stroke goes round with the moon's edge, as an arm does; only in its middle, where such ways would curl up, it goes across it, a little askew
        askew = np.radians(66) + .25 * self.big(self.n(160, 120, 93))
        nway = both(way, both(turn, askew, soft(.68, .22, r)), soft(1.5, 1.05, r) * .95)
        on = .10 + .76 * np.arccos(np.clip(X, -1, 1)) / np.pi
        off = .80 * np.exp(-np.maximum(0, r - 1) / 1.5) * (.80 - .24 * bx / (R * np.maximum(r, 1)))
        inside = soft(1.1, .99, r)
        at = np.clip(off + (on - off) * inside + .035 * self.big(self.n(120, 70, 91)), 0, .9).astype(np.float32)
        dark = self.moonless()
        # Where the moon was nothing is told: one even dark
        dark = dark + (cv2.GaussianBlur(dark, (0, 0), 42 * self.unit) * [.97, 1, 1] - dark) * soft(1.22, .95, self.r)[..., None]
        how = dict(start=at, lasts=.10, order=at, cover=.98, wet=.16, load=1.3, body=.45, spread=.008, taper=.8)
        self.sky(s, dark, nway, (34,), (0,), dense=.38, **how)
        self.sky(s, dark, nway, (34, 18), (0, .006), **how)
        self.sky(s, dark, nway, (18,), (.009,), **how)
        self.sky(s, dark, nway, (9,), (.012,), **how)
        # A stroke ends as paint does, thinner and thinner: no two hairs of it leave off at once, and no end is cut
        time_ = self.timed(s.when, at)
        yield "dark", s.lit(where=quiet), .35 * time_ + .65 * cv2.GaussianBlur(time_, (0, 0), 2.6 * k)
        # 3. The ash
        s.when[:] = 0
        warm = self.ashlit(dark)
        late = np.full_like(at, .74)
        # Where the moon was, the night is laid once more the way the clouds go: nothing round is left of it. The paint of the warm places runs out as it goes, so that none of them ends at once
        after, gone = self.big_way(self.after), r < 1.55
        with_it = (.04 + .5 * np.clip(.5 + bx / (3 * R), 0, 1)).astype(np.float32)  # while the ash is drawn, and as it is: from left to right
        self.sky(s, warm, after, (34, 18, 9), (0, 0, .004), where=gone, start=with_it, lasts=.12, cover=.9, stray=.2, body=.6)
        self.sky(s, warm, after, (34, 18, 9), (.010, .010, .012), start=late, lasts=.12, cover=.72, stray=.2, load=.85, wet=.75)
        self.ash(s)
        yield "ash", s.lit(where=quiet), self.timed(s.when, np.full_like(at, .9))

    def timed(self, when, else_):
        on = np.clip(when[..., 1] * 1.5, 0, 1)
        return when[..., 0] * on + else_ * (1 - on)

    def ash(self, s):
        """Three fingers of ash, drawn from left to right. It is powder: it lies on the high points of the ground, thick in the middle of a finger's way and in the middle of the line, and a breath of it round that"""
        k, g = self.k, np.random.default_rng(8)

        def grain(size, long=1.0):
            n = cv2.GaussianBlur(g.standard_normal((s.h, s.w)).astype(np.float32), (0, 0), sigmaX=size * long * k, sigmaY=size * k)
            return n / n.std()

        fine, crumb, patch = grain(.42, 1.3), grain(1.0, 1.5), grain(3.2, 2.2)
        tooth = .5 + .15 * fine + .13 * crumb + .09 * patch
        across_, down_ = self.big(self.x) - self.mx, self.big(self.y) - self.my
        T = self.thick
        for i in range(3):
            half = self.half * (.97, 1.03, .94)[i]
            u = (across_ - (-7, 9, -3)[i] * self.unit) / half
            # A brow is round, and no finger goes quite straight
            way = (i - 1) * self.gap + T * (.42 * u * u - .14) + T * .10 * np.sin(u * 2.7 + 1.9 * i) + T * .05 * np.sin(u * 5.3 + 1.1 * i)
            wide = T * (.60 - .22 * np.abs(u) ** 1.8 + .05 * np.sin(u * 4.1 + 2 * i) + .03 * np.sin(u * 11 + i))
            v = (down_ - way) / wide
            # What the skin of a finger leaves out: a few ways along it, that come and go
            at = [((np.clip(u, -1.3, 1.3) + 1.3) / 2.6 * 1023).astype(np.float32), ((np.clip(v, -2.5, 2.5) + 2.5) / 5 * 1023).astype(np.float32)]
            ways = [cv2.remap(cv2.resize(g.standard_normal(size).astype(np.float32), (1024, 1024), interpolation=cv2.INTER_CUBIC), *at, cv2.INTER_LINEAR) for size in ((16, 6), (34, 11), (70, 17))]
            streak = .17 * ways[0] + .12 * ways[1] + .06 * ways[2]
            along = soft(1.14, .0, np.abs(u + .05))
            across = np.exp(-np.abs(v) ** 2.6)
            much = along * across * (1.0 + streak) + .24 * along * np.exp(-np.abs(v) / .9) + .09 * along * np.exp(-np.abs(v - .7) / 2.4)
            lies = soft(-.16, .46, much - tooth) * soft(.03, .2, much)
            film = along ** .8 * np.exp(-np.abs(v * .95) ** 2.2) * np.clip(.40 + 1.1 * streak, .05, .8)  # the finest of it, rubbed in
            lies = np.clip(1 - (1 - lies * (.35 + .5 * np.clip(much, 0, 1))) * (1 - film), 0, .94).astype(np.float32)
            full = np.clip(.15 + .85 * much, 0, 1)[..., None]
            tone = lch(.66, .016, 275) * (1 - full) + lch(.895, .024, 80) * full + np.stack([.022 * crumb + .02 * patch + .16 * streak * across, 0 * u, 0 * u], -1)
            s.look += (tone.astype(np.float32) - s.look) * lies[..., None]
            s.thick += ((.4 + .5 * np.clip(much, 0, 1) + .16 * crumb) - s.thick) * lies
            t0, t1 = .02 + .25 * i, .26 + .25 * i
            t = t0 + (t1 - t0) * np.clip((u + 1.06) / 2.12, 0, 1) + .014 * crumb + .02 * patch + .03 * np.clip(np.abs(v) - .6, 0, 2)
            on = lies > .07
            s.when[on, 0], s.when[on, 1] = np.clip(t[on], .01, .8), 1


if __name__ == "__main__":
    words = [a for a in sys.argv[2:] if not a.startswith("--")]
    for name in words or SHEETS:
        start, maps = time.time(), {}
        for what, rgb, when in Night(name, "--rough" in sys.argv).paint():
            cv2.imwrite(f"{sys.argv[1]}/{name}-{what}.png", rgb[..., ::-1].round().astype(np.uint8))
            if when is not None:
                maps[what] = np.clip(when * 255, 0, 255).round().astype(np.uint8)
        cv2.imwrite(f"{sys.argv[1]}/{name}-when.png", np.vstack([maps["dark"], maps["ash"]]))
        print(name, round(time.time() - start, 1), "s")
