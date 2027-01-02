"""
The range as it really stands, in the hand of the site's misty mountains (assets/paintings/misty-mountains.webp), at its four hours. The morning is painted from a drawing, and the
evening, the first light and the night are made from the morning point by point, as those of `ridge` are (pages/ridge/paint/hours.mjs, given/parts/moon/paint/range.mjs).

drawing.json is the drawing, 2880 x 1620: the edge of each mountain; its ribs, with how strong each is; the great masses of shade on the snow and on the brown mountain; and where
bare ground lies pale. Everything else (what breaks an edge, side ribs, strokes, cloud) comes from fixed seeds: the same every time.

    uv run --with numpy --with opencv-python-headless python src/playground/diksha-page/pages/ridge-true/paint/range.py <folder>
    node src/playground/diksha-page/pages/ridge-true/paint/save.mjs <folder>
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np

DRAWING = json.loads((Path(__file__).parent / "drawing.json").read_text())
W, H = DRAWING["size"]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
EDGES, RIBS, MASSES, PALE = (DRAWING[k] for k in ("edges", "ribs", "masses", "pale"))


# ---------- The tools ----------

def soft(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def blur(a, s):
    return cv2.GaussianBlur(a, (0, 0), s)


def mix(a, b, t):
    return a + (np.asarray(b, np.float32) - a) * t[..., None]


def flat(colour):
    return np.broadcast_to(np.array(colour, np.float32), (H, W, 3)).copy()


def noise(across, high, seed, how=cv2.INTER_CUBIC):
    """An unevenness, about -2 to 2, whose swells are so wide and so high."""
    net = np.random.default_rng(seed).standard_normal((int(H / high) + 4, int(W / across) + 4)).astype(np.float32)
    large = cv2.resize(net, None, fx=across, fy=high, interpolation=how)
    return large[int(high):int(high) + H, int(across):int(across) + W]


def warp(a, x, y):
    return cv2.remap(a, xx + x, yy + y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


# What pushes every line on a mountain out of its way, in straight pieces: rock breaks, it doesn't flow
PUSH_X, PUSH_Y = [noise(80, 100, n) * 8 + noise(31, 27, n + 1, cv2.INTER_LINEAR) * 6.5 + noise(14, 12, n + 2, cv2.INTER_LINEAR) * 2.9 + noise(7, 6, n + 3, cv2.INTER_LINEAR) * 1.1
                  for n in (11, 15)]


def pushed(a, much=1.0):
    return warp(a, PUSH_X * much, PUSH_Y * much)


def edge(name, seed, rough, wet=0.0):
    """How far down a mountain's edge is at each x. rough: [(how long its bumps are, how high)]; wet: rock is sharp (0), a wood has round heads (0.3)."""
    points = np.array(EDGES[name], float)
    y = np.interp(np.arange(W), points[:, 0], points[:, 1], left=9000, right=9000)
    for i, (step, much) in enumerate(rough):
        n = W // step + 4
        bumps = np.interp(np.arange(W), np.arange(n) * step - step, np.random.default_rng(seed * 10 + i).normal(0, much, n))
        y = y + cv2.GaussianBlur(bumps.astype(np.float32).reshape(1, -1), (0, 0), step * wet + 0.01)[0]
    return y.astype(np.float32)


WOOD = ((29, 3), (11, 2.2))
LOW_WOOD = ((41, 4), (17, 3), (8, 1.5))
EDGE = {
    "far": edge("far", 1, ((23, 1.3), (9, 1.0), (4, 0.5))),
    "left": edge("left", 2, WOOD, 0.3),
    "foothill": edge("foothill", 3, ((29, 2.4), (11, 1.6)), 0.3),
    "spurfar": edge("spurfar", 4, ((21, 2), (8, 1.4))),
    "brown": edge("brown", 5, ((21, 1.3), (9, 1.5)), 0.16),
    "right": edge("right", 6, WOOD, 0.3),
    "lowleft": edge("lowleft", 7, LOW_WOOD, 0.28),
    "lowright": edge("lowright", 8, LOW_WOOD, 0.28),
    "front": edge("front", 9, LOW_WOOD, 0.28),
}


def below(name, s=1.2):
    return soft(-s, s, yy - EDGE[name][None])


# ---------- The form of a mountain ----------

def along(line):
    """A line as points, and how far along it each is."""
    p = np.array(line, float)
    return p, np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]


