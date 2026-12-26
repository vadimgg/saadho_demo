#!/usr/bin/env python3
"""Builds the Saadho emblems for the four yogas and the five fires.

All nine are drawn with the logo's brush (tools/brush.py). The five fires each hold
the same flame, set in what kindles it. The four yogas are arrangements of the
logo's mark (the drop and its waves): it shines (Gyan), rises from an open heart
(Bhakti), rests in the middle of ripples (Dhyan), and is carried by moving water (Karma).

Run:  python3 emblems/make_emblems.py
Writes emblems/svg/<name>.svg (static) and refreshes the animated inline copies
between <!--emblem:name--> and <!--/emblem:name--> markers in emblems/index.html.
"""
import math, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
from brush import fmt, cubic, chain, wave, arc, sine, stroke, ring, drop, flame, polyline

W = 2.5           # main stroke weight, in the 64 × 64 grid
GOLD = "var(--emblem-gold, #C8922F)"

class Emblem:
    """Ink strokes are painted on in order; gold parts (flames, drops, rays) light up after."""
    def __init__(self):
        self.ink, self.gold = [], []

    def stroke(self, pts, w=W, alpha=1, **kw):
        self.ink.append((stroke(pts, w, **kw), pts, w, alpha))
        return self

    def arc_ring(self, cx, cy, r, a0, sweep, w=W, **kw):
        return self.stroke(arc(cx, cy, r, a0, a0 + sweep, n=72), w, **kw)

    def lit(self, d, kind="flame", after=0.0):
        self.gold.append((d, kind, after))
        return self

def ink_path(d, alpha):
    return f'<path d="{d}"' + (f' opacity="{fmt(alpha)}"' if alpha < 1 else "") + "/>"

def mx(pts, c=32): return [(2 * c - x, y) for x, y in pts]

# ── The five fires ──────────────────────────────────────────────────────────
def isht():
    # Devotion: the flame of a diya, the lamp offered in aarti.
    e = Emblem()
    bowl = chain(((10.5, 34.6), (14.5, 35.4), (18, 46.6), (32, 47.2)),
                 ((32, 47.2), (46, 46.6), (49.5, 35.4), (53.5, 34.6)))
    e.stroke(bowl, w=2.8, ends=.5)
    e.stroke(cubic((12.5, 35.2), (22, 39.6), (42, 39.6), (51.5, 35.2), n=50), w=2.2, ends=.5, lean=-.1)
    e.stroke(wave(32, 52.6, 13, -1.4), w=2.4, ends=.7)
    return e.lit(flame(32, 36.6, 19, 8.6, lean=1.2))

def guru():
    # Seeing: an eye whose pupil is the flame.
    e = Emblem()
    e.stroke(cubic((8.5, 35), (18.5, 21.5), (45.5, 21.5), (55.5, 35), n=60), w=2.7, ends=.45)
    e.stroke(cubic((10.5, 34.2), (20, 46.5), (44, 46.5), (53.5, 34.2), n=60), w=2.4, ends=.45, lean=-.1)
    for a in (-90, -58, -122):
        r0, r1 = 17, 21
        e.stroke([(32 + r * math.cos(math.radians(a)), 35 + r * math.sin(math.radians(a))) for r in (r0, (r0 + r1) / 2, r1)],
                 w=2.2, ends=.8, lean=-.1)
    return e.lit(flame(32, 42, 15.5, 8.6, lean=.8))

def sadhana():
    # Transformation: the lotus that grows from the mud, the flame as its heart.
    e = Emblem()
    k, dy = 2.15, 2.4
    sc = lambda pts: [(32 + (x - 14) * k, y * k + dy) for x, y in pts]
    out_l = sc(cubic((12.6, 20.4), (8.2, 20.3), (5.2, 16.6), (4.6, 11.4)))
    in_l = sc(cubic((4.6, 11.4), (7.5, 12.2), (9.7, 13.5), (11.3, 15.3)))
    for side in (out_l, mx(out_l)):
        e.stroke(side, w=2.6, ends=.5, lean=.25)
    for side in (in_l, mx(in_l)):
        e.stroke(side, w=2.2, ends=.55, lean=-.2)
    e.stroke(wave(32, 51.5, 30, 2), w=2.4)
    return e.lit(flame(32, 45.5, 24, 10.5, lean=.6, core=.45))

def sangha():
    # What sustains: flames side by side on the same water, keeping each other lit.
    e = Emblem()
    e.stroke(wave(32, 47.5, 42, 2.6), w=2.6)
    e.stroke(wave(32, 53, 24, 1.6), w=2.2)
    e.lit(flame(32, 43.2, 21, 9.2, lean=.6))
    e.lit(flame(19, 45, 13.5, 7, lean=1.6), after=.18)
    return e.lit(flame(45, 45, 13.5, 7, lean=-1.2), after=.3)

def seva():
    # Selfless action: an open hand, palm up, giving the flame away.
    e = Emblem()
    # the underside of hand and fingers, the fingertips curling up, the fingers' top edge, the thumb, the cuff
    e.stroke(chain(((12.5, 45.6), (20, 46.4), (26, 50.2), (34, 50.2)),
                   ((34, 50.2), (43, 50.2), (50.5, 47.4), (55.2, 41.4))), w=2.8, ends=.5)
    e.stroke(cubic((55.2, 41.4), (56.6, 38.6), (56, 36.6), (54.2, 37.6), n=20), w=2.3, ends=.6, lean=.1)
    e.stroke(cubic((53.6, 38.6), (51.6, 42.6), (47.8, 44.4), (43.2, 44.6), n=30), w=2.2, ends=.5, lean=.2)
    e.stroke(cubic((51.6, 45.4), (49.6, 46.9), (47.4, 47.5), (44.6, 47.7), n=20), w=1.8, ends=.55, lean=.2)
    e.stroke(cubic((19.2, 46.4), (20.6, 41.2), (24.4, 37.6), (30.2, 37.4), n=30), w=2.4, ends=.5)
    e.stroke(cubic((11.4, 37.2), (10.4, 40.2), (10.3, 43.4), (10.9, 47), n=24), w=2.4, ends=.6)
    return e.lit(flame(37.6, 46.2, 20, 9, lean=-.6))

