# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "opencv-python-headless", "pillow>=11.3"]
# ///
"""From the night of the moon into the paper of the day (mist-*.avif): the night is the last of what the brush had on it. Three pulls across the sheet, one over the other, each loaded
with a darker colour and shorter than the one before; what is under them is the paper.

    uv run src/playground/diksha-page/pages/ridge-abstract/paint/mist.py [--to <folder>]
"""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image

from brush import Sheet, noise, smooth

NIGHT, PAPER = (23, 32, 36), (254, 242, 220)
HIGH = 440


def mist(s):
    s.lay(PAPER, np.ones_like(s.a))
    swell = (noise(s.h, s.w, 130 * s.k, 5, 3.6) - 0.5) * 2
    at = s.y + swell * 46 * np.sin(np.pi * np.clip(s.y / HIGH, 0, 1))
    wash = lambda colour, a, b, much: s.lay(colour, much * smooth(b, a, at) * (1 + 0.16 * (0.5 - s.tooth)))
    wash((228, 217, 202), 120, 425, 1)
    wash((166, 170, 172), 60, 350, 0.9)
    s.pull([(-40, 60), (800, 84), (1640, 66)], [(-40, 372), (800, 330), (1640, 300)], (140, 150, 156), load=[(0, 1.0), (0.6, 0.7), (1, 0.3)], dry=0.14, fade=1.1, pool=0, hairs=17, seed=303, ends=(0, 0.7), across=True)
    wash((84, 98, 107), 20, 236, 0.95)
    s.pull([(-40, 20), (800, 40), (1640, 24)], [(-40, 210), (800, 232), (1640, 262)], (58, 72, 81), load=[(0, 0.35), (0.4, 0.8), (1, 1.2)], dry=0.14, fade=1.0, pool=0, hairs=15, seed=318, ends=(0.7, 0), across=True)
    wash(NIGHT, 14, 132, 1)
    s.lay(NIGHT, smooth(30, 4, s.y))
    s.lay(PAPER, smooth(HIGH - 50, HIGH - 6, s.y))


if __name__ == '__main__':
    told = argparse.ArgumentParser()
    told.add_argument('--to', type=Path)
    told = told.parse_args()
    sheet = Sheet(2880, HIGH)
    mist(sheet)
    picture = Image.fromarray(sheet.picture()[..., :3], 'RGB')
    if told.to:
        picture.save(told.to / 'mist.png')
    else:
        for wide in (1600, 2880):
            out = Path(__file__).parent.parent / f'mist-{wide}.avif'
            picture.resize((wide, wide * HIGH // 1600), Image.LANCZOS).save(out, quality=62, speed=3)
            print(out.name, f'{out.stat().st_size / 1000:.0f} KB')
