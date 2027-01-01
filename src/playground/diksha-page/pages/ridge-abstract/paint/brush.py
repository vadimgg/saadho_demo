"""One wide brush on paper with a tooth: what every picture of this page is painted with (range.py, mist.py).

A stroke is a line the brush is drawn along, its loaded side on that line: there the edge is sharp and the pigment pools; towards the other side the brush carries only water, and
the edge is lost. The hairs leave their lanes along the line; where the brush runs dry only the high points of the paper take colour; where it is wet the pigment settles in the low ones.
All lengths are in points of a picture 1600 wide, whatever size it is painted at.
"""
import cv2
import numpy as np

W, H = 1600, 900


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(h, w, size, seed, across=1.0):
    """Soft unevenness, 0 to 1 and about 0.5: `size` is how large its forms are, `across` how many times longer they lie than they are high."""
    gh, gw = max(4, int(h / size) + 3), max(4, int(w / (size * across)) + 3)
    small = np.random.default_rng(seed).random((gh, gw)).astype(np.float32)
    big = cv2.resize(small, (int(gw * size * across) + 1, int(gh * size) + 1), interpolation=cv2.INTER_CUBIC)
    return big[:h, :w]


def line(points, tremble=1.5, seed=1, corners=()):
    """A line through points, drawn by a hand: it goes round all of them softly, and sharply only through those named in `corners` (their places in the list)."""
    p = np.asarray(points, np.float32)
    stops = [0, *corners, len(p) - 1]
    out = []
    for a, b in zip(stops, stops[1:]):
        q = p[a:b + 1]
        for _ in range(4):
            q = np.concatenate([q[:1], np.stack([0.75 * q[:-1] + 0.25 * q[1:], 0.25 * q[:-1] + 0.75 * q[1:]], 1).reshape(-1, 2), q[-1:]])
        out.append(q if b == stops[-1] else q[:-1])
    p = np.concatenate(out)
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    at = np.linspace(0, s[-1], int(s[-1] / 1.5))
    p = np.stack([np.interp(at, s, p[:, n]) for n in (0, 1)], 1)
    rng = np.random.default_rng(seed)
    other = 1 if np.ptp(p[:, 0]) > np.ptp(p[:, 1]) else 0
    for size, much in ((60, 1.0), (20, 0.5), (7, 0.2)):
        knots = rng.normal(0, 1, len(p) // size + 4)
        p[:, other] += tremble * much * np.interp(np.arange(len(p)) / size, np.arange(len(knots)), knots)
    return p


class Sheet:
    def __init__(self, width=1600, high=H, seed=7):
        self.k = width / W
        self.w, self.h = width, round(high * self.k)
        self.rgb = np.zeros((self.h, self.w, 3), np.float32)
        self.a = np.zeros((self.h, self.w), np.float32)
        y, x = np.mgrid[0:self.h, 0:self.w].astype(np.float32)
        self.x, self.y = x / self.k, y / self.k
        k = self.k
        t = 0.5 * noise(self.h, self.w, 1.5 * k, seed) + 0.34 * noise(self.h, self.w, 3.4 * k, seed + 1, 1.2) + 0.16 * noise(self.h, self.w, 9 * k, seed + 2)
        self.tooth = np.clip((t - t.mean()) / (t.std() * 4.4) + 0.5, 0, 1)

    def lay(self, colour, alpha):
        """Colour over what is there; `colour` one, or one for each point."""
        alpha = np.clip(alpha, 0, 1)
        out = alpha + self.a * (1 - alpha)
        c = np.broadcast_to(np.asarray(colour, np.float32), self.rgb.shape)
        m = np.where(out > 1e-5, alpha / np.maximum(out, 1e-5), 0)[..., None]
        self.rgb = self.rgb * (1 - m) + c * m
        self.a = out

    def pull(self, loaded, lost, colour, load=1.0, dry=0.3, fade=1.0, pool=0.2, hairs=30, seed=1, across=False, clip=None, ends=(0.0, 0.3), tide=0.0, grain=0.3):
        """One pull of the brush, from where two lines begin to where they end: `loaded` is the line its full side is drawn along, `lost` the one its wet side goes out at, which
        may lie at either side of it. Both go steadily down the sheet, or from left to right with `across`; the hairs lie between them, and open and close as they do.

        colour: one, or [(share of the way from the loaded side to the lost one, colour), …];  load: pigment, one number or [(share of the way, pigment), …]
        dry: 0 a wet wash, 1 a brush nearly empty;  fade: how soon the colour goes out towards the lost side (0: not at all);  pool: how much gathers at the sharp edge
        ends: over which share of the way the brush comes down, and runs out, each hair at its own place;  tide: how plainly the water has left its rims as it dried
        clip: a mask it stays within, where the sheet was covered"""
        k = self.k
        way, side = (self.x, self.y) if across else (self.y, self.x)
        A, B = (np.asarray(l, np.float32) for l in (loaded, lost))
        if across: A, B = A[:, ::-1], B[:, ::-1]
        w0, w1 = A[0, 1], A[-1, 1]
        a = np.interp(way, A[:, 1], A[:, 0]).astype(np.float32)
        b = np.interp(way, B[:, 1], B[:, 0]).astype(np.float32)
        slope = np.gradient(A[:, 0]) / np.maximum(np.gradient(A[:, 1]), 1e-3)
        lean = np.sqrt(1 + np.interp(way, A[:, 1], cv2.blur(slope.reshape(-1, 1), (1, 15)).ravel()) ** 2)
        d = (side - a) * np.sign(b - a) / lean
        v = (side - a) / np.where(np.abs(b - a) < 1, 1, b - a)
        u = (way - w0) / (w1 - w0)
        # Hairs: lanes across, long along the way, that waver slowly
        lanes = noise(420, 1620, 400 / hairs, seed + 20, 40) * 0.6 + noise(420, 1620, 400 / hairs / 2.7, seed + 21, 120) * 0.25 + noise(420, 1620, 1000 / hairs, seed + 23, 30) * 0.15
        sway = noise(self.h, self.w, 170 * k, seed + 22, 1.4) - 0.5
        q = np.clip(v + sway * 0.05, 0, 1)
        hair = cv2.remap(lanes, np.clip(u * abs(w1 - w0), 0, 1600).astype(np.float32), (q * 400).astype(np.float32), cv2.INTER_LINEAR)
        hair = np.clip((hair - 0.5) * 2.3, -1, 1)
        # Towards an end the hairs draw together into strands, and each has colour for a way of its own
        strand = noise(420, 1620, 620 / hairs, seed + 24, 60) * 0.5 + noise(420, 1620, 210 / hairs, seed + 25, 200) * 0.3 + noise(420, 1620, 2400 / hairs, seed + 26, 60) * 0.2
        strand = cv2.remap(strand, np.clip(u * abs(w1 - w0), 0, 1600).astype(np.float32), (q * 400).astype(np.float32), cv2.INTER_LINEAR)
        strand = np.clip((strand - 0.5) * 2.5, -1, 1)
        pools = noise(self.h, self.w, 130 * k, seed + 30, 1.5) * 0.7 + noise(self.h, self.w, 40 * k, seed + 31, 1.3) * 0.3
        full = np.interp(u, *zip(*load)).astype(np.float32) if isinstance(load, list) else load
        ink = full * np.clip(1 - v * (1 + 0.5 * (pools - 0.5)) - 0.12 * np.clip(v, 0, 1) * (1 - hair), 0, 1) ** fade * (1 + 0.9 * (pools - 0.5)) * (1 + (0.1 + 0.45 * dry) * hair)
        if fade < 0.3: ink *= smooth(1.0, 0.93, v + 0.07 * hair)
        if tide:
            f = noise(self.h, self.w, 170 * k, seed + 40, 2.0) * 0.82 + noise(self.h, self.w, 24 * k, seed + 41, 1.4) * 0.18
            for at in (0.44, 0.62):
                ink *= 1 + tide * (0.5 * smooth(at - 0.01, at + 0.01, f) * np.exp(-np.clip(f - at, 0, None) / 0.07) - 0.1)
        ink += full * pool * np.exp(-np.clip(d, 0, None) / 2.0) * (0.5 + pools)
        # Where it comes down and where it runs out, strand by strand; what is dry takes only the high points
        come, out = ends
        run = np.ones_like(u)
        for share, way_left in ((come, u), (out, 1 - u)):
            if share:
                gone = 1 - np.clip(way_left / share, 0, 1)
                at = gone * 2.5 - 1.25
                run *= smooth(at - 0.3, at + 0.45, strand + (self.tooth - 0.5) * 1.1 * np.clip(gone * 2, 0, 1)) * (1 - gone) ** 0.45
        need = dry * (0.2 + 0.55 * (1 - self.tooth) - 0.3 * hair)
        ink = ink * run * smooth(need - 0.06, need + 0.14, ink * 1.1 + 0.02) * (1 + grain * 1.5 * (0.5 - self.tooth))
        edge = smooth(-0.6, 0.7, d + (self.tooth - 0.5) * (1.2 + 2.6 * dry))
        alpha = (1 - np.exp(-1.9 * np.clip(ink, 0, None))) * edge * (u >= 0) * (u <= 1)
        if clip is not None: alpha = alpha * clip
        if isinstance(colour, list):
            at, cs = zip(*colour)
            q = np.clip(v + (pools - 0.5) * 0.4, 0, 1)
            colour = np.stack([np.interp(q, at, [c[n] for c in cs]) for n in range(3)], -1).astype(np.float32)
        self.lay(colour, alpha)

    def under(self, points, soft=0.7):
        """All that lies under a line drawn from left to right, as a mask."""
        p = np.asarray(points)
        top = np.interp(self.x[0], p[:, 0], p[:, 1])
        return smooth(-soft, soft, self.y - top[None] + (self.tooth - 0.5) * 1.2)

    def picture(self):
        return np.dstack([np.clip(self.rgb, 0, 255), self.a * 255]).round().astype(np.uint8)
