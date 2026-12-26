# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy", "scipy", "pillow", "opencv-python-headless", "vtracer>=1.0", "realesrgan-ncnn-py"]
# ///
"""Builds the footer's painting: the watercolour concept as one still SVG.

Run:  uv run footer/build.py          (uv fetches the packages above; nothing is uploaded)
Writes footer/footer-painting.svg from footer/concept/golden-mountain-ashram.png, without the tree
that reached in from the left across the sky: clear_tree.py paints it out of the concept, into
concept/golden-mountain-ashram-without-tree.png (run it again only if the concept changes).

  1  enlarge   on this machine, so the twigs and tiles are still crisp on a large screen
  2  washes    the painting becomes a palette of flat washes, laid light to dark as a watercolour is,
               each tucked a little under the next so no seam shows. The palette, its colours and the
               frame are the concept's as painted, tree and all, and only where the tree was is the
               picture the cleared one, so taking the tree out changed nothing else
  3  tooth     flecks of the sheet showing through the pigment, in the paper's own colour, under
               the darkest washes (the shade inside the hall, the trunks), which fill the grain

The paper itself is never drawn: wherever the sheet is bare (the sky, the snow, the ground running
out) the SVG is transparent and the page shows through. So the page behind it should be PAPER, or
close to it, by the time the painting begins (saadho-footer.css does this).
"""
import gzip, os, re
import cv2
import numpy as np
import vtracer
from PIL import Image
from realesrgan_ncnn_py import Realesrgan
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "concept", "golden-mountain-ashram.png")
CLEAR = os.path.join(HERE, "concept", "golden-mountain-ashram-without-tree.png")   # SRC without its tree (clear_tree.py)
OUT = os.path.join(HERE, "footer-painting.svg")

PAPER = "#FEF2DC"              # the concept's sheet; the same value as --foot-paper in saadho-footer.css
WIDTH = 3600                   # the drawing's width, in SVG units
HALL = (.59, .52, .76, .74)    # where the hall is (left, top, right, bottom, as shares of the picture)

COLOURS = 56                   # washes in the palette
BARE = 3.9                     # how close to PAPER (Lab distance) still counts as bare sheet: its own grain varies this much
WORTH = 84                     # how much a mark must show (area x contrast) to be kept
DARK = 84                      # washes darker than this (luma, 0 to 255) go over the tooth
SIMPLIFY = 1.8                 # how freely the curves are drawn, in SVG units (about half a pixel on a laptop)

bgr = lambda h: np.array([int(h[i:i + 2], 16) for i in (5, 3, 1)], np.float32)


# ── 1 · Enlarge ─────────────────────────────────────────────────────────────
def enlarge(path):
    """A concept at the drawing's size, twice: sharpened, for the shapes, and as it is, for the colours."""
    art = Image.open(path).convert("RGB")
    size = (WIDTH, round(WIDTH * art.height / art.width))
    sharp = Realesrgan(gpuid=0, model=4).process_pil(art)
    return [cv2.cvtColor(np.asarray(i.resize(size, Image.LANCZOS)), cv2.COLOR_RGB2BGR) for i in (sharp, art)]


