# Brush bottom bar study (handoff)

The client's brush icons and enso traced as SVG, and a bottom bar study built on them: a
floating bar in dark teal, cream or rust (from `source/bar-colours.png`), the current tab
circled by the enso, brushed on as it becomes current, and its name resting on a brush stroke.

Open **`demo.html`** in a browser to see it working, the three colours at phone and tablet
widths. Tap a tab and its enso is brushed on.

## What's here

| Folder | What |
| --- | --- |
| `demo.html` | A standalone page with the bar in all three colours. It needs no build. |
| `previews/` | Screenshots from the app: `bars-three-colours.png`, each colour on a 390px phone, `phone-360-cream.png` (the narrowest phone, all labels whole), `tablet-768-rust.png` (the bar is capped at 600px), `phone-390-teal-satsang-current.png` (the enso follows the page), `enso-brush-on-frames.png` (the enso being brushed on) and `icons-painted-vs-traced.png` (the painting above, the traced SVGs below). |
| `svg/` | The traced SVGs, gold and at full detail: `home`, `satsang`, `programs` (lotus), `namo-abhyas` (palms), `menu`, `enso`, and `stroke` (Menu's top stroke on its own, which goes under the current tab's name). The icons share one 336 x 224 artboard, so they line up as painted. |
| `scripts/trace-nav-icons.py` | Makes `svg/` and `study-code/brushIcons.js` from `source/`. It expects `source/` at `saadho-app/assests/nav-icons/` and runs from `prototypes/`. It needs Pillow, numpy, scipy, resvg_py and potrace. |
| `source/` | The client's images: the icons, the enso and the colour sketch. |
| `study-code/` | The study as it was written into the app. `navbar-study.patch` is the whole change, made against commit `4d8948d` (Dec 18). The files are also here one by one. |

## The study code

- `brushIcons.js`: the bar's versions of the traced shapes. They are lighter than `svg/`, at
  about 10 KB each, with the paint in `currentColor` and the lighter streaks in `--brush-sheen`.
- `TabBar.jsx`: in a brush look it draws these icons, the enso and the stroke. It reads the
  look from `<html data-tabbar>` through `useTabbarLook.js`.
- `tabbar-brush.css`: the three colours (`--brush-*`), the floating pane, the enso's brush-on
  (a sweep keyframed on `clip-path`), the glow, the cream look's raised paper disc, and the
  repaint of an icon when it is pressed.
- `study.js`: adds `brush-teal`, `brush-cream` and `brush-rust` to `TABBAR_LOOKS`, so
  `?tabbar=brush-teal` (or the Bottom bar row of `?study=1`) picks a look.

## Note: the app has changed since

`saadho-app` has moved on since this study was written. Commit `b0234bd` ("bottom bar") added
its own painted bar (`barLook.js`: `brush-contrast`, with traces in `tabbar/brush/`), and
`study.js` and the tabbar looks have moved to `src/archive/nav`. The patch applies to
`4d8948d` and not to today's app. To try the study in today's app, it would need to be added
as another look in the archive, next to `brush` and `brush-orb`. Nothing in `saadho-app` was
changed for this handoff.
