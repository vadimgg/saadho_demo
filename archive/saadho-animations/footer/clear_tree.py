# /// script
# requires-python = ">=3.11,<3.12"
# dependencies = ["numpy<2", "scipy", "pillow", "opencv-python-headless", "torch==2.5.1", "simple-lama-inpainting==0.1.2"]
# ///
"""Paints the tree out of the footer's concept: the branch that reached in from the left across the sky, the trunk
it grew from and its lower branch over the hills, with all their leaves.

Run:  uv run footer/clear_tree.py     (uv fetches the packages above, and LaMa's weights, about 200 MB, on the first
                                       run; nothing is uploaded)
Writes footer/concept/golden-mountain-ashram-without-tree.png, which build.py draws the painting from.

  1  find   the tree, by its colour, inside the parts of the picture it reaches into: in the sky, anything darker
            or warmer than the sky's own pale wash; over the hills, its gold leaves and dark limbs
  2  paint  LaMa (an inpainting network) paints the sky's wash and the hills back where the tree was, then once more
            over whatever of it the first pass left showing

Dropping the tree's shapes from the SVG is not enough: the washes under it were never painted there, so the sky's
pale wash and the hills would keep tree-shaped holes. Only the tree's pixels change here, and build.py tells where
the tree was by comparing the two pictures.
"""
import os
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from simple_lama_inpainting import SimpleLama

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "concept", "golden-mountain-ashram.png")
OUT = os.path.join(HERE, "concept", "golden-mountain-ashram-without-tree.png")

# Where the tree is, in the concept's own pixels (2172 × 724)
SKY = [(0, 0), (910, 0), (910, 70), (830, 118), (790, 150), (775, 168), (710, 200), (640, 212), (600, 222),
       (560, 236), (450, 240), (400, 238), (330, 232), (280, 245), (240, 258), (200, 268), (165, 280), (100, 284),
       (50, 287), (0, 296)]                    # the sky it reaches across, down to the mountains and hills
LOW = [(0, 250), (150, 245), (215, 238), (245, 255), (240, 300), (205, 345), (150, 380), (110, 400), (70, 475),
       (0, 485)]                               # its lower branch, over the hills
TRUNK = [(0, 288), (55, 283), (62, 293), (12, 352), (0, 356)]   # the trunk's foot, leaving the picture: all of it goes


def area(points, shape):
    m = np.zeros(shape, np.uint8)
    cv2.fillPoly(m, [np.array(points, np.int32)], 1)
    return m > 0


def disk(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def grow(strong, weak, reach):
    """The strong marks, and the weak ones that touch them within reach: a leaf's soft edge, a twig's faint tip."""
    lbl, n = ndi.label(strong | (weak & ndi.binary_dilation(strong, iterations=reach)), np.ones((3, 3)))
    keep = np.zeros(n + 1, bool)
    keep[np.unique(lbl[strong])] = True
    keep[0] = False
    return keep[lbl]


def at_least(mask, px):
    """Without the marks smaller than px: grain, not tree."""
    lbl, _ = ndi.label(mask, np.ones((3, 3)))
    return mask & (np.bincount(lbl.ravel())[lbl] >= px)


def lab(img):
    return cv2.split(cv2.cvtColor(img.astype(np.float32) / 255, cv2.COLOR_BGR2LAB))


def find_tree(img):
    sky = area(SKY, img.shape[:2])
    low = area(LOW, img.shape[:2]) & ~sky
    L, a, b = lab(img)
    # The sky's wash is pale and only a little warm; the branch, its leaves and their soft edges are not
    crown = grow(sky & ((L < 82) | (b > 40) | (a > 8)), sky & ((L < 89) | (b > 25) | (a > 4)), 4)
    # Over the hills, whose olive and gold are close to the tree's own, only its gold leaves and its darkest limbs
    limbs = grow(at_least(low & (((b > 46) & (a > 3)) | ((L < 52) & (b > 16) & (a > -7))), 10),
                 low & (((b > 40) & (a > 2)) | ((L < 58) & (b > 14) & (a > -7))), 3)
    tree = cv2.dilate((crown | limbs).astype(np.uint8), disk(2)) | area(TRUNK, img.shape[:2])
    return cv2.morphologyEx(tree.astype(np.uint8), cv2.MORPH_CLOSE, disk(3)) > 0, sky, low


def left_showing(img, painted, sky, low):
    """What of the tree a pass left, near where it painted: flecks warmer than what is around them (a leaf on the
    hill, a twig's tip on the blue mountain), thin dark twigs, and faint marks in the sky."""
    L, a, b = lab(img)
    near = cv2.dilate(painted.astype(np.uint8), disk(12)) > 0
    around = cv2.medianBlur(np.clip(b + 128, 0, 255).astype(np.uint8), 21).astype(np.float32) - 128
    warm = near & (low | sky) & (b - around > 12)
    twig = near & low & (cv2.morphologyEx(L, cv2.MORPH_BLACKHAT, disk(3)) > 9) & (L < 62)
    faint = near & sky & ((L < 85) | (b > 30))
    return cv2.dilate((at_least(warm, 3) | at_least(twig, 5) | at_least(faint, 3)).astype(np.uint8), disk(2)) > 0


def main():
    img = cv2.imread(SRC)
    h, w = img.shape[:2]
    lama = SimpleLama()

    def paint(img, mask):
        rgb = Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
        out = cv2.cvtColor(np.asarray(lama(rgb, Image.fromarray(mask.astype(np.uint8) * 255)))[:h, :w], cv2.COLOR_RGB2BGR)
        img = img.copy()
        img[mask] = out[mask]          # only where the tree was: LaMa's output elsewhere is near, not equal
        return img

    tree, sky, low = find_tree(img)
    img = paint(img, tree)
    rest = left_showing(img, tree, sky, low)
    img = paint(img, rest)
    cv2.imwrite(OUT, img)
    print(f"{os.path.relpath(OUT)}: {(tree | rest).sum()} pixels painted over")


if __name__ == "__main__":
    main()
