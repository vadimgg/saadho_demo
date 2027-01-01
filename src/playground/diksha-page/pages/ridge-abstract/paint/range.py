# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "opencv-python-headless", "pillow>=11.3"]
# ///
"""One ridge at four hours, each with as few strokes as will do. The mountain itself is never painted: it is the sheet left bare, and one sees it because of what lies beside it.

  night        on dark paper, only what the moon falls on: one silver pull of the brush down each of three peaks. Between them is the night itself, whole, so that the moon comes up behind it
  morning      the other sides of the same peaks, in shade, and a breath of sky: almost only paper
  evening      the sky drawn in one wide pull along the ridge, until the brush is empty; the shaded sides; and one dark stroke under it all, out of which night comes up
  first-light  the night sky down to the ridge, the shaded sides, and on the highest peak the very stroke the moon made there, in gold

    uv run src/playground/diksha-page/pages/ridge-abstract/paint/range.py [--size 1600] [--to <folder>] [night evening …]

The highest peak stands where the page counts on it (RidgePage.jsx: 16 by 9, 0.446 down).
"""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image

from brush import Sheet, line, noise, smooth

NIGHT, PAPER, SAND = (23, 32, 36), (254, 242, 220), (247, 230, 201)  # --night-painted, --paper, --paper-2 of the theme `dusk`

# The ridge: round its shoulders softly, through its peaks sharply
RIDGE = line([(-60, 694), (150, 680), (330, 652), (400, 640), (470, 614), (560, 574), (590, 566), (622, 556), (676, 525), (716, 547), (742, 556), (776, 574), (836, 571), (868, 548), (892, 536),
              (940, 528), (968, 508), (1002, 480), (1050, 460), (1082, 438), (1127, 401), (1158, 432), (1180, 444), (1210, 455), (1240, 488), (1266, 507), (1312, 500), (1338, 478), (1362, 470), (1392, 454),
              (1428, 478), (1450, 492), (1512, 506), (1540, 530), (1576, 548), (1680, 574)], 1.1, 3, corners=(4, 8, 14, 17, 20, 23, 29, 32))


def down(*points, seed):
    """A line down the mountain, from a little over its peak."""
    p = line(points, 1.4, seed, corners=(1,))
    return p[np.concatenate([[True], np.diff(np.maximum.accumulate(p[:, 1])) > 0])]


# Where light and shade meet on each peak; then how far the brush reaches from there into the shade, and into the light
PEAKS = {
    'low': (down((676, 514), (676, 525), (667, 560), (660, 606), (641, 672), (620, 776), seed=6), [(690, 514), (806, 596), (900, 776)], [(660, 514), (440, 612), (210, 776)]),
    'right': (down((1392, 443), (1392, 454), (1382, 500), (1374, 556), (1352, 636), (1322, 820), seed=5), [(1400, 443), (1620, 596), (1800, 820)], [(1380, 443), (1206, 552), (1080, 820)]),
    'high': (down((1127, 389), (1127, 401), (1116, 446), (1111, 502), (1088, 572), (1076, 640), (1036, 724), (994, 830), seed=4), [(1130, 389), (1296, 516), (1450, 830)], [(1110, 389), (826, 540), (540, 830)]),
}
NEAR = line([(-80, 680), (60, 668), (180, 674), (330, 704), (560, 748), (800, 768), (1030, 752), (1230, 716), (1400, 698), (1540, 696), (1700, 712)], 1.5, 9)


def shade(s, colour, much=1.0):
    land = s.under(RIDGE)
    for name, load, ends, seed in (('low', 0.9, 0.9, 33), ('right', 1.4, 0.8, 34), ('high', 1.9, 0.74, 35)):
        edge, far, _ = PEAKS[name]
        s.pull(edge, far, colour, load=[(0, load * much), (0.4, load * much * 0.78), (1, load * much * 0.3)], dry=0.1, fade=0.9, ends=(0, ends), hairs=11, tide=0.5, seed=seed, clip=land)


def light(s, colour, much=1.0, peaks=('low', 'right', 'high'), till=900):
    land = s.under(RIDGE)
    for name, load, ends, seed in (('low', 0.9, 0.95, 108), ('right', 1.15, 0.88, 217), ('high', 1.6, 0.86, 321)):
        if name not in peaks: continue
        edge, _, far = PEAKS[name]
        if till < far[-1][1]:
            edge = edge[edge[:, 1] < till]
            far = [*far[:-1], (float(np.interp(till, *zip(*[(y, x) for x, y in far]))), till)]
        s.pull(edge, far, colour, load=[(0, load * much), (0.4, load * much * 0.7), (1, load * much * 0.25)], dry=0.1, fade=0.7, ends=(0, ends), hairs=13, tide=0.5, seed=seed, clip=land)


