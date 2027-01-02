# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "scipy", "opencv-python-headless", "pillow>=11.3"]
# ///
"""The one dark shape of "The moon goes, and Shiva is there" (WaneWhat.jsx), read twice:

  him.webp       where no star is: Shiva, seated, his knees running out into the page's own range. Only how dark (alpha): the CSS gives it the page's night
  moonlit.avif   what the moon's light paints on him while it lasts: rock and snow, and at both sides the range itself (given/parts/moon/night-range.webp)
  crescent.webp  what is left of the true moon at the end (moon-face.webp), for where nothing is drawn
  stars.webp     the sky of the end, likewise

All but the last two are in one frame, FRAME. Lengths are in units: 1 is about the width of his head with its hair; 0,0 lies between his eyes. wane-what.css counts in the same ones.

    uv run src/playground/diksha-page/pages/ridge-wane/paint/figure.py [--look <file>]     --look: the first and the last moment, flat, to judge the drawing by
"""
import argparse
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as soft, map_coordinates

OUT = Path(__file__).resolve().parents[1]
GIVEN = OUT.parents[1] / 'given/parts/moon'
PX = 200  # points to a unit
FRAME = X0, X1, Y0, Y1 = -8.5, 8.5, -1.1, 3.5
W, H = round((X1 - X0) * PX), round((Y1 - Y0) * PX)
NIGHT = np.array([23, 32, 36.0])  # --night-painted
MOON = dict(x=-0.07, y=-0.40, r=0.44, turn=0.84, tilt=42)  # as wane-what.css and useWaning.js have it

yy, xx = np.mgrid[0:H, 0:W]
X, Y = xx / PX + X0, yy / PX + Y0


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------- Drawing with few points ----------


def spline(points, steps=24, closed=True):
    p, out = np.array(points, float), []
    n = len(p)
    for i in range(n if closed else n - 1):
        a, b, c, d = (p[(i + k) % n] if closed else p[min(max(i + k, 0), n - 1)] for k in (-1, 0, 1, 2))
        for t in np.linspace(0, 1, steps, endpoint=False):
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    return np.array(out)


def fixed(points):
    return np.round((np.asarray(points) - [X0, Y0]) * PX * 16).astype(np.int32)


def shape(sheet, points):
    cv2.fillPoly(sheet, [fixed(spline(points))], 1.0, cv2.LINE_AA, 4)


def both(points):
    """Half an outline, from the middle down, made whole."""
    return points + [(-x, y) for x, y in points[1:-1]][::-1]


def limb(sheet, points, widths):
    """A stroke that changes its width on the way: an arm, a lock of hair."""
    way = spline(points, closed=False)
    w = np.interp(np.linspace(0, 1, len(way)), np.linspace(0, 1, len(widths)), widths)
    d = np.gradient(way, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1) / (np.linalg.norm(d, axis=1, keepdims=True) + 1e-9)
    cv2.fillPoly(sheet, [fixed(np.vstack([way + n * w[:, None] / 2, (way - n * w[:, None] / 2)[::-1]]))], 1.0, cv2.LINE_AA, 4)
    for end, r in ((way[0], w[0] / 2), (way[-1], w[-1] / 2)):
        cv2.circle(sheet, tuple(int(v) for v in fixed(end)), int(r * PX * 16), 1.0, -1, cv2.LINE_AA, 4)


# ---------- Uneven as rock is, and ink on paper ----------


def noise(cell, seed):
    values = np.random.default_rng(seed).normal(size=(int(H / cell) + 3, int(W / cell) + 3)).astype(np.float32)
    return cv2.resize(values, None, fx=cell, fy=cell, interpolation=cv2.INTER_CUBIC)[:H, :W]


def fbm(cell, seed, octaves=5, gain=0.55):
    return sum(noise(max(2, cell / 2**i), seed + i) * gain**i for i in range(octaves))


