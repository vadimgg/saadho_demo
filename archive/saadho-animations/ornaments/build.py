#!/usr/bin/env python3
"""Builds the Saadho ornaments: the small marks between and around words, drawn with
the logo's brush (tools/brush.py), so a sign-off or a divider is the same hand as the
logo, the arrows and the bottom bar, never a hairline.

  rule-s, rule-m, rule-l  a calm sign-off: the logo's lower wave drawn out long and
                          nearly flat, landing a touch heavier and lifting off thin at both
                          ends. Three lengths, each drawn for its size, since stretching one
                          would stretch its tapers too
  rule-left, rule-right   the two halves of a divider around an emblem: each lands heavy
                          beside the emblem and lifts off away from it, so the pair and the
                          emblem read as one gesture
  dot                     one dab of the brush, nearly round, for list markers and separators
  drop                    the logo's drop, small, as a marker
  flame                   the emblems' flame, small, as a marker (gold, as in the emblems)
  tripundra               Shiva's three bands of ash and the bindu, over a title or a poem:
                          three of the rules' strokes stacked evenly, the middle one longest,
                          and a dab of the brush on its dip, put down last
  bead                    one rudraksha bead, a dab a little fuller than the dot with its
                          threading hole left empty: strung between rule-left and rule-right
                          as a divider, or down a line as a mala

Each is drawn at its real size (1 unit = 1px at 1×). Ink is currentColor; the flame is
gold (o-gold), as the emblems' flames are. Every drawing is one group (o-ink or o-gold),
so a page can paint it on: data-draw says which way the brush went (start: from the left,
end: from the right, dab: put down in one touch). A dab among strokes (o-dab, the
tripundra's bindu) is put down once the strokes are on.

Run:  python3 ornaments/build.py
Writes ornaments/svg/<name>.svg (static, currentColor) and refreshes the inline copies
between <!--ornament:name--> and <!--/ornament:name--> markers in ornaments/index.html
(scripts/sync-ornaments.mjs in the app reads those), and what they are compared with
there: the arrow, the logo's mark and an emblem (<!--ref:name-->).
"""
import importlib.util, math, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import brush
from brush import fmt, wave, drop, flame, polyline

GOLD = "var(--ornament-gold, #C48A3A)"

# ── The rules ───────────────────────────────────────────────────────────────
def rule_profile(tip, lean):
    # Fuller in the middle and lifting off thin at both ends, with a long, even taper (the
    # usual swell is too blunt for a stroke this long): the brush lands a touch heavier at
    # the start (lean), as the logo's waves do.
    def p(t):
        u = 2*t - 1
        return (tip + (1 - tip) * (1 - abs(u)**2.2)**.6) * (1 - lean*u)
    return p

def rule(length, height, weight, sag):
    # The logo's lower wave, long and low: it dips by `sag` over its whole length, so it
    # lies like a settled line, not a smile.
    pad = weight * .5
    pts = wave(length / 2, height / 2, length - 2*pad, sag, n=64)
    return [("o-ink", [brush.stroke(pts, weight, profile=rule_profile(.28, .15))])], "start"

def half_profile(t):
    # Lands heavy beside the emblem, swells for a moment, then lifts off thin.
    land = .8 + .2*math.sin(min(t / .16, 1) * math.pi / 2)
    lift = 1 - .82 * max(0.0, (t - .16) / .84)**1.25
    return land * lift

def rule_half(side, length=56, height=8, weight=2.5, sag=1.6):
    # One half of the logo's wave, from its dip (beside the emblem) out to its raised end.
    # `sag` is the dip of the whole wave the two halves make, so each half rises by half of it.
    pad = weight * .5
    span = length - 2*pad
    pts = [(x, y) for x, y in wave(pad, height / 2 + sag / 4, 2*span, sag, n=128) if x >= pad - 1e-9]
    if side == "left":
        pts = [(length - x, y) for x, y in pts]
    return [("o-ink", [brush.stroke(pts, weight, profile=half_profile)])], ("end" if side == "left" else "start")

# ── The markers ─────────────────────────────────────────────────────────────
def dab(cx, cy, r):
    # One touch of the brush: a touch wider than tall and fuller where it pressed (lower
    # right), its edge a little uneven, as ink spreads on paper.
    pts = []
    for k in range(48):
        a = 2*math.pi*k/48
        rr = r * (1 + .05*math.cos(2*(a - .35)) + .025*math.cos(3*a + 1.1) + .012*math.cos(5*a + .4))
        pts.append((cx + rr*math.cos(a) * 1.04, cy + rr*math.sin(a) * .97))
    return polyline(pts) + "Z"

def dot(size=8, r=2.55):
    # One dab, nearly round.
    return [("o-ink", [dab(size / 2, size / 2, r)])], "dab"

def drop_mark():
    # The logo's drop, upright enough to stand as a marker, as on the bottom bar's book.
    return [("o-ink", [drop(5, 6, 9, 8)])], "dab"

def flame_mark():
    # The emblems' flame, small: its core is cut out, so it reads on any colour.
    return [("o-gold", [flame(5, 12.6, 11.4, 5.6, lean=.5, core=.4)])], "dab"