def side_ribs(ribs, seed, every, length, turn):
    """The smaller ribs that leave each rib, to one side and the other."""
    r, found = np.random.default_rng(seed), []
    for rib in ribs:
        p, s = along(rib)
        t, side = r.uniform(0.2, 1) * every, r.choice([-1, 1])
        while t < s[-1]:
            x, y = np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])
            i = min(np.searchsorted(s, t), len(p) - 1)
            a = np.arctan2(*(p[i] - p[i - 1])[::-1]) * 0.6 + np.pi / 2 * 0.4 + side * r.uniform(*turn)
            far, points = length * r.uniform(0.5, 1.3), [[x, y]]
            for _ in range(4):
                a += (np.pi / 2 - a) * 0.1 + r.normal(0, 0.14)
                x, y = x + np.cos(a) * far / 4, y + np.sin(a) * far / 4
                points.append([x, y])
            found.append(points)
            side *= -1
            t += every * r.uniform(0.6, 1.5)
    return found


def relief(ribs, highs, fall):
    """How far towards us the ground stands: highest on the ribs, falling from each on both sides. A strong rib rules a wide face, and weak ones drown in it."""
    z = np.full((H, W), -fall, np.float32)
    for high in set(highs):
        m = np.full((H, W), 255, np.uint8)
        for rib, its in zip(ribs, highs):
            if its == high:
                cv2.polylines(m, [np.array(rib).round().astype(np.int32)], False, 0, 1)
        z = np.maximum(z, high - cv2.distanceTransform(m, cv2.DIST_L2, 5))
    return z