def ridged(cell, seed, octaves=6, gain=0.6):
    return sum((1 - 2 * np.abs(np.tanh(noise(max(2, cell / 2**i), seed + i)))) * gain**i for i in range(octaves))


def ragged(sheet, amount=0.011):
    dx, dy = (amount * PX * (noise(34, s) * 0.8 + noise(11, s + 9) * 0.5) for s in (1, 2))
    return np.clip(soft(map_coordinates(sheet, [yy + dy, xx + dx], order=1, mode='nearest'), 1.3), 0, 1)


# ---------- Him ----------


def range_places():
    """Which column of the range's picture lies where, left and right of him: its highest summit at 4 units."""
    x = np.arange(W) / PX + X0
    return x, np.where(x < 0, np.interp(x, [-8.5, -1.9], [20, 770]), np.interp(x, [1.9, 8.5], [900, 1600])).astype(np.float32)


RANGE = np.asarray(Image.open(GIVEN / 'night-range.webp').convert('RGBA')).astype(np.float32)
RANGE_AT = dict(line=530, y=2.95, scale=118)  # its skyline's row, where that lies, and its points to a unit


def lifted(x):
    """The range stands higher, most far to the left: where the words begin (WaneWhat's --lap) there is no sky beside him any more."""
    return np.where(x < 0, 0.3 + 0.085 * np.maximum(0, -x - 3), 0.1)


def ragged_line(x):
    return np.interp(x * PX, np.arange(-1800, 1801, 24), np.random.default_rng(4).random(151))


def him():
    sheet = np.zeros((H, W), np.float32)
    # The hair piled high: a broad coil, a smaller one on it
    shape(sheet, [(-0.23, -0.34), (-0.28, -0.48), (-0.23, -0.62), (-0.10, -0.70), (0.13, -0.71), (0.27, -0.64), (0.33, -0.50), (0.29, -0.34), (0.03, -0.25)])
    shape(sheet, [(-0.13, -0.60), (-0.16, -0.73), (-0.04, -0.88), (0.11, -0.90), (0.205, -0.78), (0.19, -0.60)])
    # The head in its hair, widest at the ears; behind the neck it goes down to the shoulders
    shape(sheet, both([(0, -0.42), (0.2, -0.4), (0.33, -0.29), (0.395, -0.1), (0.42, 0.08), (0.385, 0.26), (0.355, 0.4), (0.42, 0.56), (0.56, 0.72), (0.66, 0.95), (0.5, 1.3), (0, 1.3)]))
    # Locks over the shoulders, no two alike
    for s, way, widths in (
        (1, [(0.3, 0), (0.37, 0.36), (0.6, 0.64), (0.8, 0.86), (0.93, 1.12), (0.96, 1.36)], [0.1, 0.2, 0.24, 0.2, 0.12, 0.03]),
        (-1, [(0.3, 0), (0.36, 0.36), (0.58, 0.66), (0.76, 0.9), (0.88, 1.18), (1.0, 1.36)], [0.1, 0.2, 0.24, 0.2, 0.12, 0.03]),
        (1, [(0.28, 0.1), (0.4, 0.48), (0.68, 0.72), (0.9, 0.86), (1.05, 1.0)], [0.1, 0.18, 0.18, 0.12, 0.04]),
        (-1, [(0.28, 0.05), (0.39, 0.44), (0.66, 0.68), (0.9, 0.83), (1.07, 0.96)], [0.1, 0.18, 0.18, 0.12, 0.04]),
    ):
        limb(sheet, [(s * x, y) for x, y in way], widths)
    shape(sheet, both([(0, 0.5), (0.36, 0.64), (0.62, 0.75), (0.9, 0.84), (1.0, 1.0), (0.94, 1.3), (0.82, 1.65), (0.65, 2.05), (0.62, 2.35), (0.74, 2.62), (0.8, 3.1), (0, 3.3)]))
    # The arms, loose, to the knees
    for s in (1, -1):
        limb(sheet, [(s * 0.9, 1.0), (s * 1.1, 1.45), (s * 1.27, 1.9), (s * 1.48, 2.24), (s * 1.72, 2.54)], [0.45, 0.37, 0.3, 0.22, 0.16])
        limb(sheet, [(s * 1.62, 2.46), (s * 1.8, 2.53), (s * 1.93, 2.64)], [0.16, 0.17, 0.09])
    # The crossed legs; each knee falls away into the land, one a little further out
    for s, out in ((1, 0), (-1, 0.06)):
        line = [(0, 2.2), (0.5, 2.34), (0.72, 2.5), (1.05, 2.61), (1.45, 2.63), (1.75, 2.58), (1.97 + out, 2.61), (2.15 + out, 2.72), (2.32 + out, 2.88), (2.56 + out, 3.0), (2.95, 3.08), (3.35, 3.2), (3.35, 3.9), (0, 3.9)]
        shape(sheet, [(s * x, y) for x, y in line])
    # The range, which leads up to him
    x, column = range_places()
    sky = (RANGE[..., 3] > 127).argmax(0)
    line = RANGE_AT['y'] - lifted(x) + (np.interp(column, np.arange(1600), sky) - RANGE_AT['line']) / RANGE_AT['scale']
    k = smooth(2.45, 3.15, np.abs(x))
    line = np.minimum(2.9 * (1 - k) + line * k, 2.92 - 0.13 * ragged_line(x))
    return np.maximum(sheet, np.clip((Y - line) * PX + 0.5, 0, 1)).astype(np.float32)