# ── The four yogas ──────────────────────────────────────────────────────────
def gyan():
    # Knowledge: the drop shines over the waves, like the sun as understanding dawns.
    e = Emblem()
    e.stroke(wave(32, 43.8, 25, 3), w=2.5)
    e.stroke(wave(32, 50.6, 36, 3.6), w=2.7)
    for i, a in enumerate((-90, -55, -125, -22, -158)):
        r0, r1 = 12.5, 16.5 if i < 3 else 15.5
        pts = [(32 + r * math.cos(math.radians(a)), 33 + r * math.sin(math.radians(a))) for r in (r0, (r0 + r1) / 2, r1)]
        e.lit(stroke(pts, 2.3, ends=.8, lean=-.1), "ray", after=.2 + .07 * i)
    return e.lit(drop(32, 32.4, 11.5, 6), "drop")

def bhakti():
    # Devotion: the heart opens and the drop rises out of it.
    e = Emblem()
    half = chain(((32, 51.5), (25.5, 46), (14, 38.5), (14, 29.8)),
                 ((14, 29.8), (14, 22.6), (23.5, 19.6), (28.8, 26.4)))
    e.stroke(half, w=2.7, ends=.5)
    e.stroke(mx(half), w=2.7, ends=.5, lean=-.05)
    return e.lit(drop(32, 21.5, 8.8, 6), "drop")

def dhyan():
    # Meditation: ripples settle inward to the still drop.
    e = Emblem()
    e.arc_ring(32, 34, 21, -50, 318, w=2.1, ends=.4, alpha=.5)
    e.arc_ring(32, 34, 15.2, 85, 312, w=2.4, ends=.45, alpha=.78)
    e.arc_ring(32, 34, 9.6, 210, 300, w=2.6, ends=.5)
    return e.lit(drop(32, 34, 7.6, 6), "drop")

def karma():
    # Action: what was understood flows on as moving water, the drop carried ahead.
    e = Emblem()
    e.stroke(sine(9, 45, 29.5, 2.6, 1.25, .3, n=60), w=2.5, ends=.5)
    e.stroke(sine(15, 53, 37.5, 2.6, 1.3, -.2, n=60), w=2.7, ends=.5)
    e.stroke(sine(11, 41, 45.5, 2.3, 1.05, .5, n=60), w=2.3, ends=.5)
    return e.lit(drop(52.5, 27.2, 8.2, 28), "drop")

EMBLEMS = {"isht": isht, "guru": guru, "sadhana": sadhana, "sangha": sangha, "seva": seva,
           "gyan": gyan, "bhakti": bhakti, "dhyan": dhyan, "karma": karma}

# ── Output ──────────────────────────────────────────────────────────────────
INK_TIME = 1.25   # seconds to paint all the ink

def static_svg(name):
    e = EMBLEMS[name]()
    ink = "".join(ink_path(d, a) for d, _, _, a in e.ink)
    gold = "".join(f'<path d="{d}" style="fill:{GOLD}"/>' for d, _, _ in e.gold)
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="currentColor">'
            + ink + gold + "</svg>")

def animated_svg(name):
    """Ink is revealed by a mask of its own centre lines (the logo animation's technique)."""
    e = EMBLEMS[name]()
    lens = [sum(math.dist(a, b) for a, b in zip(p, p[1:])) for _, p, _, _ in e.ink]
    total, t, traces = sum(lens), 0.0, []
    for (d, pts, w, _), L in zip(e.ink, lens):
        dur = INK_TIME * .8 * L / total + .12
        traces.append(f'<path class="k" pathLength="1" stroke-width="{fmt(w * 1.9)}" style="--t:{fmt(t)};--d:{fmt(dur)}" d="{polyline(pts)}"/>')
        t += dur * .72
    lit_at = t + .1
    mid = f"em-{name}"
    out = (f'<svg class="emblem" viewBox="0 0 64 64" aria-hidden="true" focusable="false">'
           f'<defs><mask id="{mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">{"".join(traces)}</mask></defs>'
           f'<g class="e-ink" mask="url(#{mid})">' + "".join(ink_path(d, a) for d, _, _, a in e.ink) + "</g>")
    for i, (d, kind, after) in enumerate(e.gold):
        out += f'<path class="e-gold e-{kind}" style="--t:{fmt(lit_at + after)};--n:{i}" d="{d}"/>'
    return out + "</svg>"

if __name__ == "__main__":
    os.makedirs(os.path.join(HERE, "svg"), exist_ok=True)
    for name in EMBLEMS:
        with open(os.path.join(HERE, "svg", name + ".svg"), "w") as fh:
            fh.write(static_svg(name) + "\n")
    page = os.path.join(HERE, "index.html")
    if os.path.exists(page):
        src = open(page).read()
        out = re.sub(r"<!--emblem:(\w+)-->.*?<!--/emblem:\1-->",
                     lambda m: f"<!--emblem:{m.group(1)}-->{animated_svg(m.group(1))}<!--/emblem:{m.group(1)}-->", src, flags=re.S)
        if out != src:
            with open(page, "w") as fh: fh.write(out)
    print("built:", ", ".join(EMBLEMS))
