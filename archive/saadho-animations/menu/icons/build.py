#!/usr/bin/env python3
"""Builds the Saadho bottom-bar icons as brush strokes.

Each icon is a few centre lines with a weight profile (fuller in the middle, round
ends, a touch heavier where the brush lands), turned into filled outlines, plus
the drop from the logo's mark. The waves and the drop come from the logo, so the
set reads as the same hand as the wordmark.

Run:  python3 menu/icons/build.py
Writes menu/icons/<name>.svg and refreshes the inline copies between
<!--icon:name--> and <!--/icon:name--> markers in the menu pages.
"""
import math, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools"))
import brush
from brush import fmt, cubic, chain, wave, arc, drop

HERE = os.path.dirname(os.path.abspath(__file__))
PAGES = [os.path.join(HERE, "..", p) for p in ("demo.html", "index.html")]
W = 2.15          # main stroke weight, in the 28 × 28 grid

def stroke(pts, w=W, **kw): return brush.stroke(pts, w, **kw)
def ring(cx, cy, r, w=W, **kw): return brush.ring(cx, cy, r, w, **kw)

# ── Icons (28 × 28) ─────────────────────────────────────────────────────────
def mirror(pts): return [(28 - x, y) for x, y in pts]

def area(pts):
    # A filled shape inside the strokes: what the ink soaks into when the tab is pressed.
    # It sits in the same group as its strokes, so it moves with the icon's animation.
    return ("i-fill", "M" + "L".join(fmt(x) + " " + fmt(y) for x, y in pts) + "Z")

def cut(d):
    # A stroke that turns to light once its icon is filled (the book's spine, the hall's lamp):
    # the CSS gives it the colour behind the icon (--fill-cut); the filled file cuts it out.
    return ("i-cut", d)

def satsang():
    # The sun rising over the water, with three rays.
    cy = 17.2
    rays = []
    for a, r0, r1 in ((-90, 7.7, 9.9), (-143, 7.6, 9.6), (-37, 7.6, 9.6)):
        rays.append(stroke([(14 + r*math.cos(math.radians(a)), cy + r*math.sin(math.radians(a))) for r in (r0, (r0+r1)/2, r1)],
                           w=1.85, ends=.8, lean=-.1))
    return [("i-rays", rays),
            ("i-sun", [area(arc(14, cy, 5.3, 180, 360)), stroke(arc(14, cy, 5.3, 180, 360), ends=.55, lean=0)]),
            ("i-base", [stroke(wave(14, 21.6, 20.5, 1.5))])]

def wisdom():
    # An open book whose top edge is the logo's wave, with the drop above it as a flame.
    left = chain(((14, 13.4), (12.4, 11.7), (9.8, 10.9), (7.6, 10.9)),
                 ((7.6, 10.9), (6.4, 10.9), (5.7, 11.5), (5.7, 12.8)),
                 ((5.7, 12.8), (5.7, 15.2), (5.7, 17.4), (5.7, 19.3)),
                 ((5.7, 19.3), (5.7, 20.3), (6.3, 20.7), (7.5, 20.7)),
                 ((7.5, 20.7), (9.9, 20.7), (12.3, 21.3), (14, 22.6)))
    page = left + [(14, 18)]
    return [("i-flame", [drop(14, 6.9, 4.6, 8)]),
            ("i-book", [area(page), area(mirror(page)), stroke(left, w=2.05, ends=.62), stroke(mirror(left), w=2.05, ends=.62),
                        cut(stroke([(14, 14.6), (14, 18), (14, 21.4)], w=1.6, ends=.75, lean=0))])]

def sadhana():
    # A lotus drawn in pairs of strokes that meet at the petal tips, on a small wave.
    c_left = cubic((14, 19.6), (10.4, 17.2), (10.2, 10.4), (14, 5.6))
    s_out = cubic((12.6, 20.4), (8.2, 20.3), (5.2, 16.6), (4.6, 11.4))
    s_in = cubic((4.6, 11.4), (7.5, 12.2), (9.7, 13.5), (11.1, 15.1))
    petal_c = c_left + list(reversed(mirror(c_left)))
    petal_l = s_out + s_in[1:] + [(12.4, 18.2)]
    return [("i-petal-c", [area(petal_c), stroke(c_left, ends=.5, lean=.25), stroke(mirror(c_left), ends=.5, lean=.25)]),
            ("i-petal-l", [area(petal_l), stroke(s_out, ends=.5, lean=.25), stroke(s_in, w=1.85, ends=.55, lean=-.2)]),
            ("i-petal-r", [area(mirror(petal_l)), stroke(mirror(s_out), ends=.5, lean=.25), stroke(mirror(s_in), w=1.85, ends=.55, lean=-.2)]),
            ("i-base", [stroke(wave(14, 23.1, 13, .9), w=1.95)])]

def home():
    # The ashram, the site's home: a round hall under a wide, low roof, the small cap above it
    # with a band of air between (the clerestory, which shows as light once filled), and the
    # logo's drop as the lamp in its door.
    slope = cubic((3.9, 15.3), (6.0, 14.6), (8.8, 13.1), (11.0, 11.4))
    cap = chain(((10.1, 10.0), (11.6, 8.8), (13.1, 6.8), (14, 5.6)), ((14, 5.6), (14.9, 6.8), (16.4, 8.8), (17.9, 10.0)))
    wall = chain(((6.7, 16.5), (6.7, 18.1), (6.7, 20.0), (7.2, 21.4)), ((7.2, 21.4), (9.2, 22.4), (11.2, 22.6), (14, 22.6)))
    hall = wall + list(reversed(mirror(wall)))[1:]   # the base dips in front: a round hall seen from a little above
    body = slope + [(14, 11.5)] + list(reversed(mirror(slope))) + [(21.3, 15.6)] + list(reversed(hall)) + [(6.7, 15.6)]
    return [("i-cap", [area(cap), stroke(cap, w=2.05, ends=.6, lean=.1)]),
            ("i-hall", [area(body), stroke(slope, ends=.6, lean=.2), stroke(mirror(slope), ends=.6, lean=.2),
                        stroke(hall, w=2.0, ends=.62)]),
            ("i-lamp", [cut(drop(14, 19.1, 4.8, 4))])]

