# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy", "scipy", "numba", "opencv-python-headless"]
# ///
"""
The mountains of the Path at their hours, and the crossings between night and day, painted with the footer's own strokes (brush.py) along the form of the range (form.py).

    uv run src/playground/diksha-page/pages/ridge-painted/paint/hours.py <folder> [night mist morning evening first-light pillar]

It lays <folder>/<name>.png, 2880 wide; save.mjs makes the pictures of the page out of them. Needs resvg.
Every colour is [lightness, strength, hue] in OKLCH. The bare sheet is transparent: there the page's own ground is seen.
"""
import sys
import time

import cv2
import numpy as np

from form import Form
from painter import W, Brush, Sheet, from_rgb, hexa, lch, noise, soft

NIGHT, PAPER, SAND = hexa("#172024"), hexa("#fef2dc"), hexa("#f7e6c9")
SLANT = -24.0  # the way the footer's hand goes over the sky and the field
H = 900


def steps(v, stops):
    """Flat steps of colour by a value: [(from, colour), ...]"""
    t = np.zeros(v.shape + (3,), np.float32)
    for at, colour in stops:
        t[v >= at] = colour
    return t


def toward(t, colour, much):
    return (t + (np.asarray(colour, np.float32) - t) * np.clip(much, 0, 1)[..., None]).astype(np.float32)


f = Form(H)
x, y, far = f.x / W, f.y, f.under["far"]
slow, quick = noise(H, W, 170, 26, 1, SLANT), noise(H, W, 60, 14, 2, SLANT)
CALM = -15.0  # and where a whole sky is laid, flatter: that is quieter
wide_slow, wide_quick = noise(H, W, 330, 44, 21, CALM), noise(H, W, 110, 20, 22, CALM)
# What no stroke of a crossing may reach into: the far range, and the edge of the near ones before it. One that stands up there is seen as a figure on the ridge
OPEN = (f.plane < 2) | (np.minimum.reduce([np.abs(f.under[n]) for n in ("middle", "left", "right")]) < 7) & (y < 700)
LONG_ONES = dict(slim=(3.8, 9.5), turn=4, outside=0)


def snow_range(s, tones, air, air_from, air_to, much, base, palette, edge=False, **how):
    """The far range: flat tones of light and shade, and the air that lies at its foot. edge: closed up to its very edge, for nothing may shine through."""
    t = toward(steps(f.snow() + .08 * quick, tones), air, much * soft(air_from, air_to, y + 20 * slow))
    s.coat(soft(-1, 1, far) if edge else soft(2, 5, far), base)
    s.lay(t, f.is_("far"), f.way["far"], palette, **{**dict(sizes=[96, 60, 38, 24], gain=[.0008, .0012, .0022, .0045], slim=(1.8, 5.5), tries=12, outside=.05, turn=11, stray=.042, keep=far < -3), **how})


def hill(s, name, base, edge, air, reach, palette, patch=.03, sizes=(130, 80, 50, 32), gain=(.0003, .0004, .0007, .0012), stray=.05, much=.85):
    """A near mountain: dark along its edge (`edge`), then patches, then the air before its foot, `reach` under the edge."""
    under, m = f.under[name], noise(H, W, 80, 30, len(name) * 7, -12)
    down = np.clip(under / reach, 0, 1.2)
    t = np.tile(edge, (H, W, 1)).astype(np.float32)
    t = toward(t, air, much * (down + .28 * m))
    t[..., 0] += patch * np.sign(np.round(m * 1.9)) * (1 - .6 * np.clip(down, 0, 1))
    s.coat(soft(1, 4, under), base)
    s.lay(t, f.is_(name), f.way[name] * .8, palette, sizes, slim=(1.8, 6), gain=list(gain), tries=9, outside=.03, stray=stray, turn=12, keep=under < -4)