# ── 2 · Washes ──────────────────────────────────────────────────────────────
def to_washes(art, true, mix=None):
    """Each pixel's wash (0 is bare paper, then light to dark), the washes' colours and their palette.
    Given a palette (mix), the picture is drawn in that one rather than its own."""
    h, w = art.shape[:2]

    # The hall and its marigolds are small but are what the eye goes to: less smoothing, more samples, finer marks
    hall = np.zeros((h, w), bool)
    hall[int(HALL[1] * h):int(HALL[3] * h), int(HALL[0] * w):int(HALL[2] * w)] = True
    fine = cv2.bilateralFilter(art, 5, 18, 3)
    for _ in range(2):
        art = cv2.bilateralFilter(art, 9, 26, 6)
    art[hall] = fine[hall]
    lab = cv2.cvtColor(art.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
    paper = cv2.cvtColor(bgr(PAPER)[None, None] / 255, cv2.COLOR_BGR2LAB)[0, 0]
    flat = lab.reshape(-1, 3)
    bare = np.linalg.norm(flat - paper, axis=1) < BARE

    if mix is None:
        idx = np.flatnonzero(~bare)
        weight = 1 + 1.5 * (np.hypot(flat[idx, 1], flat[idx, 2]) > 52) + 2 * (flat[idx, 0] < 42) + 1.2 * (flat[idx, 0] > 82) + 2.5 * hall.ravel()[idx]
        pick = np.random.default_rng(3).choice(idx, 160000, p=weight / weight.sum())
        cv2.setRNGSeed(5)
        _, _, mix = cv2.kmeans(flat[pick].astype(np.float32), COLOURS, None, (3, 60, .05), 3, cv2.KMEANS_PP_CENTERS)
        mix = mix[np.argsort(-mix[:, 0])]
    wash = cKDTree(mix).query(flat, workers=-1)[1].astype(np.int32) + 1
    wash[bare] = 0
    wash = wash.reshape(h, w)
    palette = np.vstack([paper[None], mix]).astype(np.float32)
    for lim in (.4, .7, 1, 1):
        wash = drop_specks(wash, palette, hall, WORTH * lim)

    def colour(c):
        m = wash == c
        rgb = np.median(true[m], axis=0)[::-1] if m.any() else bgr(PAPER)[::-1]
        return "#%02X%02X%02X" % tuple(int(round(v)) for v in rgb)
    return wash, [colour(c) for c in range(COLOURS + 1)], mix


def without_tree(painted, clear):
    """The painted concept, with the cleared one where the tree was: wherever the two differ. Sharpening
    reaches a few pixels past what it changes (a twig's halo), so there the sharpened cleared one takes over
    a little further out."""
    (sharp, true), (sharp_clear, true_clear) = painted, clear
    tree = cv2.dilate((true != true_clear).any(2).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    sharp = sharp.copy()
    sharp[tree] = sharp_clear[tree]
    return sharp, true_clear


def drop_specks(wash, palette, hall, lim):
    """A mark stays if it is worth its ink: its area times how far its colour stands from its surroundings.
    Finer marks stay in the hall, and among the palest washes, where the strokes trail off into the paper.
    The rest takes the colour of what is nearest."""
    ids, n = np.zeros(wash.shape, np.int64), 0
    for c in range(len(palette)):
        lab, k = ndi.label(wash == c, np.ones((3, 3)))
        ids = np.where(lab > 0, lab + n, ids)
        n += k
    count = lambda i, v=None: np.bincount(i, v, minlength=n + 1)
    area = count(ids.ravel())
    fine = count(ids.ravel(), hall.ravel().astype(float)) / np.maximum(area, 1) > .5
    col, contrast, edge = palette[wash], np.zeros(n + 1), np.zeros(n + 1)
    for axis, shift in ((0, 1), (0, -1), (1, 1), (1, -1)):
        e = np.roll(wash, shift, axis) != wash
        contrast += count(ids[e], np.linalg.norm(np.roll(col, shift, axis)[e] - col[e], axis=1))
        edge += count(ids[e])
    worth = area * np.clip(contrast / np.maximum(edge, 1), 1, 40) / 14
    pale = count(ids.ravel(), (col[..., 0] > 80).ravel().astype(float)) / np.maximum(area, 1) > .5
    small = worth < lim * np.where(fine, .25, np.where(pale, .4, 1))
    small[0] = False
    nearest = ndi.distance_transform_edt(small[ids], return_distances=False, return_indices=True)
    return wash[tuple(nearest)]


def trace(mask, simplify=None, **kw):
    """A mask's shapes as compact path data, one string per shape (its holes included)."""
    h, w = mask.shape
    px = np.full((h, w, 4), 255, np.uint8)
    px[mask, :3] = 0
    cfg = vtracer.Config(clustering="binary", mode="spline", path_precision=0, optimize=2, simplify=simplify, **kw)
    return re.findall(r'<path[^>]*?\sd="([^"]+)"', vtracer.convert_pixels(px.tobytes(), w, h, cfg))


def draw(wash, colours, grain):
    """The washes light to dark, with the grain laid in before the first of the DARK ones."""
    h, w = wash.shape
    luma = [np.dot(bgr(c), (.114, .587, .299)) for c in colours]
    first_dark = next((c for c in range(1, len(colours)) if max(luma[c:]) < DARK), len(colours) - 1)
    tuck = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    out = []
    for c in range(1, len(colours)):
        if c == first_dark:
            out.append(grain)
        m = wash == c
        m |= (cv2.dilate(m.astype(np.uint8), tuck) > 0) & (wash > c)
        # One path per patch of the picture, not per colour, so a browser can skip the patches off screen
        patches = {}
        for d in trace(m, SIMPLIFY, filter_speckle=1, corner_threshold=75, length_threshold=4.5, splice_threshold=60):
            x, y = map(int, re.match(r"M(-?\d+)[ ,]?(-?\d+)", d).groups())
            patches.setdefault((x * 5 // w, y * 3 // h), []).append(d)
        if patches:
            out.append(f'<g fill="{colours[c]}">' + "".join(f'<path d="{"".join(p)}"/>' for p in patches.values()) + "</g>")
    return out


# ── 3 · Tooth ───────────────────────────────────────────────────────────────
def tooth(x, y, w, h):
    tw, th = 360, 300
    r = np.random.default_rng(11)

    def grain(lo, hi):
        n = r.standard_normal((th, tw))
        g = ndi.gaussian_filter(n, lo, mode="wrap") - ndi.gaussian_filter(n, hi, mode="wrap")
        return g / g.std()
    g = grain(1.3, 3) + .4 * grain(4, 11)
    d = "".join(trace(g > np.quantile(g, .88), filter_speckle=2, corner_threshold=90, length_threshold=5))
    return (f'<defs><pattern id="tooth" width="{tw}" height="{th}" patternUnits="userSpaceOnUse">'
            f'<path fill="{PAPER}" fill-opacity=".13" d="{d}"/></pattern></defs>'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="url(#tooth)"/>')


def main():
    painted, clear = enlarge(SRC), enlarge(CLEAR)
    # The palette, its colours and the frame come from the concept as painted, so every wash away from the
    # tree keeps its colour and its shape, and the footer its crop (the tree's twigs were the first strokes)
    wash, colours, mix = to_washes(*painted)
    w = wash.shape[1]
    top, last = np.flatnonzero((wash > 0).any(1))[[0, -1]].tolist()
    h = last + 1 - top                                   # from the first stroke to the last
    wash = to_washes(*without_tree(painted, clear), mix)[0]
    svg = "\n".join([f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 {top} {w} {h}" width="{w}" height="{h}">',
                     *draw(wash, colours, tooth(0, top, w, h)), "</svg>"]) + "\n"
    with open(OUT, "w") as f:
        f.write(svg)
    print(f"{os.path.relpath(OUT)}: {w} x {h}, {len(svg) // 1024} KB, {len(gzip.compress(svg.encode(), 9)) // 1024} KB gzipped")


if __name__ == "__main__":
    main()
