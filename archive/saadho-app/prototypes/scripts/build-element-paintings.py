"""
Cuts the watercolours of the mantra's painted design (archive/program/mantra/MantraPainted, set aside)
from the client's painting of the elements (../assests/elements/element-collection.png):
ॐ's ring of gold, then earth, water, fire, air and space down one column, in the mantra's
order, on transparency.

The design lays the parts down the page one under the other, so the column is cut into bands
with no gap between them (where the paint between two parts thins to nothing), and laid again
it is the painting whole. Before it is cut:
  - ॐ is written in the ring by the page, in place of the star the painting has at its centre,
    so the star is lifted out, and the ring's thread where ॐ will stand, leaving the glow;
  - room is let in under every part, for its caption and some air before the next;
  - a thread of gold is laid under the paint down the whole column, as the client's picture
    of the page has it, joining the threads the painting has between its parts; the paint
    covers it where it is dense and lets it through where it is thin. It breaks for each
    syllable the page writes on its painting, and for each caption, and ends at the last.

Each band is saved as WebP with its transparency (paintings/<name>.webp, named for the
element's form, as a syllable's `form` names it, and `halo` for ॐ's), with paintings.json:
each band's size, where its heart is (a share of its height, on the thread: its syllable is
written there and its paint blooms from it; ॐ, in the ring) and where its caption stands.
Re-run this when the painting changes; never edit the WebP files by hand.

Run from prototypes/:  python3 scripts/build-element-paintings.py   (needs Pillow and numpy)
"""

import json
import os

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '../../assests/elements/element-collection.png'))
# Archived with the design that draws them (src/archive/program/mantra, elementPaintings.js)
OUT = os.path.normpath(os.path.join(HERE, '../src/archive/program/mantra/paintings'))

# The column's parts, top to bottom: each band's first row in the painting (each runs to the
# next one's), cut where the paint between two parts thins to nothing; its heart, the row on
# the thread where its syllable is written (the paint's own middle there: the peak's body,
# the wave, the flame's core, the veils, the galaxy's core; the ring's centre); and the last
# row of its paint, which its caption stands under
PARTS = [
    ('halo', 0, 147, 258),
    ('square', 270, 392, 470),
    ('crescent', 488, 636, 680),
    ('triangle', 690, 850, 958),
    ('circle', 966, 1132, 1190),
    ('egg', 1200, 1352, 1505),
]
WIDTH = 1024

# The star at the ring's centre (where ॐ is written) and how far its light runs dense
STAR = (514, 147)
STAR_R = (14, 36)
# How far ॐ reaches up and down from it, where the threads break for it
OM_REACH = 62
# How far a syllable reaches up and down from its heart, where the thread breaks for it
SYLLABLE_REACH = 44
# The room let in under each part: its caption stands this far under its paint, and the
# thread breaks this far either side of it; the rest is air before the next part
ROOM = 150
CAPTION_AT = 34
CAPTION_REACH = 22

# The thread: where it runs, its gold, how wide it is and how strongly it is laid
THREAD_X = 512
THREAD_GOLD = (201, 151, 63)
THREAD_W = 1.6
THREAD_ALPHA = 0.7


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def lift_star(px):
    """Lift the star out of the ring's centre, leaving the glow round it, and the ring's own
    thread where ॐ will stand (filled from the paint either side of it)"""
    h, w = px.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    px[..., 3] *= smoothstep(*STAR_R, np.hypot(xx - STAR[0], yy - STAR[1]))
    x0, x1 = STAR[0] - 8, STAR[0] + 8
    t = np.linspace(0, 1, x1 - x0 + 1)[:, None]
    for y in range(STAR[1] - OM_REACH, STAR[1] + OM_REACH):
        px[y, x0 : x1 + 1] = px[y, x0] * (1 - t) + px[y, x1] * t