# ---------- What the moon paints on him ----------


def spurs(seed=11):
    """The ridges of the mountain he is at first: from the summit, and from his shoulders and arms, which are its skyline; they branch as they come down. [x1, y1, x2, y2, height, height]"""
    r, lines = np.random.default_rng(seed), []

    def grow(at, h, angle, length, depth, drop):
        n = max(4, int(length / 0.09))
        points, heights, a = [at], [h], angle
        for i in range(n):
            a += r.normal(0, 0.16)
            a += (angle - a) * 0.25
            points.append((points[-1][0] + np.cos(a) * length / n, points[-1][1] + np.sin(a) * length / n))
            heights.append(heights[-1] - drop * length / n)
            if depth < 3 and 0 < i < n - 1 and r.random() < (0.62 if depth < 2 else 0.4):
                side = 1 if (i + depth) % 2 else -1
                grow(points[-1], heights[-1] - 0.01, a + side * r.uniform(0.55, 0.95), length * r.uniform(0.28, 0.5) * (1 - 0.4 * i / n), depth + 1, drop * 1.3)
        lines.extend((*p, *q, h1, h2) for p, q, h1, h2 in zip(points[:-1], points[1:], heights[:-1], heights[1:]))

    grow((0, -0.1), 3.2, np.pi / 2 + 0.1, 2.6, 0, 0.55)
    for s in (1, -1):
        way = spline([(s * x, y) for x, y in ((0, -0.1), (0.3, 0.35), (0.62, 0.7), (0.98, 0.86), (1.2, 1.2), (1.36, 1.75), (1.62, 2.3), (2.1, 2.62), (2.7, 2.95))], 6, False)
        h = np.interp(np.linspace(0, 1, len(way)), np.linspace(0, 1, 9), [3.2, 2.9, 2.6, 2.35, 2.1, 1.75, 1.3, 1.0, 0.7])
        lines.extend((*p, *q, h1, h2) for p, q, h1, h2 in zip(way[:-1], way[1:], h[:-1], h[1:]))
        for (x, y), top, angle, length in (((0.34, 0.4), 2.92, -0.42, 1.5), ((0.66, 0.74), 2.68, -0.12, 1.9), ((1.0, 0.88), 2.45, -0.02, 1.7), ((1.28, 1.4), 2.1, 0.2, 1.2), ((1.4, 1.85), 1.85, -0.3, 0.9), ((1.9, 2.5), 1.3, 0.1, 0.5)):
            grow((s * x, y), top, np.pi / 2 + s * angle + r.normal(0, 0.08), length * r.uniform(0.85, 1.1), 1, 0.62)
    return lines


