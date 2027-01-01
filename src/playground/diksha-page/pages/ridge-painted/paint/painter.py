"""
Paints a picture as one paints with a brush: strokes of one flat colour each, laid one over the other, the large ones first. Where a stroke goes, how long it is and which of the
palette's colours it has is found by trying: of a few that could lie here, that one is laid which brings the picture nearest to what is seen (`target`), and none if none does.
So where the sheet is already right it stays bare.
"""
import cv2
import numba
import numpy as np

from brush import LONG, strokes, tooth

W = 1600  # the sheet on which it is tried; drawn larger afterwards


# ---------- Colours as a painter mixes them: OKLab ----------
def lch(L, C, h):
    return np.array([L, C * np.cos(np.radians(h)), C * np.sin(np.radians(h))], np.float32)


M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]])


def from_rgb(rgb):
    v = np.asarray(rgb, np.float64) / 255
    v = np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
    return (np.cbrt(v @ M1.T) @ M2.T).astype(np.float32)


def to_rgb(lab):
    v = (np.asarray(lab, np.float64) @ np.linalg.inv(M2).T) ** 3 @ np.linalg.inv(M1).T
    v = np.clip(v, 0, 1)
    return 255 * np.where(v <= .0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - .055)


def hexa(text):
    return from_rgb([int(text[i:i + 2], 16) for i in (1, 3, 5)])