def facing(z, s):
    """1: a slope that looks to the light, at the right. -1: one that looks away."""
    z = blur(z, s)
    x, y = cv2.Sobel(z, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(z, cv2.CV_32F, 0, 1, ksize=3) / 8
    return np.clip(y * 0.28 - x * 0.95, -1, 1)


def forms(name, seed, middle, small):
    """A mountain's great, middle and small forms, each as what faces the light."""
    main, highs = [r["line"] for r in RIBS[name]], [r["high"] for r in RIBS[name]]
    second = side_ribs(main, seed, *middle)
    third = side_ribs(main + second, seed + 1, *small)
    return (
        facing(pushed(relief(main, highs, 110)), 2.2),
        facing(pushed(relief(main + second, [h * 0.6 for h in highs] + [0] * len(second), 45)), 1.5),
        facing(pushed(relief(main + second + third, [0] * len(main + second + third), 20), 0.8), 1.0),
    )


def strokes(name, seed, every, reach, lean, size, left=False):
    """Short strokes of a flat brush beside the ribs, down the slope: rock that breaks through the snow (right of a rib), or snow that lies in the rock (left of it)."""
    r, m = np.random.default_rng(seed), np.zeros((H, W), np.uint8)
    for rib in RIBS[name]:
        p, s = along(rib["line"])
        for _ in range(int(s[-1] / every)):
            t, off = r.uniform(0.03, 1) * s[-1], abs(r.normal(0, reach)) + 2
            if r.random() < 0.45:  # many of them in groups
                t = min(s[-1], np.round(t / 70) * 70 + r.normal(0, 9))
            x, y = np.interp(t, s, p[:, 0]) + (-off if left else off), np.interp(t, s, p[:, 1]) + off * r.uniform(0.1, 0.9)
            a = r.normal(*lean)
            a = np.pi - a if left else a
            long = size * r.lognormal(0, 0.45)
            wide, c, q, points = long * r.uniform(0.13, 0.3), np.cos(a), np.sin(a), []
            for u, v in ((-1, -0.25), (-0.45, -0.9), (0.2, -0.7), (1, -0.1), (0.5, 0.55), (-0.1, 1), (-0.7, 0.5)):
                u, v = u * long / 2 + r.normal(0, long * 0.05), v * wide / 2 + r.normal(0, wide * 0.14)
                points.append([x + u * c - v * q, y + u * q + v * c])
            cv2.fillPoly(m, [(np.array(points) * 16).round().astype(np.int32)], 255, cv2.LINE_AA, 4)
    return blur(m.astype(np.float32) / 255, 0.7)


def patches(shapes, s=1.2):
    m = np.zeros((H, W), np.uint8)
    for shape in shapes:
        cv2.fillPoly(m, [np.array(shape, np.int32)], 255, cv2.LINE_AA)
    return blur(m.astype(np.float32) / 255, s)


def streaks(seed):
    """What runs down the slopes."""
    return warp(noise(7, 34, seed) + 0.6 * noise(15, 70, seed + 1) + 0.4 * noise(4, 14, seed + 2), PUSH_X * 1.4, PUSH_Y)


# ---------- Clouds ----------

def bank(heads, foot, seed, s=1.2):
    """A bank of cloud out of its heads, [(x, y of the top, how wide)]: each some round puffs with a clear edge, light at the top, a little darker where the next one stands before it.
    Its foot goes out into the air by `foot`. Returns how thick it is, and how deep in it each point lies."""
    r, thick, deep = np.random.default_rng(seed), np.zeros((H, W), np.float32), np.zeros((H, W), np.float32)
    for x, y, wide in sorted(heads, key=lambda head: head[1]):
        m, R = np.zeros((H, W), np.uint8), wide / 2

        def puff(px, py, q):
            cv2.ellipse(m, ((px, py), (q * 2, q * 1.86), 0), 255, -1, cv2.LINE_AA)

        puff(x, y + R * 0.5, R * 0.52)
        for side in (-1, 1):
            px, py, q = x, y + R * 0.5, R * 0.52
            for i in range(5):
                k = q * r.uniform(0.5, 0.95)
                px, py, q = px + side * (q + k) * 0.5, py + q * 0.16 + (q - k) * 0.8 + R * 0.05 * i, k
                puff(px, py, q)
                for _ in range(3):
                    a = r.uniform(-2.8, -0.35)
                    puff(px + np.cos(a) * q * 0.78, py + np.sin(a) * q * 0.72, q * r.uniform(0.22, 0.5))
        for _ in range(7):
            a = r.uniform(-2.9, -0.25)
            puff(x + np.cos(a) * R * 0.43, y + R * 0.5 + np.sin(a) * R * 0.38, R * r.uniform(0.1, 0.24))
        f = np.maximum.accumulate(m, axis=0).astype(np.float32) / 255  # what is under the puffs is cloud too
        f = blur(warp(f, PUSH_X * 0.32, PUSH_Y * 0.28), s)
        f = f * soft(foot, foot - (foot - y) * 0.72, yy + noise(150, 46, seed + 3) * (foot - y) * 0.1)
        f = f * soft(x - R * 2.9, x - R * 1.3, xx) * soft(x + R * 2.9, x + R * 1.3, xx)
        deep = deep * (1 - f) + f * soft(y + R * 0.05, y + R * 1.3, yy + noise(60, 26, seed + 8) * R * 0.07)
        thick = 1 - (1 - thick) * (1 - f)
    return thick, deep


def cloud(pic, heads, foot, seed, much=0.95):
    thick, deep = bank(heads, foot, seed)
    return mix(pic, mix(flat((254, 241, 221)), (246, 233, 210), deep * 0.85), thick * much)


def wisps(pic, places, seed, much):
    """Thin lying clouds, [(x, y, how long)]."""
    m, r = np.zeros((H, W), np.float32), np.random.default_rng(seed)
    for x, y, long in places:
        for _ in range(7):
            cx, cy, half = x + r.normal(0, long * 0.16), y + r.normal(0, 5), long * r.uniform(0.35, 1) / 2
            m = np.maximum(m, np.exp(-((xx - cx) / half) ** 4 - ((yy - cy - (xx - cx) * 0.006) / r.uniform(1.6, 4)) ** 2) * r.uniform(0.4, 1))
    return mix(pic, (255, 247, 232), np.clip(m * (0.75 + 0.4 * noise(90, 7, seed + 9)), 0, 1) * much)


# ---------- The morning ----------

def sky():
    """Paper, a warmth low at its left and its right, and pale clouds before it."""
    far = noise(420, 160, 105) * 90
    left = soft(820, -60, xx + far) * soft(330, 560, yy + noise(260, 70, 101) * 26) * soft(900, 640, yy)
    right = soft(2000, 2920, xx + far) * soft(190, 420, yy + noise(260, 70, 103) * 26) * soft(900, 600, yy)
    pic = mix(flat((252, 243, 224)), (251, 234, 208), np.maximum(left, right) * 0.85)
    for heads, foot, seed, much in (
        ([(60, 520, 300), (330, 600, 260), (560, 668, 180)], 800, 201, 0.7),
        ([(2700, 330, 420), (2440, 420, 260), (2880, 420, 300)], 640, 202, 0.6),
        ([(2790, 580, 300), (2560, 650, 170)], 790, 203, 0.75),
    ):
        pic = mix(pic, (254, 246, 232), bank(heads, foot, seed, 2.2)[0] * much)
    return wisps(pic, [(640, 628, 620), (480, 566, 360), (2380, 548, 520), (2600, 496, 420)], 401, 0.7)


def snow_shade():
    """How much in shade each point of the far range is, 0 to 1."""
    great, middle, small = forms("far", 21, (52, 105, (0.65, 1.15)), (24, 38, (0.5, 1.1)))
    running = streaks(31)
    quiet = soft(-0.5, 0.9, blur(noise(150, 110, 33), 20) * 1.3)  # where the snow lies still

    def at(*much):
        """A value from left to right: the wall of snow (three), the massif (three), the gap, the pyramid, the white ridge (three)."""
        return np.interp(np.arange(W), [0, 300, 900, 1050, 1400, 1560, 1900, 2030, 2110, 2250, 2620, 2760, 2880], much).astype(np.float32)[None]

    shade = great * at(.5, .62, .5, .75, .75, .5, .6, 1.1, .85, .85, .85, .62, .6)
    shade = shade + middle * at(.22, .25, .2, .5, .5, .3, .3, .25, .45, .45, .45, .4, .4) * (0.35 + 0.65 * quiet) + small * at(.03, .03, .04, .25, .25, .1, .05, .05, .15, .15, .15, .15, .15) * quiet
    shade = soft(0.1, 0.42, running * 0.05 - shade - 0.16 * (1 - quiet) * at(1, .5, 1, .2, .2, .5, .3, 0, .3, .3, .3, .5, .5))
    shade = shade * at(.46, .56, .44, .66, .66, .6, .6, .7, .68, .68, .66, .5, .5)
    shade = shade + pushed(patches(MASSES["far"][0]), 0.5) * 0.42 + pushed(patches(MASSES["far"][1]), 0.5) * 0.3
    shade = np.clip(shade + at(0, 0, 0, .17, .17, .05, 0, 0, 0, 0, 0, 0, 0) * soft(0.2, 1, quiet + running * 0.3), 0, 1)  # the massif is rock more than snow
    rock = strokes("far", 5, 13, 19, (0.9, 0.22), 29) * at(.25, .3, .28, .75, .75, .4, .3, .45, .7, .7, .7, .5, .5)
    lying = strokes("far", 6, 24, 20, (1.0, 0.25), 26, left=True) * at(.3, .3, .3, .55, .55, .4, .3, .3, .55, .55, .55, .45, .45)
    shade = np.clip(shade + rock * (0.55 - 0.35 * shade) - lying * shade * 0.8, 0, 1)
    # A wet brush: clear on the ridges, and softer the further down, where there is air before it
    deep = soft(10, 230, yy - EDGE["far"][None] + noise(120, 80, 55) * 22)
    shade = shade * (0.8 - 0.72 * deep) + blur(shade, 7) * (0.2 + 0.17 * deep) + blur(shade, 24) * (0.55 * deep)
    return shade * (1 - 0.32 * deep) + 0.1 * deep


def far_snow(pic):
    def down(*colours):
        return np.stack([np.interp(np.arange(H) / H, (0.44, 0.55, 0.65), c) for c in zip(*colours)], 1).astype(np.float32)[:, None].repeat(W, 1)

    shade = snow_shade()
    ends = soft(960, 1090, yy + noise(90, 60, 5) * 26 + noise(30, 26, 6) * 7)  # where the snow ends
    range_ = mix(down((255, 247, 233), (254, 245, 229), (249, 240, 223)), down((210, 215, 219), (215, 219, 219), (219, 222, 216)), shade)
    range_ = mix(range_, (221, 222, 214), ends * (0.55 + 0.35 * shade))
    range_ = mix(range_, (240, 234, 219), soft(930, 1180, yy) * 0.75)
    return mix(pic, range_, below("far", 1.1))


def hill(pic, name, top, foot, y0, y1, form=None):
    """A nearer mountain, of one colour that thins out into the mist from y0 to y1. form: how much lighter or darker each point is."""
    body = mix(flat(top), foot, soft(y0, y1, yy))
    if form is not None:
        body = body + form[..., None] * np.array((1, 0.98, 0.9), np.float32)
    return mix(pic, body, below(name) * (1 - soft(y1 - (y1 - y0) * 0.45, y1, yy + noise(160, 50, 91) * 14) * 0.96))


def brown_form():
    """The brown mountain: one great lit side and one in shade, the ravine between them, pale bare ground, and hardly a wrinkle."""
    great, middle, small = forms("brown", 61, (60, 100, (0.6, 1.1)), (26, 36, (0.5, 1.0)))
    ribs = soft(-0.5, 0.6, great * 0.42 + middle * 0.34 + small * 0.16 + streaks(41) * 0.05) - 0.5
    form = ribs * 0.28 * np.clip(0.5 + 0.7 * blur(noise(150, 110, 44), 14), 0, 1.3) + blur(ribs, 12) * 0.3
    form = form - blur(pushed(patches(MASSES["brown"][0], 1.6), 0.5), 1.2) * 0.34 - pushed(patches(MASSES["brown"][1], 1.4), 0.5) * 0.5
    form = form - 0.5 * soft(0, 170, xx - (1940 - (yy - 800) * 0.62)) * soft(1250, 950, yy)
    form = form - strokes("brown", 8, 16, 30, (1.05, 0.3), 30) * 0.14 + strokes("brown", 9, 22, 30, (1.05, 0.3), 30, left=True) * 0.2
    form = form + pushed(patches(PALE["brown"], 1.6) * (0.7 + 0.4 * soft(-0.6, 0.6, noise(40, 26, 66))), 1.3) * 0.34
    return form * soft(1300, 900, yy) * 8.5


def side_form(name, seed):
    great, middle, small = forms(name, seed, (40, 70, (0.4, 0.9)), (20, 26, (0.3, 0.9)))
    return great * 0.5 + middle * 0.4 + small * 0.2


def morning():
    pic = far_snow(sky())
    pic = hill(pic, "foothill", (215, 220, 215), (245, 237, 220), 1040, 1200)
    pic = hill(pic, "spurfar", (209, 216, 215), (243, 236, 220), 960, 1180)
    left, right = side_form("left", 51), side_form("right", 71)
    pic = hill(pic, "left", (199, 208, 206), (248, 239, 221), 915, 1260, (blur(left, 2) * 0.35 + blur(left, 20) * 0.45 + pushed(patches(PALE["left"], 1.6), 1.2) * 0.9) * 2.6)
    pic = hill(pic, "brown", (201, 209, 209), (249, 240, 222), 800, 1320, brown_form())
    pic = hill(pic, "right", (195, 205, 204), (247, 238, 220), 890, 1290, (blur(right, 2) * 0.5 + blur(right, 12) * 0.6) * 2.6)
    # The valley: cloud, and low long woods
    pic = cloud(pic, [(1180, 1274, 110), (1290, 1256, 140), (1400, 1240, 150), (1500, 1262, 130), (1610, 1280, 110)], 1345, 301, 0.8)
    pic = cloud(pic, [(2290, 1206, 130), (2420, 1164, 170), (2530, 1136, 190), (2660, 1172, 150)], 1300, 302, 0.9)
    pic = cloud(pic, [(590, 1206, 120), (690, 1186, 140), (790, 1180, 150), (890, 1206, 120), (980, 1226, 100)], 1290, 303, 0.8)
    pic = hill(pic, "lowleft", (201, 210, 204), (245, 236, 217), 1195, 1480)
    pic = cloud(pic, [(1560, 1378, 120), (1660, 1356, 140), (1770, 1338, 160), (1880, 1352, 130), (1990, 1362, 110)], 1450, 304, 0.85)
    pic = hill(pic, "lowright", (199, 208, 203), (245, 236, 217), 1235, 1490)
    pic = cloud(pic, [(-10, 1330, 210), (120, 1292, 200), (250, 1266, 240), (400, 1338, 200), (560, 1388, 180), (720, 1426, 130)], 1535, 305)
    pic = cloud(pic, [(2770, 1232, 290), (2640, 1290, 230), (2900, 1300, 290), (2490, 1344, 230), (2330, 1398, 190), (2170, 1436, 140)], 1545, 306)
    pic = hill(pic, "front", (217, 219, 208), (243, 234, 216), 1420, 1600)
    return mix(pic, (245, 236, 216), soft(1380, 1620, yy) * 0.7)


# ---------- Its other hours ----------

NIGHT, SAND = (23, 32, 36), (247, 230, 201)
# What is snow or mist by day (lit), and what is rock and wood (shade), at each height
EVENING = {
    "lit": [(0.44, (253, 226, 194)), (0.56, (226, 205, 190)), (0.68, (150, 160, 168)), (0.8, (78, 94, 104)), (0.94, NIGHT)],
    "shade": [(0.44, (162, 166, 174)), (0.56, (122, 134, 146)), (0.68, (84, 100, 112)), (0.8, (46, 60, 68)), (0.94, NIGHT)],
}
FIRST_LIGHT = {
    "lit": [(0.44, (206, 190, 174)), (0.54, (186, 176, 166)), (0.63, (156, 160, 162)), (0.74, (214, 204, 188)), (0.9, SAND)],
    "shade": [(0.44, (74, 90, 102)), (0.56, (82, 98, 110)), (0.66, (118, 128, 134)), (0.78, (190, 184, 174)), (0.9, SAND)],
}


def steps(of):
    """A colour by how far down the picture it is."""
    ys, colours, v = np.array([y for y, _ in of]), np.array([c for _, c in of], np.float32), (np.arange(H) + 0.5) / H
    i = np.clip(np.searchsorted(ys, v), 1, len(ys) - 1)
    t = soft(0, 1, (v - ys[i - 1]) / (ys[i] - ys[i - 1]))[:, None]
    return (colours[i - 1] * (1 - t) + colours[i] * t).astype(np.float32)[:, None].repeat(W, 1)


def near(x, y, wide, high):
    """1 at a peak and above it, less and less away from it."""
    return np.exp(-(((xx - x) / wide) ** 2) - ((yy - y) / high) ** 2 * (yy > y))


def hours(day):
    """{name: the picture with its transparency}: no sky over the land, but for the clouds of the evening."""
    light = day @ np.array([0.3, 0.4, 0.3], np.float32)
    top = np.minimum(np.minimum(EDGE["far"], EDGE["brown"]), EDGE["right"])[None]
    land, dark = soft(-1.3, 1.3, yy - top), soft(243, 205, light)

    clouds = np.clip((226 - day[..., 2]) / 46, 0, 1) * 0.75 * soft(0.04, 0.22, yy / H)
    alpha = land + (1 - land) * clouds
    evening = mix(flat((244, 196, 152)), mix(steps(EVENING["lit"]), steps(EVENING["shade"]), dark), land / np.maximum(alpha, 1e-4))

    # The first sun: on the pyramid, and a breath of it on the heads of the white ridge and of the massif
    sun = near(2040, 722, 190, 100) + 0.62 * near(2320, 772, 110, 52) + 0.6 * near(2640, 766, 130, 50) + 0.55 * near(1180, 742, 190, 46) + 0.25 * near(378, 772, 110, 32)
    first = mix(mix(steps(FIRST_LIGHT["lit"]), (251, 206, 138), np.clip(sun, 0, 1) * 0.92), steps(FIRST_LIGHT["shade"]), dark)

    # By night what is darker than the paper stands a little lighter than the night, as mist in the moon's light; the snow is bright on the far range alone, most on the pyramid
    body = np.maximum(np.maximum(0, 244 - light) / 70, 0.17 * soft(1180, 1000, yy))
    wall = soft(1950, 1450, xx)
    snow = soft(227 - 5 * wall, 249, light) * (1 - 0.3 * wall) * soft(H * 0.72, H * 0.6, yy) * soft(270, 36, yy - top)
    snow = snow * (0.8 + 0.55 * near(2035, 722, 210, 140) + 0.15 * near(1180, 742, 300, 200))
    for name in ("brown", "left", "foothill", "right", "spurfar"):
        snow = snow * (1 - below(name, 1.1))
    night = np.dstack([c + body * b + snow * s for c, b, s in zip(NIGHT, (52, 60, 66), (44, 48, 48))])
    return {"evening": np.dstack([evening, alpha * 255]), "first-light": np.dstack([first, land * 255]), "night": np.dstack([night, land * 255])}


def save(folder, name, picture):
    picture = picture.copy()
    picture[..., :3] += np.random.default_rng(3).uniform(-0.5, 0.5, (H, W, 1))  # so that a slow change of tone shows no steps
    order = [2, 1, 0, 3][:picture.shape[2]]
    cv2.imwrite(str(Path(folder) / f"{name}.png"), np.clip(picture[..., order], 0, 255).round().astype(np.uint8))


if __name__ == "__main__":
    day = morning()
    save(sys.argv[1], "morning", day)
    for name, picture in hours(day).items():
        save(sys.argv[1], name, picture)