def turn(pts, deg, cx, cy, dx=0):
    # Lean a drawing by deg about (cx, cy), shifted dx to keep it optically centred.
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return [(cx + dx + (x - cx)*c - (y - cy)*s, cy + (x - cx)*s + (y - cy)*c) for x, y in pts]

def namo():
    # Palms joined in salutation, leaning a little as in a bow. Each hand's outer edge steps in
    # where the little finger ends, the thumbs rise side by side to the seam between the palms,
    # and the forearms open below. The seam turns to light once the icon is filled.
    hand = chain(((14, 4.9), (12.9, 5.5), (11.9, 7.1), (11.7, 9.0)),
                 ((11.7, 9.0), (11.1, 9.0), (10.4, 9.7), (10.3, 11.3)),
                 ((10.3, 11.3), (10.2, 13.9), (10.6, 15.8), (12.2, 17.5)))
    thumb = cubic((12.35, 17.2), (12.35, 15.9), (12.9, 14.4), (14, 13.8))
    arm = cubic((12.5, 18.5), (11.0, 19.6), (9.0, 21.0), (7.0, 22.2))
    bow = lambda pts: turn(pts, -10, 14, 17, -.8)
    def palm(side):   # side: list (the left hand) or mirror (the right)
        return [area(bow(side(hand + [(14, 17.6)]))), stroke(bow(side(hand)), ends=.5, lean=.25),
                stroke(bow(side(thumb)), w=1.6, ends=.7, lean=.1)]
    # The forearms are their own group, so the hands can open and close at the wrists
    # (the CSS turns the palms about where they meet: bow((14, 17.6)) ≈ (13.3, 17.6)).
    return [("i-arms", [stroke(bow(side(arm)), w=2.05, ends=.6, lean=-.15) for side in (list, mirror)]),
            ("i-palm-l", palm(list)), ("i-palm-r", palm(mirror)),
            ("i-seam", [cut(stroke(bow([(14, 7.6), (14, 10.05), (14, 12.5)]), w=1.45, ends=.75, lean=0))])]

def you():
    # Head and shoulders.
    body = chain(((6.2, 22.9), (6.2, 18.6), (9.6, 16), (14, 16)),
                 ((14, 16), (18.4, 16), (21.8, 18.6), (21.8, 22.9)))
    return [("i-head", [area(arc(14, 9.4, 3.75, 0, 360, n=48)), ring(14, 9.4, 3.75)]),
            ("i-body", [area(body), stroke(body, ends=.62)])]

def menu():
    # The two waves of the mark; saadho-menu.js redraws these when it animates them.
    return [("i-waves", [stroke(wave(14, 10.2, 15.5, 1.4), w=2.15), stroke(wave(14, 17.3, 22, 1.75), w=2.35)])]

ICONS = {"satsang": satsang, "wisdom": wisdom, "sadhana": sadhana, "home": home, "namo": namo, "you": you, "menu": menu}

def svg(name, inline=False, filled=False):
    # Inline copies carry the fills and cuts as classes, which the CSS shows when the tab is
    # pressed. The files: <name>.svg is the line icon, <name>-filled.svg the pressed one.
    icon = ICONS[name]()
    def path(d):
        if not isinstance(d, tuple): return f'<path d="{d}"/>'
        kind, d = d
        if inline: return f'<path class="{kind}" d="{d}"/>'
        if kind == "i-cut": return "" if filled else f'<path d="{d}"/>'
        return f'<path d="{d}"/>' if filled else ""
    groups = "".join(f'<g class="{cls}">' + "".join(path(d) for d in paths) + "</g>" for cls, paths in icon)
    cuts = [d[1] for _, paths in icon for d in paths if isinstance(d, tuple) and d[0] == "i-cut"]
    if filled and cuts:   # the filled file has no colour behind it to borrow, so its cuts are holes
        groups = ('<mask id="cut"><rect width="28" height="28" fill="#fff"/>' + "".join(f'<path d="{d}"/>' for d in cuts) +
                  f'</mask><g mask="url(#cut)">{groups}</g>')
    head = '<svg class="tab-icon" viewBox="0 0 28 28" aria-hidden="true" focusable="false">' if inline else \
           '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28" width="28" height="28" fill="currentColor">'
    return head + groups + "</svg>"

if __name__ == "__main__":
    for name in ICONS:
        with open(os.path.join(HERE, name + ".svg"), "w") as fh: fh.write(svg(name) + "\n")
        if any(isinstance(d, tuple) for _, paths in ICONS[name]() for d in paths):
            with open(os.path.join(HERE, name + "-filled.svg"), "w") as fh: fh.write(svg(name, filled=True) + "\n")
    for page in PAGES:
        if not os.path.exists(page): continue
        src = open(page).read()
        out = re.sub(r"<!--icon:(\w+)-->.*?<!--/icon:\1-->",
                     lambda m: f"<!--icon:{m.group(1)}-->{svg(m.group(1), inline=True)}<!--/icon:{m.group(1)}-->", src, flags=re.S)
        if out != src:
            with open(page, "w") as fh: fh.write(out)
    print("built:", ", ".join(ICONS))
