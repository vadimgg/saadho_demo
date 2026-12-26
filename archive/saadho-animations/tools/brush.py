"""Brush engine shared by the Saadho icon and emblem builders.

A stroke is a centre line plus a weight profile (fuller in the middle, round ends,
a touch heavier where the brush lands), turned into a filled outline, so shapes
read as the same hand as the logo. Also: the logo's drop, and a flame built on it.
"""
import math, re

N = 40            # samples per stroke

def fmt(n):
    s = f"{n:.2f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s

# ── Centre lines ────────────────────────────────────────────────────────────
def cubic(p0, p1, p2, p3, n=N):
    pts = []
    for k in range(n + 1):
        t = k / n; m = 1 - t
        pts.append((m**3*p0[0] + 3*m*m*t*p1[0] + 3*m*t*t*p2[0] + t**3*p3[0],
                    m**3*p0[1] + 3*m*m*t*p1[1] + 3*m*t*t*p2[1] + t**3*p3[1]))
    return pts

def chain(*segs):
    """Join cubic segments [(p0,p1,p2,p3), …] into one centre line."""
    pts = []
    for i, s in enumerate(segs):
        part = cubic(*s, n=max(8, N // len(segs)))
        pts += part if i == 0 else part[1:]
    return pts

def wave(cx, cy, length, sag, n=N):
    """The logo's wave: dips in the middle, flattens at the ends (same curve as the menu icon)."""
    h = length / 2
    return [(cx + u * h, cy + sag * ((1 - u*u)**2 - .5)) for u in (-1 + 2*k/n for k in range(n + 1))]

def arc(cx, cy, r, a0, a1, n=N):
    return [(cx + r*math.cos(math.radians(a)), cy + r*math.sin(math.radians(a)))
            for a in (a0 + (a1 - a0)*k/n for k in range(n + 1))]

# ── Brush outline ───────────────────────────────────────────────────────────
def normals(pts, closed=False):
    out = []
    for i in range(len(pts)):
        if closed:
            a, b = pts[i - 1], pts[(i + 1) % len(pts)]
        else:
            a, b = pts[max(i - 1, 0)], pts[min(i + 1, len(pts) - 1)]
        tx, ty = b[0] - a[0], b[1] - a[1]; l = math.hypot(tx, ty) or 1
        out.append((-ty / l, tx / l))
    return out

def arclen(pts):
    d = [0.0]
    for a, b in zip(pts, pts[1:]): d.append(d[-1] + math.dist(a, b))
    return [x / d[-1] for x in d]

def stroke(pts, w, ends=.64, lean=.09, profile=None):
    """Open brush stroke with round ends. ends: weight at the tips; lean: extra weight at the start.
    profile: a weight along the stroke (t from 0 to 1 → share of w) in place of the usual
    swell, for a stroke that lands heavy and lifts off thin (an ornament's divider)."""
    s, nm = arclen(pts), normals(pts)
    def half(t):
        if profile: return w/2 * profile(t)
        u = 2*t - 1
        return w/2 * (ends + (1 - ends) * math.sqrt(max(0.0, 1 - u*u))) * (1 - lean*u)
    left, right = [], []
    for (x, y), (nx, ny), t in zip(pts, nm, s):
        h = half(t)
        left.append((x - nx*h, y - ny*h)); right.append((x + nx*h, y + ny*h))
    r1, r0 = half(1), half(0)
    p = lambda q: fmt(q[0]) + " " + fmt(q[1])
    return ("M" + "L".join(map(p, left)) + f"A{fmt(r1)} {fmt(r1)} 0 0 1 " + p(right[-1]) +
            "L" + "L".join(map(p, reversed(right[:-1]))) + f"A{fmt(r0)} {fmt(r0)} 0 0 1 " + p(left[0]) + "Z")

def ring(cx, cy, r, w, heavy=225, swell=.16, n=64):
    """A brush circle: slightly heavier on one side, as if drawn in one turn."""
    outer, inner = [], []
    for k in range(n):
        a = 2*math.pi*k/n
        h = w/2 * (1 - swell/2 + swell/2*math.cos(a - math.radians(heavy)))
        outer.append((cx + (r + h)*math.cos(a), cy + (r + h)*math.sin(a)))
        inner.append((cx + (r - h)*math.cos(a), cy + (r - h)*math.sin(a)))
    p = lambda q: fmt(q[0]) + " " + fmt(q[1])
    return "M" + "L".join(map(p, outer)) + "Z" + "M" + "L".join(map(p, reversed(inner))) + "Z"

# The drop from the logo's mark, moved and scaled into the icon grid.
DROP = "M176.35 37.99C173.04 35.39 172.07 31.38 174.23 29.23C176.62 26.83 180.57 28.77 182.25 33.17C184 37.76 180.11 40.94 176.35 37.99Z"
def drop(cx, cy, height, tilt=0):
    k = height / 14.11; a = math.radians(tilt)
    def tr(m):
        x, y = (float(m.group(1)) - 178.03) * k, (float(m.group(2)) - 33.89) * k
        return fmt(cx + x*math.cos(a) - y*math.sin(a)) + " " + fmt(cy + x*math.sin(a) + y*math.cos(a))
    return re.sub(r"(-?\d+\.?\d*) (-?\d+\.?\d*)", tr, DROP)


def polyline(pts):
    """The centre line itself, for masks that paint a stroke on."""
    return "M" + "L".join(fmt(x) + " " + fmt(y) for x, y in pts)

def sine(x0, x1, cy, amp, waves=1.0, phase=0.0, n=N):
    return [(x0 + (x1 - x0) * k / n, cy + amp * math.sin(2 * math.pi * (waves * k / n) + phase)) for k in range(n + 1)]

def flame(cx, by, h, w, lean=0.0, core=.42):
    """A flame standing on (cx, by): round belly, pointed tip leaning by `lean`.
    With `core`, a smaller flame inside is cut out, so the flame reads on any background."""
    d = _flame(cx, by, h, w, lean)
    if core:
        d += _flame(cx, by - w * .2, h * core, w * core * 1.05, lean * core, hole=True)
    return d

def _flame(cx, by, h, w, lean, hole=False):
    r = w / 2; tx, ty = cx + lean, by - h; bc = by - r
    p = lambda x, y: fmt(x) + " " + fmt(y)
    right = (p(tx + w * .1 - lean * .2, ty + h * .3), p(cx + r, bc - r * 1.3), p(cx + r, bc))
    left = (p(cx - r, bc - r * 1.5), p(tx - w * .3 - lean * .1, ty + h * .42), p(tx, ty))
    if not hole:   # tip → right side → round belly → left side → tip
        return ("M" + p(tx, ty) + "C" + " ".join(right) + "A" + fmt(r) + " " + fmt(r) + " 0 0 1 " + p(cx - r, bc) +
                "C" + " ".join(left) + "Z")
    # the same outline traced the other way, so the fill leaves it empty
    return ("M" + p(tx, ty) + "C" + left[1] + " " + left[0] + " " + p(cx - r, bc) +
            "A" + fmt(r) + " " + fmt(r) + " 0 0 0 " + p(cx + r, bc) + "C" + right[1] + " " + right[0] + " " + p(tx, ty) + "Z")
