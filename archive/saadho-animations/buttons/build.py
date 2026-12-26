#!/usr/bin/env python3
"""Builds the icons the Saadho buttons use, drawn with the logo's brush.

  arrow  the arrow everywhere (Join on Sunday, the menus' rows, Program Finder): a shaft
         that is the logo's wave and two strokes for the head, kept apart so the head
         can step forward while the shaft reaches after it
  signout  Sign out in the profile card: an arched door on the logo's wave, and the
           arrow walking out of it (on the bottom bar's 28 grid)
  you    the figure in the round "you" button: the bottom bar's You icon, with its
         fill, so the header and the bar are drawn by the same hand
  line   the hairline under a text link, which bends into the logo's lower wave
         (inline only)

Run:  python3 buttons/build.py
Writes buttons/icons/<name>.svg and refreshes the inline copies between
<!--icon:name--> and <!--/icon:name--> markers in buttons/index.html and
header/index.html.
"""
import importlib.util, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "tools"))
import brush
from brush import cubic, chain, wave, arc

# The You icon comes from the bottom bar's builder, so the two never drift apart.
spec = importlib.util.spec_from_file_location("menu_icons", os.path.join(HERE, "..", "menu", "icons", "build.py"))
menu_icons = importlib.util.module_from_spec(spec); spec.loader.exec_module(menu_icons)

PAGES = [os.path.join(HERE, "index.html"), os.path.join(HERE, "..", "header", "index.html")]

def arrow():
    # 18 × 12. The shaft is the logo's wave, landing heavier at the tail and lifting
    # toward the tip; each barb lands heavy and thins into the point, as the bottom
    # bar's strokes do. Shaft and head are kept apart, so the head can step forward
    # while the shaft reaches after it (and in the menus, so the arrow can be drawn on).
    shaft = brush.stroke(wave(8.4, 6.2, 14.2, .9), 1.65, ends=.42, lean=.2)
    upper = brush.stroke(cubic((11.3, 2.0), (13.0, 3.1), (14.6, 4.6), (16.2, 6.05)), 1.6, ends=.46, lean=.3)
    lower = brush.stroke(cubic((11.1, 10.3), (12.9, 9.3), (14.5, 7.6), (16.2, 6.05)), 1.6, ends=.46, lean=.3)
    return [("a-shaft", [shaft]), ("a-head", [upper, lower])]

def signout():
    # 28 × 28, the bottom bar's grid and weight. An arched door (the ashram's) standing on
    # the logo's wave, as the bar's sun and lotus do, open on its right side; the arrow,
    # with its wave shaft, walks out through the opening.
    left, base, top, r, stop = 6.0, 21.2, 10.4, 4.3, 14.2
    jamb = [(left, base - k * (base - top) / 12) for k in range(13)]
    door = jamb + arc(left + r, top, r, 180, 360, n=30)[1:] + [(left + 2*r, top + k * (stop - top) / 5) for k in range(1, 6)]
    sill = wave(10.3, 22.3, 12.6, .7)
    y, x0, x1, head = 17.0, 8.4, 23.6, 3.4
    tip = x1 + .7
    shaft = brush.stroke(wave((x0 + x1) / 2, y + .425, x1 - x0, .85), 2.0, ends=.45, lean=.2)
    upper = brush.stroke(cubic((tip - head*.95, y - head), (tip - head*.5, y - head*.68), (tip - head*.22, y - head*.32), (tip, y)), 1.92, ends=.48, lean=.3)
    lower = brush.stroke(cubic((tip - head, y + head*.98), (tip - head*.52, y + head*.66), (tip - head*.22, y + head*.3), (tip, y)), 1.92, ends=.48, lean=.3)
    return [("so-door", [brush.stroke(door, 2.05, ends=.5, lean=.16), brush.stroke(sill, 1.8, ends=.5, lean=.1)]),
            ("a-shaft", [shaft]), ("a-head", [upper, lower])]

ICONS = {
    "arrow": (arrow, "0 0 18 12", "btn-arrow"),
    "signout": (signout, "0 0 28 28", "so-icon"),
    "you": (menu_icons.you, "0 0 28 28", "you-icon"),
}

def line():
    # The hairline under "Ask Gurudev": the logo's lower wave (flat at the ends, dipping in
    # the middle), drawn as a 1px line and pressed flat by the CSS until you press it.
    # Stretched to the word's width; the stroke stays 1px whatever the stretch.
    pts = [(50 + 50*u, 1.5 + 3.5*(1 - u*u)**2) for u in (-1 + 2*k/32 for k in range(33))]
    d = "M" + "L".join(brush.fmt(x) + " " + brush.fmt(y) for x, y in pts)
    return ('<svg class="btn-line" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
            f'<g><path class="l-base" d="{d}"/><path class="l-ink" d="{d}"/></g></svg>')

def svg(name, inline=False):
    if name == "line": return line()
    make, box, cls = ICONS[name]
    def path(d):
        if isinstance(d, tuple):   # a fill: inline only. i-fill tints it (hover, press); i-soak is
            # the ink that rises through it from the feet when You is open
            return f'<path class="{d[0]}" d="{d[1]}"/><path class="i-soak" d="{d[1]}"/>' if inline else ""
        return f'<path d="{d}"/>'
    groups = "".join(f'<g class="{c}">' + "".join(path(d) for d in paths) + "</g>" for c, paths in make())
    w, h = box.split()[2:]
    head = (f'<svg class="{cls}" viewBox="{box}" aria-hidden="true" focusable="false">' if inline else
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" width="{w}" height="{h}" fill="currentColor">')
    return head + groups + "</svg>"

if __name__ == "__main__":
    os.makedirs(os.path.join(HERE, "icons"), exist_ok=True)
    for name in ICONS:
        with open(os.path.join(HERE, "icons", name + ".svg"), "w") as fh: fh.write(svg(name) + "\n")
    for page in PAGES:
        if not os.path.exists(page): continue
        src = open(page).read()
        out = re.sub(r"<!--icon:(\w+)-->.*?<!--/icon:\1-->",
                     lambda m: f"<!--icon:{m.group(1)}-->{svg(m.group(1), inline=True)}<!--/icon:{m.group(1)}-->", src, flags=re.S)
        if out != src:
            with open(page, "w") as fh: fh.write(out)
    print("built:", ", ".join(ICONS))