def evening():
    """Paper above; the snow has the last light; night comes up out of the valleys, in strokes, and is the ground under it."""
    s = Sheet(H, PAPER, brush, 5)
    low = np.clip(1 + far / 215, 0, 1.1) + .34 * slow + .08 * quick
    sky = steps(low, [(-9, PAPER), (.5, lch(.935, .045, 78)), (.68, lch(.905, .065, 72)), (.84, lch(.87, .08, 64)), (1.0, lch(.83, .075, 50))])
    cool = noise(H, W, 260, 40, 7, SLANT) - .5 * x + .08
    sky[(low > .55) & (cool > .24)] = lch(.855, .02, 320)
    sky[(low > .66) & (cool > .36)] = lch(.79, .03, 248)
    s.lay(sky, f.plane < 2, SLANT, [lch(.945, .04, 80), lch(.925, .055, 76), lch(.90, .068, 72), lch(.87, .082, 66), lch(.835, .078, 50), lch(.86, .018, 320), lch(.815, .024, 268), lch(.775, .036, 245), lch(.89, .02, 60)],
          [190, 120, 74], gain=[.0006, .0009, .0016], tries=8, **LONG_ONES)
    snow_range(s, [(-9, lch(.49, .06, 262)), (.18, lch(.56, .055, 272)), (.34, lch(.66, .045, 300)), (.52, lch(.80, .085, 58)), (.72, lch(.90, .075, 78)), (.88, lch(.96, .032, 82))],
               lch(.63, .045, 300), 570, 690, .8, lch(.58, .05, 275),
               [lch(.43, .06, 255), lch(.50, .065, 255), lch(.55, .055, 272), lch(.60, .045, 295), lch(.57, .04, 235), lch(.66, .04, 312), lch(.70, .05, 30), lch(.79, .115, 66), lch(.84, .115, 76), lch(.885, .09, 80), lch(.93, .055, 82), lch(.965, .03, 82), lch(.73, .105, 56), lch(.64, .025, 220)])
    hill(s, "middle", lch(.40, .045, 250), lch(.37, .045, 245), lch(.585, .036, 285), 135,
         [lch(.34, .04, 240), lch(.38, .045, 255), lch(.42, .045, 275), lch(.40, .035, 205), lch(.47, .04, 280), lch(.52, .038, 290), lch(.46, .035, 230), lch(.57, .036, 310), lch(.53, .055, 62), lch(.48, .03, 180)])
    near = [lch(.27, .03, 240), lch(.30, .036, 250), lch(.33, .03, 205), lch(.34, .04, 275), lch(.39, .036, 275), lch(.44, .036, 288), lch(.37, .03, 310), lch(.25, .024, 225), lch(.37, .045, 75), lch(.33, .03, 160)]
    hill(s, "left", lch(.30, .035, 245), lch(.285, .03, 235), lch(.44, .036, 280), 150, near)
    hill(s, "right", lch(.285, .032, 245), lch(.275, .03, 238), lch(.42, .036, 275), 170, near)
    hill(s, "front", lch(.25, .024, 232), lch(.255, .024, 230), lch(.30, .035, 260), 150, near)
    # Night, from the valleys up: first a few strokes, then more, then nothing else
    up = (y - 700) / 150 + .5 * slow + .14 * quick - .1 * np.cos(x * 6.5)
    night = np.where((up > .3)[..., None], steps(up, [(-9, NIGHT), (.3, lch(.31, .038, 262)), (.46, lch(.27, .028, 240)), (.62, NIGHT)]), s.look)
    s.lay(night, (up > .3) | (y > 850), SLANT, [NIGHT, NIGHT + [.018, 0, -.006], lch(.27, .028, 240), lch(.30, .038, 262), lch(.33, .04, 285)], [180, 120, 76, 46], gain=[.0003, .0003, .0004, .0006], tries=9, stray=.02, keep=OPEN, **LONG_ONES)
    s.coat(soft(884, 897, y + 8 * quick), NIGHT)
    return s