def heights(lines, steep=2.1):
    """How far towards us the mountain comes at each point: it falls away from every ridge."""
    size = (W // 2, H // 2)
    small = lambda a: cv2.resize(a.astype(np.float32), size, interpolation=cv2.INTER_AREA)
    x, y = small(X) + small(ridged(90, 70)) * 0.045, small(Y) + small(ridged(90, 80)) * 0.045
    out = np.full(x.shape, -9, np.float32)
    near = np.abs(x) < 3.4
    x, y, top = x[near], y[near], out[near]
    for x1, y1, x2, y2, h1, h2 in lines:
        dx, dy = x2 - x1, y2 - y1
        t = np.clip(((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy + 1e-9), 0, 1)
        top = np.maximum(top, h1 + (h2 - h1) * t - steep * np.hypot(x - x1 - t * dx, y - y1 - t * dy))
    out[near] = top
    return cv2.resize(out, (W, H), interpolation=cv2.INTER_CUBIC)


def moonlit(shade):
    rock, fine = ridged(70, 30), fbm(26, 40, 4, 0.6)
    h = heights(spurs()) + rock * 0.035 + fine * 0.008

    def looks(blur, lx=0.66, ly=-0.5):  # how far a slope looks to the light: high, a little from the right, as on the range
        gy, gx = np.gradient(soft(h, blur) * PX)
        return -(gx * lx + gy * ly) / np.sqrt(1 + gx**2 + gy**2)

    large = looks(5)
    tone = 0.62 * large + 0.38 * looks(1.1)
    near = np.exp(-np.hypot(X * 0.75, Y + 0.1) / 1.3)
    lit = smooth(-0.45, 0.45, tone)
    snow = smooth(0.0, 0.18, 0.62 * tone + 0.05 * fine + 0.07 * rock - 0.15 * (Y - 0.95) + 0.12 * near) * (0.45 + 0.75 * lit) * (0.75 + 1.3 * near)
    colour = np.array([31, 42, 47.0]) + lit[..., None] * np.array([17, 20.5, 22]) + snow[..., None] * np.array([27, 30.5, 29.5])
    colour = cv2.bilateralFilter(np.clip(colour, 0, 255).astype(np.uint8), 7, 9, 4).astype(float)
    # Its summit is a summit, and the moon stands on it: what is beside it is in the dark
    summit = smooth(0, 0.07, 0.15 + 0.8 * (Y + 0.1) + rock * 0.03 - np.abs(X + 0.02))
    alpha = shade * summit * smooth(-0.3, -0.1, Y) * smooth(3.0, 2.2, Y + rock * 0.05)

    x, column = range_places()
    rows = ((Y - RANGE_AT['y'] + lifted(x)) * RANGE_AT['scale'] + RANGE_AT['line']).astype(np.float32)
    side = cv2.remap(RANGE, np.broadcast_to(column, rows.shape).copy(), rows, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)
    k = smooth(1.75, 2.7, np.abs(X))
    beside = np.clip(side[..., 3] / 255, 0, 1) * smooth(3.45, 2.75, Y) * k
    alpha = alpha * (1 - k)
    whole = alpha + beside * (1 - alpha)
    mixed = (colour * alpha[..., None] + np.clip(side[..., :3], 0, 255) * (beside * (1 - alpha))[..., None]) / np.maximum(whole, 1e-3)[..., None]
    return np.where(whole[..., None] > 0.004, mixed, NIGHT), whole


# ---------- The end, for where nothing is drawn ----------


def crescent():
    face = np.asarray(Image.open(GIVEN / 'moon-face.webp').convert('RGBA')).astype(float)
    n = face.shape[0]
    v, u = (np.mgrid[0:n, 0:n] + 0.5 - n / 2) / (0.47 * n)
    a, t = np.pi * MOON['turn'], np.radians(MOON['tilt'])
    high = u * -np.sin(a) * np.cos(t) + v * np.sin(a) * np.sin(t) + np.sqrt(np.clip(1 - u * u - v * v, 0, 1)) * np.cos(a)
    return np.dstack([np.clip(face[..., :3] * 1.1 + 12, 0, 255), face[..., 3] * smooth(0, 0.16, high)])


def stars(w=1920, h=1000, n=2600):
    r = np.random.default_rng(5)
    field = soft(r.normal(size=(h, w)), 90)
    field /= field.std()
    points = np.zeros((h, w))
    while n:
        x, y = r.integers(4, w - 4), r.integers(4, h - 4)
        if r.random() < 1 / (1 + np.exp(-1.6 * field[y, x])):
            points[y, x] += min(1.6, 0.1 + 0.16 * r.pareto(1.6))
            n -= 1
    light = np.clip(soft(points, 0.9) * 6 + soft(np.where(points > 0.55, points, 0), 1.8) * 9, 0, 1)
    return np.dstack([np.broadcast_to([226, 224, 208], (h, w, 3)), 255 * light])


def save(name, picture, **how):
    image = Image.fromarray(np.clip(np.round(picture), 0, 255).astype(np.uint8))
    image.save(OUT / name, **how)
    print(name, image.size, (OUT / name).stat().st_size // 1024, 'kB')
    return np.asarray(Image.open(OUT / name).convert('RGBA')).astype(float)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--look')
    look = parser.parse_args().look
    drawn = him()
    dark = ragged(drawn)
    # By moonlight the sky between his arms and his body is a flank of the mountain
    whole = drawn.copy()
    for s in (1, -1):
        shape(whole, [(s * x, y) for x, y in ((0.5, 1.2), (0.9, 1.1), (1.3, 1.8), (1.7, 2.5), (1.9, 2.8), (0.5, 2.8))])
    colour, alpha = moonlit(ragged(whole))
    shade = save('him.webp', np.dstack([np.broadcast_to(NIGHT, (H, W, 3)), dark * 255]), quality=40, alpha_quality=70, method=6)
    light = save('moonlit.avif', np.dstack([colour, alpha * 255]), quality=58, speed=3)
    thin = save('crescent.webp', crescent(), quality=84)
    sky = save('stars.webp', stars(), quality=60, alpha_quality=95, method=6)
    if look:
        over = lambda ground, top: ground * (1 - top[..., 3:] / 255) + top[..., :3] * top[..., 3:] / 255
        half = round(4.7 * PX)
        mid = slice(W // 2 - half, W // 2 + half)
        ground = np.broadcast_to(NIGHT, (H, W, 3))

        def with_moon(picture, moon):
            side = round(2 * MOON['r'] * PX / 0.94)
            sheet = Image.fromarray(np.clip(picture, 0, 255).astype(np.uint8))
            disc = Image.fromarray(moon.astype(np.uint8)).resize((side, side), Image.LANCZOS)
            sheet.paste(disc, (round((MOON['x'] - X0) * PX - side / 2), round((MOON['y'] - Y0) * PX - side / 2)), disc)
            return np.asarray(sheet)[:, mid]

        face = np.asarray(Image.open(GIVEN / 'moon-face.webp').convert('RGBA'))
        starry = cv2.resize(sky, (W, round(1000 * W / 1920)))[:H]
        both_moments = np.vstack([with_moon(over(ground, light), face), with_moon(over(over(ground, starry), shade), thin)])
        Image.fromarray(both_moments).resize((1400, round(1400 * 2 * H / (2 * half))), Image.LANCZOS).save(look, quality=92)