def night(s):
    s.lay(NIGHT, s.under(RIDGE))
    light(s, [(0, (150, 168, 176)), (0.5, (98, 117, 127)), (1, (58, 75, 84))], 0.85)


def morning(s):
    sky = 1 - s.under(RIDGE)
    s.pull([(90, 655), (700, 670), (1700, 610)], [(90, 420), (600, 350), (1130, 260), (1700, 290)], [(0, (249, 222, 190)), (1, (253, 234, 208))], load=[(0, 0.15), (0.3, 0.4), (0.75, 0.6), (1, 0.5)],
           dry=0.05, pool=0, hairs=22, ends=(0.35, 0), tide=0.5, seed=61, across=True, clip=sky)
    shade(s, [(0, (190, 199, 202)), (1, (222, 219, 210))], 0.44)


def evening(s):
    sky = 1 - s.under(RIDGE)
    s.pull([(90, 658), (700, 674), (1700, 610)], [(90, 400), (600, 300), (1130, 190), (1700, 220)], [(0, (219, 120, 76)), (0.4, (238, 162, 112)), (1, (251, 218, 180))],
           load=[(0, 0.35), (0.3, 0.75), (0.75, 1.2), (1, 1.1)], dry=0.1, fade=1.15, pool=0, hairs=20, ends=(0.36, 0), tide=0.4, seed=61, across=True, clip=sky)
    shade(s, [(0, (66, 82, 112)), (0.55, (112, 110, 142)), (1, (172, 146, 156))])
    s.pull(NEAR, NEAR + [0, 190], [(0, (34, 51, 68)), (0.5, NIGHT), (1, NIGHT)], load=[(0, 2.2), (0.5, 1.6), (1, 2.1)], dry=0.28, fade=0.25, ends=(0, 0), hairs=24, seed=22, across=True)
    s.lay(NIGHT, smooth(742, 818, s.y) * s.under(NEAR))


def first_light(s):
    land, sky = s.under(RIDGE), 1 - s.under(RIDGE)
    # Snow before the sun is on it: cold at the ridge, and warm where the day is already, at its foot
    t = smooth(420, 800, s.y)[..., None]
    s.lay(np.array((190, 201, 206)) * (1 - t) + np.array(SAND) * t, land)
    t = smooth(140, 430, s.y + 26 * (noise(s.h, s.w, 90 * s.k, 77, 6) - 0.5))[..., None]
    s.lay(np.array(NIGHT) * (1 - t) + np.array((70, 88, 103)) * t, sky)
    s.pull([(-60, 720), (1700, 640)], [(-60, 250), (1700, 210)], [(0, (150, 152, 152)), (0.5, (112, 126, 136)), (1, (84, 102, 116))], load=[(0, 1.2), (0.5, 0.7), (1, 0.6)], dry=0.1, fade=0.9,
           pool=0, hairs=16, ends=(0, 0), seed=61, across=True, clip=sky)
    shade(s, [(0, (66, 85, 102)), (0.6, (112, 127, 139)), (1, (164, 168, 168))], 0.95)
    light(s, [(0, (230, 152, 34)), (0.45, (240, 180, 76)), (1, (249, 212, 146))], 1.35, ('high',), 650)
    s.lay(SAND, smooth(715, 815, s.y))


HOURS = {'night': night, 'morning': morning, 'evening': evening, 'first-light': first_light}

if __name__ == '__main__':
    told = argparse.ArgumentParser()
    told.add_argument('hours', nargs='*')
    told.add_argument('--size', type=int, default=2880)
    told.add_argument('--to', type=Path)
    told = told.parse_args()
    for hour in told.hours or HOURS:
        sheet = Sheet(told.size)
        HOURS[hour](sheet)
        picture = Image.fromarray(sheet.picture(), 'RGBA')
        if told.to:
            picture.save(told.to / f'{hour}.png')
            continue
        for wide in (1600, 2880):
            out = Path(__file__).parent.parent / f'{hour}-{wide}.avif'
            # The bare night beside the strokes has to be the night of the page to the point, or it is seen as a greener one
            fine = {'quality': 84, 'subsampling': '4:4:4'} if hour == 'night' else {'quality': 54 if wide > 2000 else 50}
            picture.resize((wide, wide * 9 // 16), Image.LANCZOS).save(out, speed=3, **fine)
            print(out.name, f'{out.stat().st_size / 1000:.0f} KB')