def night():
    """The range by moonlight. There is no sky in it: the moon comes up from behind."""
    s = Sheet(H, NIGHT, brush, 5)
    snow_range(s, [(-9, lch(.33, .035, 250)), (.2, lch(.365, .042, 258)), (.4, lch(.425, .048, 260)), (.62, lch(.50, .05, 254)), (.82, lch(.585, .045, 248))],
               lch(.275, .026, 238), 560, 680, .9, lch(.31, .03, 245),
               [lch(.28, .028, 235), lch(.33, .04, 255), lch(.36, .034, 225), lch(.40, .042, 270), lch(.44, .052, 256), lch(.48, .04, 275), lch(.52, .052, 248), lch(.57, .044, 258), lch(.61, .042, 244), lch(.655, .034, 235), lch(.56, .024, 80)], edge=True, stray=.028)
    pal = [NIGHT, lch(.255, .02, 225), lch(.28, .025, 235), lch(.305, .03, 250), lch(.325, .027, 215), lch(.35, .034, 255), lch(.33, .026, 285), lch(.385, .034, 245), lch(.31, .02, 180), lch(.33, .022, 90)]
    for name, edge, reach in (("middle", lch(.35, .032, 242), 110), ("left", lch(.325, .03, 236), 92), ("right", lch(.33, .03, 240), 105), ("front", lch(.28, .024, 235), 70)):
        hill(s, name, lch(.262, .02, 228), edge, NIGHT, reach, pal, stray=.035, gain=(.0002, .0003, .0004, .0007), much=1)
    # It goes out into the night in strokes, where the words begin
    out = (y - 640) / 105 + .5 * slow + .14 * quick
    s.lay(np.where((out > .5)[..., None], NIGHT, s.look), out > .5, SLANT, [NIGHT], [150, 96, 60, 36], gain=.00012, tries=9, keep=OPEN, **LONG_ONES)
    s.coat(soft(770, 800, y + 30 * slow), NIGHT)
    return s


def first_light():
    """Night above, and it goes in strokes; the first sun on the highest snow; the mist in the valleys is the day, and the sand under it."""
    s = Sheet(H, NIGHT, brush, 9)
    v = (y - 40) / 520 + .15 * wide_slow + .045 * wide_quick - .05 * (x - .7)
    dawn = [(-9, NIGHT), (.2, lch(.285, .027, 236)), (.3, lch(.345, .034, 244)), (.4, lch(.42, .04, 250)), (.5, lch(.505, .042, 256)), (.6, lch(.595, .038, 268)), (.69, lch(.675, .032, 290)), (.78, lch(.74, .036, 340)), (.87, lch(.80, .048, 45)), (.97, lch(.85, .06, 70))]
    board = [NIGHT, lch(.262, .022, 228), lch(.285, .027, 236), lch(.315, .034, 255), lch(.345, .034, 240), lch(.38, .04, 262), lch(.42, .036, 240), lch(.46, .045, 265), lch(.505, .042, 250), lch(.55, .042, 275), lch(.595, .034, 255), lch(.64, .04, 295), lch(.675, .03, 310), lch(.71, .034, 340), lch(.745, .038, 10), lch(.775, .046, 35), lch(.805, .052, 50), lch(.83, .06, 64), lch(.86, .062, 74)]
    s.lay(steps(v, dawn), f.plane < 2, CALM, board, [330, 220, 140, 84], gain=[.0003, .0003, .0005, .0011], tries=12, stray=.022, keep=y < 14, width=(.9, 1.35), **LONG_ONES)
    # The sun is on what is highest; lower down the snow is still blue
    high = 1 - soft(455, 560, y + 24 * slow)
    sun = steps(f.snow() + .08 * quick, [(-9, lch(.475, .05, 255)), (.18, lch(.53, .048, 265)), (.34, lch(.66, .10, 46)), (.5, lch(.78, .14, 70)), (.72, lch(.875, .135, 84)), (.92, lch(.935, .085, 90))])
    shade = steps(f.snow() + .08 * quick, [(-9, lch(.47, .046, 250)), (.25, lch(.53, .045, 260)), (.5, lch(.61, .042, 272)), (.75, lch(.70, .036, 290))])
    t = toward(toward(shade, sun, high), lch(.66, .035, 300), .75 * soft(575, 690, y + 20 * slow))
    s.coat(soft(2, 5, far), lch(.50, .045, 258))
    s.lay(t, f.is_("far"), f.way["far"], [lch(.42, .045, 245), lch(.47, .05, 255), lch(.52, .045, 240), lch(.54, .05, 272), lch(.60, .042, 265), lch(.64, .04, 295), lch(.70, .034, 285), lch(.66, .105, 46), lch(.72, .125, 58), lch(.78, .142, 70), lch(.83, .145, 78), lch(.88, .13, 85), lch(.935, .085, 90), lch(.60, .07, 25), lch(.70, .045, 330)],
          [104, 66, 42, 27], slim=(1.8, 5.5), gain=[.0008, .0012, .0026, .0055], tries=14, outside=.05, turn=10, stray=.04, keep=far < -3)
    far_hills = [lch(.38, .036, 232), lch(.42, .04, 248), lch(.455, .034, 218), lch(.47, .042, 268), lch(.52, .036, 245), lch(.56, .038, 285), lch(.61, .036, 300), lch(.66, .04, 330), lch(.70, .045, 20), lch(.53, .035, 190), lch(.57, .045, 70)]
    hill(s, "middle", lch(.45, .038, 245), lch(.41, .036, 238), lch(.66, .036, 310), 125, far_hills)
    near = [lch(.34, .03, 228), lch(.38, .034, 245), lch(.41, .03, 205), lch(.43, .036, 268), lch(.48, .034, 240), lch(.53, .036, 285), lch(.59, .038, 315), lch(.66, .045, 20), lch(.45, .035, 150), lch(.50, .05, 80), lch(.72, .05, 45)]
    hill(s, "left", lch(.41, .034, 240), lch(.375, .032, 232), lch(.64, .04, 330), 120, near)
    hill(s, "right", lch(.40, .034, 240), lch(.37, .032, 234), lch(.63, .04, 325), 140, near)
    hill(s, "front", lch(.44, .034, 240), lch(.43, .034, 236), lch(.66, .045, 10), 120, near)
    up = (y - 690) / 165 + .42 * wide_slow + .1 * wide_quick - .1 * np.cos(x * 6.5)
    mist = np.where((up > .22)[..., None], steps(up, [(-9, SAND), (.22, lch(.71, .026, 300)), (.34, lch(.775, .03, 20)), (.46, lch(.84, .042, 62)), (.58, lch(.885, .044, 76)), (.72, SAND)]), s.look)
    s.lay(mist, (up > .22) | (y > 850), -9.0, [SAND, lch(.90, .05, 80), lch(.875, .05, 70), lch(.84, .052, 60), lch(.80, .04, 40), lch(.77, .04, 20), lch(.74, .026, 320), lch(.71, .028, 300), lch(.865, .06, 82)], [250, 170, 108, 64], gain=[.0003, .0004, .0006, .0012], tries=12, stray=.02, keep=OPEN, **LONG_ONES)
    s.coat(soft(884, 897, y + 8 * quick), SAND)
    return s