def thread(h, gaps, end):
    """A thread of gold down the column to its end, a little uneven in strength as a drawn line
    is, with a faint glow, broken at each gap (first row, last row) and fading in at its top"""
    rng = np.random.default_rng(7)
    xs = np.arange(WIDTH)[None, :]
    core = np.clip(THREAD_W / 2 + 0.5 - np.abs(xs - THREAD_X), 0, 1)
    glow = np.exp(-(((xs - THREAD_X) / 3.5) ** 2)) * 0.22
    along = np.convolve(rng.uniform(0.75, 1, h + 59), np.ones(60) / 60, 'valid')[:, None]
    ys = np.arange(h)[:, None]
    open_ = smoothstep(8, 30, ys) * (1 - smoothstep(end - 6, end, ys))
    for a, b in gaps:
        open_ = open_ * (1 - smoothstep(a - 6, a, ys) * (1 - smoothstep(b, b + 6, ys)))
    out = np.zeros((h, WIDTH, 4))
    out[..., :3] = THREAD_GOLD
    out[..., 3] = np.maximum(core, glow) * along * open_ * THREAD_ALPHA
    return out


def over(top, under):
    """Lays one layer of paint over another (straight alpha: colour 0–255, alpha 0–1)"""
    ta, ua = top[..., 3:], under[..., 3:]
    a = ta + ua * (1 - ta)
    rgb = (top[..., :3] * ta + under[..., :3] * ua * (1 - ta)) / np.maximum(a, 1e-6)
    return np.concatenate([rgb, a], -1)


def main():
    px = np.asarray(Image.open(SRC).convert('RGBA'), dtype=np.float64)
    px[..., 3] /= 255
    if px.shape[1] != WIDTH:
        raise SystemExit(f'expected the painting {WIDTH} wide, as PARTS measures it; it is {px.shape[1]}')
    lift_star(px)

    # Let the room in under each part (at the cut to the next, and after the last); every row
    # below a room moves down by it
    cuts = [first for _, first, _, _ in PARTS[1:]] + [px.shape[0]]
    pieces, last = [], 0
    for cut in cuts:
        pieces += [px[last:cut], np.zeros((ROOM, WIDTH, 4))]
        last = cut
    px = np.concatenate(pieces)
    moved = lambda row: row + ROOM * sum(row >= cut for cut in cuts)

    # The thread, broken for ॐ and each syllable and each caption, ending at the last caption
    hearts = [moved(heart) for _, _, heart, _ in PARTS]
    captions = [moved(foot) + CAPTION_AT for _, _, _, foot in PARTS]
    gaps = [(hearts[0] - OM_REACH, hearts[0] + OM_REACH)]
    gaps += [(y - SYLLABLE_REACH, y + SYLLABLE_REACH) for y in hearts[1:]]
    gaps += [(y - CAPTION_REACH, y + CAPTION_REACH) for y in captions]
    end = captions[-1] - CAPTION_REACH
    px = over(px, thread(px.shape[0], gaps, end))

    os.makedirs(OUT, exist_ok=True)
    sizes = {}
    starts = [moved(first) for _, first, _, _ in PARTS] + [px.shape[0]]
    for i, (name, *_ ) in enumerate(PARTS):
        top, bottom = starts[i], starts[i + 1]
        band = px[top:bottom].copy()
        band[..., 3] *= 255
        img = Image.fromarray(np.clip(band, 0, 255).round().astype(np.uint8), 'RGBA')
        path = os.path.join(OUT, f'{name}.webp')
        img.save(path, 'WEBP', quality=82, method=6, alpha_quality=90)
        share = lambda row: round((row - top) / img.height, 4)
        sizes[name] = {'width': img.width, 'height': img.height, 'heart': share(hearts[i]), 'caption': share(captions[i])}
        print(f'{name}: {img.width}×{img.height}, {os.path.getsize(path) // 1024} KB')
    with open(os.path.join(OUT, 'paintings.json'), 'w') as f:
        json.dump(sizes, f, indent=2)
        f.write('\n')


if __name__ == '__main__':
    main()
