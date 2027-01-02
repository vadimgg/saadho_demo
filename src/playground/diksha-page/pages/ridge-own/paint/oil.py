"""
A brush with hair in it. A stroke is a path; along it go many hairs, each with a tone of its own and a little less paint at every step. What lies there already is wet: a hair takes some of it along,
so that colours run into one another where strokes cross. Where a hair has almost no paint left it only touches the highest points of the cloth. Paint has thickness, and light falls on it from the upper left.

Everything is counted in points of the sheet; colours are OKLab.
"""
import cv2
import numba
import numpy as np

M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]])


def lch(L, C, h):
    return np.array([L, C * np.cos(np.radians(h)), C * np.sin(np.radians(h))], np.float32)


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
    """Slow unevenness, about -1 to 1: its swells `across` long and `down` high, lying along `angle` (degrees)."""
    r = np.random.default_rng(seed)
    d = int(np.hypot(h, w)) + 8
    n = r.standard_normal((max(4, int(d / down) + 3), max(4, int(d / across) + 3))).astype(np.float32)
    big = cv2.resize(n, (d, d), interpolation=cv2.INTER_CUBIC)
    big = cv2.warpAffine(big, cv2.getRotationMatrix2D((d / 2, d / 2), -angle, 1), (d, d), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    y, x = (d - h) // 2, (d - w) // 2
    return np.clip(big[y:y + h, x:x + w] / 1.6, -1, 1)


def cloth(h, w, scale, seed=3):
    """The tooth of the ground, 0 to 1: a coarse weave, worn, with slubs."""
    r = np.random.default_rng(seed)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    wob = noise(h, w, 60 * scale, 60 * scale, seed) * 1.6 * scale
    p = 3.1 * scale
    weave = np.sin((x + wob) * 2 * np.pi / p) * np.sin((y - wob) * 2 * np.pi / p)
    grain = cv2.GaussianBlur(r.standard_normal((h, w)).astype(np.float32), (0, 0), .9 * scale) * 1.8 * scale
    t = .5 + .22 * weave + .26 * grain + .1 * noise(h, w, 16 * scale, 5 * scale, seed + 1)
    return np.clip(t, 0, 1).astype(np.float32)


@numba.njit(cache=True, fastmath=True)
def _stroke(look, thick, when, tooth, px, py, n, width, colour, seed, load, wet, spread, body, cover, t0, t1, keep, hue, taper):
    """Lays one stroke along n points, half a point apart. load: how long the paint lasts (1: to the end); wet: how much is taken along; cover: how much it hides; when: gets the time of the last that covered"""
    np.random.seed(seed)
    h, w = thick.shape
    hairs = max(3, int(width * 1.15))
    off = np.empty(hairs)
    c = np.empty((hairs, 3))
    has = np.empty(hairs)
    rise = np.empty(hairs)
    late = np.empty(hairs)
    lag = np.empty(hairs)  # no two hairs come to a place at once, and the outer ones come last
    a1, a2 = np.random.uniform(0, 6.28), np.random.uniform(0, 6.28)
    tip = np.random.uniform(-.3, .3)
    for i in range(hairs):
        u = (i + np.random.uniform(.1, .9)) / hairs * 2 - 1
        off[i] = u
        streak = .6 * np.sin(u * 5 + a1) + .4 * np.sin(u * 13 + a2)
        d = spread * (.55 * streak + .5 * np.random.normal())
        c[i, 0] = colour[0] + d
        c[i, 1] = colour[1] + hue * (np.random.normal() * .5 + .5 * np.sin(u * 4 + a2))
        c[i, 2] = colour[2] + hue * (np.random.normal() * .5 + .5 * np.sin(u * 3 + a1))
        has[i] = load * (1 - .35 * u * u) * np.random.uniform(.72, 1.25)
        rise[i] = body * (.5 + .5 * np.random.random() + .35 * streak + (.5 if abs(u) > .8 else 0))
        late[i] = max(0., (.1 * abs(u) ** 2 + np.random.uniform(0, .05) + tip * u * .06)) * taper
        lag[i] = (t1 - t0) * (.5 * u * u + .25 * streak + .35 * np.random.random())
    for k in range(n):
        s = k / max(1, n - 1)
        k0, k1 = max(0, k - 2), min(n - 1, k + 2)
        dx, dy = px[k1] - px[k0], py[k1] - py[k0]
        d = (dx * dx + dy * dy) ** .5 + 1e-6
        nx, ny = -dy / d, dx / d
        press = min(1., (s + .03) / .16) ** .5 * min(1., (1.03 - s) / .22) ** .5
        wide = width * .5 * (taper * press + (1 - taper) * (.82 + .18 * press))
        for i in range(hairs):
            if s < late[i]:
                continue
            left = has[i] - s
            X, Y = px[k] + nx * off[i] * wide, py[k] + ny * off[i] * wide
            x0, y0 = int(np.floor(X)), int(np.floor(Y))
            if x0 < 0 or y0 < 0 or x0 >= w - 1 or y0 >= h - 1:
                continue
            # Little paint: only the cloth's high points take it
            full = (left + .12) / .3
            if full < 1:
                full = max(0., full)
                m = (tooth[y0, x0] - (1 - full)) * 4
                if m <= 0:
                    continue
                full = min(1., m) * (.35 + .65 * full)
            a = cover * min(1., full) * (1 - .45 * abs(off[i]) ** 6)
            if wet > 0:
                for q in range(3):
                    c[i, q] += (look[y0, x0, q] - c[i, q]) * wet * .05
            fx, fy = X - x0, Y - y0
            for j in range(2):
                for l in range(2):
                    b = a * (fy if j else 1 - fy) * (fx if l else 1 - fx) * 1.1
                    if keep[y0 + j, x0 + l] < 1:
                        b *= keep[y0 + j, x0 + l]
                    if b <= .004:
                        continue
                    b = min(1., b)
                    yy, xx = y0 + j, x0 + l
                    for q in range(3):
                        look[yy, xx, q] += (c[i, q] - look[yy, xx, q]) * b
                    thick[yy, xx] += (rise[i] * (.6 + .4 * min(1., left * 2 + .2)) - thick[yy, xx]) * b
                    when[yy, xx, 0] += (t0 + (t1 - t0) * s + lag[i] - when[yy, xx, 0]) * min(1., b * 1.5)
                    when[yy, xx, 1] = 1 - (1 - when[yy, xx, 1]) * (1 - b)


@numba.njit(cache=True, fastmath=True)
def _path(px, py, x, y, long, angle, target, stray, bend, back, where, rest):
    """Follows `angle` (radians) from x, y, half a point a step; stops where what is to be seen is no longer like where it began. Returns how many steps"""
    h, w = angle.shape
    n = int(long * 2)
    X, Y = int(x), int(y)
    c0, c1, c2 = target[Y, X, 0], target[Y, X, 1], target[Y, X, 2]
    a = angle[Y, X] + bend + (np.pi if back else 0)
    made = 0
    for k in range(n):
        X, Y = int(x), int(y)
        if X < 0 or Y < 0 or X >= w or Y >= h:
            break
        if k > rest * 2 and ((target[Y, X, 0] - c0) ** 2 + (target[Y, X, 1] - c1) ** 2 + (target[Y, X, 2] - c2) ** 2 > stray * stray or not where[Y, X]):
            break
        px[k], py[k] = x, y
        made = k + 1
        to = angle[Y, X] + bend + (np.pi if back else 0)
        turn = (to - a + np.pi) % (2 * np.pi) - np.pi
        if turn > np.pi / 2:
            turn -= np.pi
        elif turn < -np.pi / 2:
            turn += np.pi
        a += turn * .12
        x += np.cos(a) * .5
        y += np.sin(a) * .5
    return made


@numba.njit(cache=True, fastmath=True)
def _layer(look, thick, when, tooth, target, angle, where, keep, pts, width, long, least, stray, jitter, turn, seed, load, wet, spread, body, cover, hue, taper, start, lasts, both):
    np.random.seed(seed)
    h, w = angle.shape
    px, py = np.empty(int(long * 4) + 8), np.empty(int(long * 4) + 8)
    col = np.empty(3)
    made = 0
    r = max(1, int(width * .3))
    for p in range(len(pts)):
        x, y = pts[p, 0], pts[p, 1]
        X, Y = int(x), int(y)
        if X < 0 or Y < 0 or X >= w or Y >= h or not where[Y, X]:
            continue
        # How far from it is the sheet here?
        e = 0.
        m = 0
        for yy in range(max(0, Y - r), min(h, Y + r + 1), max(1, r // 3)):
            for xx in range(max(0, X - r), min(w, X + r + 1), max(1, r // 3)):
                e += ((look[yy, xx, 0] - target[yy, xx, 0]) ** 2 + (look[yy, xx, 1] - target[yy, xx, 1]) ** 2 + (look[yy, xx, 2] - target[yy, xx, 2]) ** 2) ** .5
                m += 1
        if e / m < least:
            continue
        col[0] = target[Y, X, 0] + np.random.normal() * jitter
        col[1] = target[Y, X, 1] + np.random.normal() * jitter * .45
        col[2] = target[Y, X, 2] + np.random.normal() * jitter * .45
        ln = long * np.random.uniform(.55, 1.3)
        wd = width * np.random.uniform(.7, 1.2)
        n = _path(px, py, x, y, ln, angle, target, stray, np.random.normal() * turn, both and np.random.random() < .5, where, width * .8)
        if n < width * 1.2:
            continue
        t0 = start[Y, X]
        _stroke(look, thick, when, tooth, px, py, n, wd, col, np.random.randint(1 << 30), load * np.random.uniform(.75, 1.3), wet, spread, body, cover, t0, t0 + lasts * n / (long * 2), keep, hue, taper)
        made += 1
    return made


class Sheet:
    def __init__(self, h, w, ground, scale=1.0, seed=1):
        """scale: how many points one of the page's is; every length given to `lay` is in the page's."""
        self.h, self.w, self.k = h, w, scale
        self.look = np.tile(np.asarray(ground, np.float32), (h, w, 1))
        self.thick = np.zeros((h, w), np.float32)
        self.when = np.zeros((h, w, 2), np.float32)
        self.tooth = cloth(h, w, scale)
        self.r = np.random.default_rng(seed)
        self.all = np.ones((h, w), bool)
        self.free = np.ones((h, w), np.float32)
        self.none = np.zeros((h, w), np.float32)

    def lay(self, target, angle, width, long, where=None, keep=None, least=.012, stray=.05, jitter=.008, turn=.12, dense=.5, load=1.05, wet=.5, spread=.012, body=1.0, cover=.9, hue=.004, taper=.45, start=None, lasts=0.0, order=None, both=True):
        """One going over with one brush. angle: radians, at each point; keep: 0 where nothing may be laid, 1 where it may; order: laid from its low to its high values (else by chance)"""
        k = self.k
        step = max(1.5, width * k * dense)
        ys, xs = np.mgrid[0:self.h:step, 0:self.w:step]
        pts = np.stack([xs.ravel(), ys.ravel()], 1) + self.r.uniform(-.5, .5, (xs.size, 2)) * step
        pts = np.clip(pts, 0, [self.w - 1, self.h - 1])
        pts = pts[self.r.permutation(len(pts))]
        if order is not None:
            pts = pts[np.argsort(order[pts[:, 1].astype(int), pts[:, 0].astype(int)], kind="stable")]
        f = lambda a, d: d if a is None else a
        return _layer(self.look, self.thick, self.when, self.tooth, np.ascontiguousarray(target, np.float32), np.ascontiguousarray(angle, np.float32), f(where, self.all), np.ascontiguousarray(f(keep, self.free), np.float32), pts,
                      float(width * k), float(long * k), float(least), float(stray), float(jitter), float(turn), int(self.r.integers(1 << 30)), float(load), float(wet), float(spread), float(body), float(cover), float(hue), float(taper),
                      np.ascontiguousarray(f(start, self.none), np.float32), float(lasts), both)

    def stroke(self, points, width, colour, load=1.05, wet=.2, spread=.02, body=1.0, cover=.9, hue=.003, taper=.8, t0=0.0, t1=1.0, keep=None):
        """One stroke along a line of points, in the sheet's own."""
        p = np.asarray(points, np.float64)
        d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        n = int(d[-1] * 2)
        at = np.linspace(0, d[-1], n)
        px, py = np.interp(at, d, p[:, 0]), np.interp(at, d, p[:, 1])
        _stroke(self.look, self.thick, self.when, self.tooth, px, py, n, float(width * self.k), np.asarray(colour, np.float64), int(self.r.integers(1 << 30)), load, wet, spread, body, cover, t0, t1, self.free if keep is None else keep, hue, taper)

    def lit(self, much=.05, shine=.03, where=None):
        """The picture as one sees it, RGB: light from the upper left on the thickness of the paint. where: 0 to 1, how much of it"""
        k = self.k
        g = cv2.GaussianBlur(self.thick, (0, 0), .55 * k) + .22 * cv2.GaussianBlur(self.tooth, (0, 0), .5 * k)
        gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=3, scale=.25 * k), cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3, scale=.25 * k)
        slope = np.clip((gx * .55 + gy * .83), -1, 1)
        if where is not None:
            slope = slope * where
        lab = self.look.copy()
        L = lab[..., 0]
        lab[..., 0] = L + slope * much * (.35 + 1.1 * L) + np.clip(slope - .22, 0, 1) * shine
        return to_rgb(lab)


def sides(picture, n=10):
    """No stroke reaches the very border of a sheet: its last points are taken from beside them"""
    picture[:, :n], picture[:, -n:] = picture[:, 2 * n - 1:n - 1:-1].copy(), picture[:, -n - 1:-2 * n - 1:-1].copy()
    return picture