def mist():
    """From the night of the moon to the paper: no mountains, only the night going and the light coming, stroke by stroke."""
    h = 480
    s = Sheet(h, NIGHT, brush, 4)
    v = y[:h] / h + .15 * wide_slow[200:200 + h] + .04 * wide_quick[200:200 + h] + .05 * np.sin(x[:h] * 5 + 1)
    way = [(-9, NIGHT), (.2, lch(.285, .027, 236)), (.28, lch(.35, .034, 245)), (.36, lch(.44, .038, 250)), (.44, lch(.54, .036, 255)), (.52, lch(.64, .032, 262)), (.6, lch(.74, .026, 290)), (.67, lch(.82, .034, 45)), (.74, lch(.88, .05, 70)), (.82, lch(.925, .05, 78)), (.9, PAPER)]
    board = [NIGHT, lch(.262, .022, 228), lch(.285, .027, 236), lch(.32, .034, 255), lch(.35, .032, 235), lch(.40, .04, 262), lch(.44, .036, 240), lch(.49, .042, 268), lch(.54, .036, 245), lch(.59, .038, 275), lch(.64, .03, 250), lch(.69, .026, 285), lch(.74, .022, 265), lch(.78, .024, 330), lch(.82, .034, 45), lch(.85, .05, 62), lch(.88, .05, 74), lch(.90, .065, 80), lch(.925, .05, 78), lch(.945, .038, 80), PAPER]
    s.coat(np.ones((h, W), np.float32), NIGHT)
    s.coat(soft(.7, .74, v), PAPER)
    s.lay(steps(v, way), (v > .2) & (y[:h] > 20) & (y[:h] < h - 16), CALM, board, [330, 220, 140, 84], gain=[.0003, .0004, .0006, .0012], tries=12, stray=.022, width=(.9, 1.35), keep=(y[:h] < 8) | (y[:h] > h - 8), **LONG_ONES)
    return s