# ── Shiva's marks ───────────────────────────────────────────────────────────
def tripundra(length=72, height=22, weight=3, pitch=7, sag=2.1, bindu=3.7):
    # Shiva's three bands of ash, as drawn across a forehead: three of the rules' strokes,
    # dipping a little more than a rule, as the logo's waves do, stacked evenly. The hand
    # is not a ruler: the middle band is the longest and a touch fuller (the middle finger),
    # the others sit in from it, each off-centre its own way. Heavier than a rule, so the
    # bands stay ink, not hairlines, at 48px. The bindu sits on the middle band's dip, well
    # wider than the band so it reads as a dab, not a knot; it is put down last (o-dab).
    cx, cy = length / 2, height / 2
    pad = weight * .5
    bands = []
    for k, (inset, shift, w) in enumerate(((4.5, -.6, .93), (0, 0, 1.05), (3, .8, .97))):
        span = length - 2*pad - 2*inset
        bands.append(brush.stroke(wave(cx + shift, cy + (k - 1)*pitch, span, sag, n=64), weight * w,
                                  profile=rule_profile(.28, .15)))
    return [("o-ink", bands + [(dab(cx, cy + sag / 2, bindu), "o-dab")])], "start"

def bead(size=10, r=3.8):
    # One rudraksha bead: a dab a little fuller than the dot, its edge gathered by the bead's
    # five faces into a pebble, not a circle, and fuller where the brush pressed (lower
    # right). Its threading hole is left empty, seen at a slant as the bead turns to the
    # light, so it reads as a bead on any colour, never a dot with a highlight drawn on.
    c, edge, hole = size / 2, [], []
    for k in range(64):
        a = 2*math.pi*k/64
        rr = r * (1 + .025*math.cos(5*a + .5) + .04*math.cos(2*(a - .35)) + .02*math.cos(3*a + 1.1)
                  + .01*math.cos(9*a + 2))
        edge.append((c + rr*math.cos(a) * 1.03, c + rr*math.sin(a) * .98))
    tilt = math.radians(-30)
    for k in range(24):   # traced the other way, so the fill leaves it empty
        a = -2*math.pi*k/24
        x, y = math.cos(a), .7*math.sin(a)
        hole.append((c - .45 + x*math.cos(tilt) - y*math.sin(tilt), c - .55 + x*math.sin(tilt) + y*math.cos(tilt)))
    return [("o-ink", [polyline(edge) + "Z" + polyline(hole) + "Z"])], "dab"

ORNAMENTS = {
    "rule-s": (lambda: rule(48, 6, 2.2, .5), "0 0 48 6"),
    "rule-m": (lambda: rule(72, 8, 2.6, .7), "0 0 72 8"),
    "rule-l": (lambda: rule(120, 10, 3.1, 1.0), "0 0 120 10"),
    "rule-left": (lambda: rule_half("left"), "0 0 56 8"),
    "rule-right": (lambda: rule_half("right"), "0 0 56 8"),
    "dot": (dot, "0 0 8 8"),
    "drop": (drop_mark, "0 0 10 12"),
    "flame": (flame_mark, "0 0 10 14"),
    "tripundra": (tripundra, "0 0 72 22"),
    "bead": (bead, "0 0 10 10"),
}

# ── Output ──────────────────────────────────────────────────────────────────
def svg(name, inline=False):
    make, box = ORNAMENTS[name]
    groups, draw = make()
    def path(p):
        # A path is its outline, or (outline, class) for a part painted on its own (o-dab)
        d, cls = (p, None) if isinstance(p, str) else p
        return f'<path class="{cls}" d="{d}"/>' if cls and inline else f'<path d="{d}"/>'
    def g(cls, paths):
        style = f' style="fill:{GOLD}"' if cls == "o-gold" and not inline else ""
        return f'<g class="{cls}"{style}>' + "".join(map(path, paths)) + "</g>"
    body = "".join(g(c, p) for c, p in groups)
    w, h = box.split()[2:]
    if inline:
        return (f'<svg class="ornament ornament--{name}" viewBox="{box}" width="{w}" height="{h}" '
                f'data-draw="{draw}" aria-hidden="true" focusable="false">{body}</svg>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" width="{w}" height="{h}" fill="currentColor">{body}</svg>'

# ── What the preview compares them with ────────────────────────────────────
def load(name, rel):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, "..", rel))
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod

def mark():
    # The logo's mark alone (its two waves and the drop), in currentColor
    paths = re.findall(r'<path d="([^"]+)"', open(os.path.join(HERE, "..", "logo", "saadho-logo.svg")).read())
    return ('<svg class="ref-mark" viewBox="138 26 78 41" aria-hidden="true">' +
            "".join(f'<path d="{paths[i]}"/>' for i in (2, 3, 5)) + "</svg>")

REFS = {
    "arrow": lambda: load("buttons", "buttons/build.py").svg("arrow", inline=True),
    "mark": mark,
    "emblem": lambda: load("emblems", "emblems/make_emblems.py").static_svg("gyan"),
}

if __name__ == "__main__":
    os.makedirs(os.path.join(HERE, "svg"), exist_ok=True)
    for name in ORNAMENTS:
        with open(os.path.join(HERE, "svg", name + ".svg"), "w") as fh: fh.write(svg(name) + "\n")
    page = os.path.join(HERE, "index.html")
    if os.path.exists(page):
        src = open(page).read()
        out = re.sub(r"<!--ornament:([\w-]+)-->.*?<!--/ornament:\1-->",
                     lambda m: f"<!--ornament:{m.group(1)}-->{svg(m.group(1), inline=True)}<!--/ornament:{m.group(1)}-->", src, flags=re.S)
        out = re.sub(r"<!--ref:(\w+)-->.*?<!--/ref:\1-->",
                     lambda m: f"<!--ref:{m.group(1)}-->{REFS[m.group(1)]()}<!--/ref:{m.group(1)}-->", out, flags=re.S)
        if out != src:
            with open(page, "w") as fh: fh.write(out)
    print("built:", ", ".join(ORNAMENTS))