def soft(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(h, w, across, down, seed, angle=0.0):
    """Slow unevenness, about 0, -1 to 1: its swells `across` long and `down` high, lying along `angle`."""
    r = np.random.default_rng(seed)
    d = int(np.hypot(h, w)) + 8
    n = r.standard_normal((max(4, int(d / down) + 3), max(4, int(d / across) + 3))).astype(np.float32)
    big = cv2.resize(n, (d, d), interpolation=cv2.INTER_CUBIC)
    m = cv2.getRotationMatrix2D((d / 2, d / 2), -angle, 1)
    big = cv2.warpAffine(big, m, (d, d), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    y, x = (d - h) // 2, (d - w) // 2
    return np.clip(big[y:y + h, x:x + w] / 1.6, -1, 1)


# ---------- The brush ----------
SMALL = 128  # the strokes as they are tried


class Brush:
    """The footer's strokes at any length and angle."""

    def __init__(self, path="assets/paintings/footer-painting.svg"):
        self.path = path
        self.all = [s[3] for s in strokes(path)]
        self.high = np.array([m.shape[0] for m in self.all], np.float32) / LONG
        # How wide each is for its length
        self.ratio = np.array([0.94 * LONG / max(1, (m > 127).any(1).sum()) for m in self.all])
        self.tried = np.zeros((len(self.all), SMALL, SMALL), np.uint8)
        for i, m in enumerate(self.all):
            self.tried[i] = cv2.resize(m, (SMALL, SMALL), interpolation=cv2.INTER_AREA) > 127

    def of(self, slim):
        return np.flatnonzero((self.ratio >= slim[0]) & (self.ratio <= slim[1]))

    def mask(self, n, long, angle, flip, scale, width):
        """One stroke on a small sheet of its own, 0 to 255."""
        level = self.all[n]
        if flip & 1:
            level = level[:, ::-1]
        if flip & 2:
            level = level[::-1]
        k = long * scale / LONG
        h, w = level.shape
        c, s = np.cos(np.radians(angle)), np.sin(np.radians(angle))
        a = np.array([[c * k, -s * k * width], [s * k, c * k * width]])
        size = np.abs(a) @ [w, h]
        bw, bh = int(size[0]) + 3, int(size[1]) + 3
        m = np.hstack([a, (np.array([bw / 2, bh / 2]) - a @ [w / 2, h / 2])[:, None]])
        if k < .5:
            level = cv2.GaussianBlur(level, (0, 0), .35 / k)
        return cv2.warpAffine(level, m, (bw, bh), flags=cv2.INTER_LINEAR)


@numba.njit(cache=True, fastmath=True)
def _lay(pts, size, least, tries, turn, widths, shapes, tried, high, target, look, where, keep, painted, wrong, angle, palette, outside, stray, among, seed, out):
    np.random.seed(seed)
    h, w = where.shape
    made = 0
    near = np.zeros(len(palette), np.float32)
    for p in range(len(pts)):
        X, Y = min(w - 1, max(0, int(pts[p, 0]))), min(h - 1, max(0, int(pts[p, 1])))
        if not where[Y, X] or wrong[Y, X] < least or made >= len(out):
            continue
        best = -1e9
        b = (0, 0.0, 0.0, 0, 0.0, 0)
        for _ in range(tries):
            n = shapes[np.random.randint(len(shapes))]
            long = size * 1.12 ** np.random.uniform(-3, 2.5)
            a = angle[Y, X] + np.random.normal(0, turn)
            flip = np.random.randint(4)
            wd = np.random.uniform(widths[0], widths[1])
            c, s = np.cos(np.radians(a)), np.sin(np.radians(a))
            across = long * high[n] * wd
            rx, ry = (abs(c) * long + abs(s) * across) / 2, (abs(s) * long + abs(c) * across) / 2
            x0, x1, y0, y1 = max(0, int(X - rx)), min(w, int(X + rx) + 1), max(0, int(Y - ry)), min(h, int(Y + ry) + 1)
            area = inside = 0
            m0 = m1 = m2 = was = sq = 0.0
            ok = True
            for y in range(y0, y1):
                for x in range(x0, x1):
                    dx, dy = x - X, y - Y
                    u = (dx * c + dy * s) / long + .5
                    v = (-dx * s + dy * c) / across + .5
                    if u < 0 or u >= 1 or v < 0 or v >= 1:
                        continue
                    if flip & 1:
                        u = .999999 - u
                    if flip & 2:
                        v = .999999 - v
                    if not tried[n, int(v * SMALL), int(u * SMALL)]:
                        continue
                    if keep[y, x]:
                        ok = False
                        break
                    area += 1
                    if where[y, x]:
                        inside += 1
                        t0, t1, t2 = target[y, x, 0], target[y, x, 1], target[y, x, 2]
                        m0 += t0
                        m1 += t1
                        m2 += t2
                        sq += t0 * t0 + t1 * t1 + t2 * t2
                        was += (look[y, x, 0] - t0) ** 2 + (look[y, x, 1] - t1) ** 2 + (look[y, x, 2] - t2) ** 2
                if not ok:
                    break
            if not ok or area < 10 or inside < .5 * area:
                continue
            m0 /= inside
            m1 /= inside
            m2 /= inside
            for i in range(len(palette)):
                near[i] = (palette[i, 0] - m0) ** 2 + (palette[i, 1] - m1) ** 2 + (palette[i, 2] - m2) ** 2
            order = np.argsort(near)[:among]
            weight = np.exp(-(near[order] - near[order[0]]) / stray ** 2)
            pick = np.random.random() * weight.sum()
            k = 0
            while k < len(order) - 1 and pick > weight[k]:
                pick -= weight[k]
                k += 1
            col = palette[order[k]]
            will = sq - 2 * inside * (col[0] * m0 + col[1] * m1 + col[2] * m2) + inside * (col[0] ** 2 + col[1] ** 2 + col[2] ** 2)
            worth = (was - will - outside * (area - inside)) / area
            if worth > best:
                best = worth
                b = (n, long, a, flip, wd, order[k])
        if best <= least:
            continue
        n, long, a, flip, wd, k = b
        c, s = np.cos(np.radians(a)), np.sin(np.radians(a))
        across = long * high[n] * wd
        rx, ry = (abs(c) * long + abs(s) * across) / 2, (abs(s) * long + abs(c) * across) / 2
        for y in range(max(0, int(Y - ry)), min(h, int(Y + ry) + 1)):
            for x in range(max(0, int(X - rx)), min(w, int(X + rx) + 1)):
                dx, dy = x - X, y - Y
                u = (dx * c + dy * s) / long + .5
                v = (-dx * s + dy * c) / across + .5
                if u < 0 or u >= 1 or v < 0 or v >= 1:
                    continue
                if flip & 1:
                    u = .999999 - u
                if flip & 2:
                    v = .999999 - v
                if tried[n, int(v * SMALL), int(u * SMALL)]:
                    look[y, x] = palette[k]
                    painted[y, x] = True
        for i, v in enumerate((float(n), long, a, float(flip), wd, float(X), float(Y), float(k))):
            out[made, i] = v
        made += 1
    return made


class Sheet:
    """What is painted: a list of strokes, and how the sheet looks so far."""

    def __init__(self, h, ground, brush, seed=1):
        self.h = h
        self.look = np.tile(np.asarray(ground, np.float32), (h, W, 1))
        self.painted = np.zeros((h, W), bool)
        self.list = []
        self.brush = brush
        self.r = np.random.default_rng(seed)

    def lay(self, target, where, angle, palette, sizes, slim=(2, 6), gain=.0012, tries=6, turn=9, dense=.5, keep=None, outside=.02, stray=.03, width=(.8, 1.15), among=3):
        """
        target   what is seen, OKLab, for each point
        where    the points that are to be painted (bool); a stroke that goes outside pays for it (`outside`, each point)
        angle    the way a stroke lies, degrees, for each point
        palette  the colours on the board
        sizes    how long the strokes are, the longest first
        gain     how much nearer, each point, it must bring the picture
        stray    how freely a colour near to the right one is taken: this is warm beside cool
        keep     points on which nothing may be laid
        """
        palette = np.asarray(palette, np.float32)
        target = np.ascontiguousarray(target, np.float32)
        angle = np.ascontiguousarray(np.broadcast_to(np.asarray(angle, np.float32), where.shape))
        keep = np.zeros_like(where) if keep is None else keep
        shapes = self.brush.of(slim)
        gains = gain if isinstance(gain, (list, tuple)) else [gain] * len(sizes)
        for size, least in zip(sizes, gains):
            step = max(1.5, size * dense * .35)
            ys, xs = np.mgrid[0:self.h:step, 0:W + step:step]
            pts = np.stack([xs.ravel(), ys.ravel()], 1) + self.r.uniform(-.5, .5, (xs.size, 2)) * step
            pts = pts[self.r.permutation(len(pts))]
            wrong = cv2.blur(((self.look - target) ** 2).sum(2) * where, (max(3, int(size * .3)),) * 2).astype(np.float32)
            out = np.zeros((len(pts), 8))
            made = _lay(pts, float(size), float(least), tries, float(turn), np.array(width, np.float64), shapes, self.brush.tried, self.brush.high, target, self.look, where, keep, self.painted, wrong, angle, palette, float(outside), float(stray), among, int(self.r.integers(1 << 30)), out)
            self.list += [(int(n), long, a, int(flip), wd, int(X), int(Y), palette[int(k)]) for n, long, a, flip, wd, X, Y, k in out[:made]]
        return self

    def coat(self, mask, colour):
        """A whole place in one flat colour, with the edge the mask has (float 0 to 1, this sheet's size)."""
        self.list.append(("coat", mask.astype(np.float32), np.asarray(colour, np.float32)))
        self.look[mask > .5] = colour
        self.painted |= mask > .5

    def draw(self, wide, over=2, grain=.1, grounds=()):
        """The picture itself, `wide` points across, RGBA (not painted: transparent). grain: how much of the paper's tooth shows through the colour; on the `grounds`, which
        the page goes on in, none."""
        k = wide * over / W
        hh, ww = round(self.h * k), wide * over
        rgb = np.zeros((hh, ww, 3), np.float32)
        alpha = np.zeros((hh, ww), np.float32)

        def put(mask, colour, l, t):
            h, w = mask.shape
            x0, y0, x1, y1 = max(0, l), max(0, t), min(ww, l + w), min(hh, t + h)
            if x0 >= x1 or y0 >= y1:
                return
            m = mask[y0 - t:y1 - t, x0 - l:x1 - l]
            a = alpha[y0:y1, x0:x1]
            c = rgb[y0:y1, x0:x1]
            out = m + a * (1 - m)
            c[:] = np.where(out[..., None] > 0, (colour * m[..., None] + c * (a * (1 - m))[..., None]) / np.maximum(out, 1e-6)[..., None], 0)
            a[:] = out

        for s in self.list:
            if s[0] == "coat":
                m = cv2.resize(s[1], (ww, hh), interpolation=cv2.INTER_CUBIC)
                put(np.clip((m - .5) * 2.2 * k + .5, 0, 1), to_rgb(s[2]).astype(np.float32), 0, 0)
                continue
            n, long, a, flip, wd, X, Y, colour = s
            m = self.brush.mask(n, long, a, flip, k, wd).astype(np.float32) / 255
            m = np.clip((m - .43) * 3 + .5, 0, 1)
            bh, bw = m.shape
            put(m, to_rgb(colour).astype(np.float32), round((X + .5) * k - bw / 2), round((Y + .5) * k - bh / 2))
        if grain:
            t = tooth(self.brush.path, k * W / 3600)
            t = np.tile(t, (hh // t.shape[0] + 1, ww // t.shape[1] + 1))[:hh, :ww]
            for g in grounds:
                t *= np.abs(rgb - to_rgb(g)).max(2) > 2.5
            light = rgb.max(2) / 255
            rgb += (to_rgb(hexa("#fef2dc")) - rgb) * (t * grain * (.3 + .7 * light))[..., None]
        full = np.dstack([rgb * alpha[..., None], alpha * 255])
        full = cv2.resize(full, (wide, round(self.h * wide / W)), interpolation=cv2.INTER_AREA)
        a = full[..., 3:] / 255
        full[..., :3] = np.where(a > 0, full[..., :3] / np.maximum(a, 1e-6), 0)
        return full