def morning():
    """Behind the words of the Path: so pale that one reads over it. The snow is the bare paper."""
    s = Sheet(H, PAPER, brush, 5)
    low = np.clip(1 + far / 170, 0, 1.1) + .34 * slow + .08 * quick
    cool = noise(H, W, 260, 40, 7, SLANT) - .4 * x + .1
    sky = steps(low, [(-9, PAPER), (.62, lch(.95, .036, 78)), (.9, lch(.935, .042, 74))])
    sky[(low > .7) & (cool > .25)] = lch(0.938, 0.005, 132)
    s.lay(sky, f.plane < 2, SLANT, [lch(.952, .034, 80), lch(.94, .042, 74), lch(0.94, 0.005, 132), lch(.945, .014, 30)], [190, 120, 74], gain=[.00012, .00016, .0002], tries=8, stray=.01, **LONG_ONES)
    snow_range(s, [(-9, lch(0.9, 0.003, 146)), (.18, lch(0.918, 0.003, 146)), (.34, lch(.938, .014, 60)), (.52, lch(.935, .05, 82)), (.7, PAPER)],
               lch(.945, .02, 60), 560, 690, .9, PAPER,
               [lch(0.892, 0.004, 161), lch(0.902, 0.003, 168), lch(0.912, 0.005, 144), lch(0.922, 0.003, 34), lch(.93, .016, 30), lch(.925, .055, 82), lch(.94, .045, 80), PAPER], stray=.016, gain=[.00014, .0002, .0003, .0005])
    for name, edge, reach in (("middle", lch(0.895, 0.006, 141), 125), ("left", lch(0.888, 0.008, 126), 120), ("right", lch(0.888, 0.008, 130), 140), ("front", lch(.905, .018, 95), 110)):
        hill(s, name, PAPER, edge, lch(.955, .03, 80), reach, [lch(0.882, 0.006, 138), lch(0.892, 0.004, 160), lch(0.9, 0.010, 120), lch(.905, .026, 105), lch(.915, .034, 88), lch(0.928, 0.003, 146), lch(.94, .03, 80), lch(.955, .032, 80)], patch=.012, stray=.018, gain=(.00006, .00009, .00014, .0003), much=1)
    out = (y - 745) / 130 + .5 * slow + .14 * quick
    s.lay(np.where((out > .5)[..., None], PAPER, s.look), out > .5, SLANT, [PAPER], [170, 110, 70, 42], gain=.00008, tries=9, **LONG_ONES)
    s.coat(soft(870, 895, y + 20 * slow), PAPER)
    return s


def pillar():
    """The light of the rebirth, which stands over small mountains in the night: as in assets/paintings/golden-pillar-slate.webp, in this hand. Upright strokes, and no flame."""
    s = Sheet(H, NIGHT, brush, 3)
    aside, side = np.abs(f.x - 802), np.sign(f.x - 802)
    # The night round it: a few strokes of slate that rise to the light from both sides
    glow = np.exp(-(aside / 430) ** 2) * np.exp(-((y - 560) / 210) ** 2)
    air = glow * (1 + .55 * wide_slow) + .1 * wide_quick * (glow > .1)
    slate = [NIGHT, lch(.258, .021, 227), lch(.28, .025, 238), lch(.305, .029, 248), lch(.33, .03, 236), lch(.355, .034, 256), lch(.345, .028, 285)]
    s.lay(steps(air, [(-9, NIGHT), (.3, lch(.265, .023, 232)), (.5, lch(.295, .028, 242)), (.72, lch(.33, .031, 248)), (.98, lch(.36, .033, 255))]),
          (glow > .12) & (y < 800), -20 * side, slate, [200, 130, 84, 52], gain=[.0001, .00014, .0002, .0005], tries=12, stray=.014, width=(.9, 1.3), **LONG_ONES)
    # The light: gold in the middle, ochre round it, then the last warmth on the air low down
    wide = 6 + 10 * soft(230, 640, y)
    core = np.exp(-(aside / (wide * 1.75)) ** 2) * soft(235, 470, y) * (y < 700)
    warm = .34 * np.exp(-(aside / 210) ** 2) * np.exp(-((y - 655) / 62) ** 2) * (1 + .5 * wide_slow) * (y < 720)
    light = np.maximum(core, warm)
    gold = steps(light, [(-9, NIGHT), (.1, lch(.35, .035, 50)), (.19, lch(.42, .06, 54)), (.31, lch(.52, .10, 58)), (.48, lch(.66, .135, 64)), (.62, lch(.76, .145, 74)), (.76, lch(.85, .135, 84)), (.9, lch(.925, .1, 91))])
    board = [lch(.325, .026, 48), lch(.37, .042, 52), lch(.42, .06, 54), lch(.49, .09, 56), lch(.56, .115, 59), lch(.66, .135, 64), lch(.76, .145, 74), lch(.81, .145, 80), lch(.86, .13, 85), lch(.925, .1, 91)]
    s.lay(gold, (light > .1) & (core < .3) & (y > 560), -11 * side, board[:6], [150, 100, 62], gain=[.0003, .0005, .001], tries=14, stray=.014, slim=(3.8, 9.5), turn=6, outside=.004)
    s.lay(gold, core >= .2, 90.0, board[2:], [230, 150, 96, 60], gain=[.0004, .0007, .0012, .0026], tries=24, stray=.02, slim=(5.5, 12), turn=.8, outside=.12, width=(.5, .85), keep=aside > 2.1 * wide)
    # Small mountains before it; the slopes that look to the light have a little of its gold
    ridges = [([(180, 790), (270, 712), (330, 664), (400, 612), (450, 628), (500, 622), (566, 596), (610, 622), (660, 640), (720, 656), (790, 690)], 1), ([(800, 690), (880, 656), (960, 632), (1010, 612), (1064, 592), (1100, 610), (1150, 608), (1210, 640), (1290, 676), (1370, 730), (1440, 790)], 2), ([(520, 740), (600, 694), (690, 668), (735, 640), (778, 626), (812, 642), (850, 664), (930, 682), (1010, 700), (1090, 738)], 3)]
    for points, seed in ridges:
        edge = np.interp(np.arange(W), *zip(*points), left=2000, right=2000) + np.interp(np.arange(W), np.arange(0, W + 20, 9), np.random.default_rng(seed).normal(0, 2, len(np.arange(0, W + 20, 9))))
        under = y - edge
        fall = np.gradient(cv2.GaussianBlur(np.minimum(edge, 760).reshape(1, -1).astype(np.float32), (0, 0), 7)[0])
        faces = (fall * side[0] < 0)[None] if seed < 3 else np.ones((1, W), bool)  # it falls toward the light
        lit = (under < (1 - aside / 330) * (9 + 12 * quick)) & faces
        body = np.clip(under / 75 + .3 * slow, 0, 1)[..., None]
        t = (lch(.315, .03, 242) + (NIGHT - lch(.315, .03, 242)) * body).astype(np.float32)
        t[lit] = np.where((aside < 120)[..., None], lch(.66, .125, 66), lch(.47, .07, 58))[lit]
        where = (under >= 0) & (under < 110)
        s.coat(soft(1, 4, under) * (under < 84 + 26 * slow), lch(.262, .022, 230))
        s.lay(t, where, np.degrees(np.arctan(np.clip(fall, -.8, .8)))[None].repeat(H, 0), [*slate, lch(.38, .045, 55), lch(.47, .07, 58), lch(.56, .1, 60), lch(.66, .125, 64), lch(.76, .13, 74)], [64, 42, 27, 17], slim=(2.4, 7), gain=[.0002, .0004, .0009, .002], tries=14, turn=8, outside=.03, stray=.02, keep=under < -3)
    low = (y - 715) / 60 + .5 * slow
    s.lay(np.where((low > .2)[..., None], NIGHT, s.look), (low > .2) & (y < 860), -12 * side, [NIGHT], [150, 96, 60, 36], gain=.0001, tries=10, keep=y < 690, **LONG_ONES)
    return s


ALL = {"pillar": pillar, "evening": evening, "night": night, "first-light": first_light, "mist": mist, "morning": morning}
GROUNDS = (NIGHT, PAPER, SAND)
if __name__ == "__main__":
    brush, folder = Brush(), sys.argv[1]
    for name in sys.argv[2:] or ALL:
        start = time.time()
        sheet = ALL[name]()
        picture = sheet.draw(2880, grounds=GROUNDS)
        cv2.imwrite(f"{folder}/{name}.png", picture[..., [2, 1, 0, 3]].round().astype(np.uint8))
        print(name, len(sheet.list), "strokes", round(time.time() - start, 1), "s")
