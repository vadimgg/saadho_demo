# Handoff: the painted footer, into the React app

For the agent working in `saadho-app/prototypes`. Read `saadho-app/AGENTS.md` first; its rules apply to all of this.

## The task

Replace the app's dark footer with the painted one. The page runs out into a watercolour of the ashram's valley, and the footer's words sit on the bare paper at its foot. The user has approved the design. Nothing moves.

The content does not change: the words and columns still come from `navData.js` through `useNavContent()`.

## See it first

`make satsang-v5` from the repo root, then scroll to the end: http://127.0.0.1:5190/satsang/v5.html
The footer alone: `make footer`, or http://127.0.0.1:5190/footer/index.html

| File in `saadho-animations/footer/` | What it is | In the app |
| --- | --- | --- |
| `footer-painting.svg` | The painting: 3600 × 1049, 732 KB, 252 KB gzipped | Copy as is, with the script below |
| `saadho-footer.css` | The approved look | Already translated to the app's tokens below |
| `index.html` | The markup | For reference; the app builds its own from the content |
| `build.py`, `concept/` | Draws the SVG from the watercolour concept | Stay here |
| `clear_tree.py` | Paints the tree that reached in from the left out of the concept, into `concept/golden-mountain-ashram-without-tree.png`, which `build.py` draws from. Run it only if the concept changes, then `build.py` | Stays here |

## The code

This was built and run in a copy of the app (from commit `d259b3f`), not in the app itself. If `Footer.jsx` or `footer.css` have changed since, merge rather than overwrite.

### 1. The painting: `scripts/sync-footer-painting.mjs` (new)

It takes the place of `sync-himalaya.mjs`. Run it once; it writes `src/components/backdrop/footer-painting.svg`.

```js
/*
  Copies the footer's painting (footer/footer-painting.svg in ../saadho-animations) into
  src/components/backdrop/. The study's build.py draws it from the watercolour concept; never
  edit the copy by hand. Its paper is --paper-painted in tokens.css.

  Run from prototypes/:  node scripts/sync-footer-painting.mjs
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '../../../saadho-animations/footer/footer-painting.svg');
const OUT = path.resolve(here, '../src/components/backdrop/footer-painting.svg');

fs.copyFileSync(SRC, OUT);
console.log(`Wrote ${path.relative(process.cwd(), OUT)}`);
```

### 2. One new colour: `src/styles/tokens.css`, under Surfaces, after `--paper-sheet` and the others

```css
  --paper-painted: #fef2dc; /* the sheet the footer's valley is painted on (PAPER in saadho-animations/footer/build.py) */
```

It must stay exactly this value. It is the paper the painting was traced on, so any other colour shows its edges.

### 3. `src/components/Footer.jsx` (whole file)

```jsx
import paintingUrl from './backdrop/footer-painting.svg';
import { LinkGroups } from './LinkGroups.jsx';
import { Logo } from './Logo.jsx';
import { useNavContent } from './nav/navContent.js';
import './footer.css';

/** A list of links, plain. */
const LinkList = ({ items }) => (
  <ul>
    {items.map((l) => (
      <li key={l.href + l.label}>
        <a href={l.href}>{l.label}</a>
      </li>
    ))}
  </ul>
);

/** Placeholder footer: its words and the sections the navigation content lists for it
 *  (navData.js footer). Sections without pages share the first column, as plain links; each
 *  section with pages has a column of its own, headed by its name (its page) over its pages
 *  in their groups. The columns wrap to fit the width, however many there are.
 *  The page runs out into the ashram's valley, one still painting, and the words sit on the bare
 *  paper at its foot. The browser fetches it only as the footer nears. */
export function Footer() {
  const { footer } = useNavContent();
  const plain = footer.sections.filter((s) => s.items.length === 0);
  const columns = footer.sections.filter((s) => s.items.length > 0);
  return (
    <footer className="footer t-body-s">
      {/* Decorative: the picture says nothing the footer's words don't */}
      <img
        className="footer__scene"
        src={paintingUrl}
        width="3600"
        height="1049"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
      />
      <div className="container footer__top">
        <div className="footer__brand">
          <Logo className="footer__logo" />
          {footer.note && <p>{footer.note}</p>}
        </div>
        <nav className="footer__cols" aria-label="Footer">
          {plain.length > 0 && <LinkList items={plain} />}
          {columns.map((s) => (
            <div key={s.key}>
              <p className="footer__title t-label">
                <a href={s.href}>{s.label}</a>
              </p>
              <LinkGroups groups={s.groups} className="footer__groups" labelClassName="footer__group">
                {(items) => <LinkList items={items} />}
              </LinkGroups>
            </div>
          ))}
        </nav>
      </div>
      <div className="container footer__base t-meta">
        <span>
          © {new Date().getFullYear()} {footer.copyright}
        </span>
        {footer.links.map((l) => (
          <a key={l.href + l.label} href={l.href}>
            {l.label}
          </a>
        ))}
      </div>
    </footer>
  );
}
```

### 4. `src/components/footer.css` (whole file)

```css
/* The footer is the painting's own sheet. There is no edge to see: the painting is transparent
   wherever its paper is bare and runs out in dry strokes at the top and the foot, and the sheet
   behind it warms from the page to the painting's paper before the first stroke begins. */
.footer {
  --foot: 28px;
  /* Phone first: a band tall enough to read, cropped at the sides to the hall, its trees and the
     peaks. It opens out as the screen widens; from about 1440px it is the whole painting. The
     ratio is the painting's own (1049 / 3600), so it is never cropped at the top or foot. */
  --scene-h: max(420px, 29.2vw);
  padding-bottom: var(--foot);
  /* From transparent, so the page's grain runs on into it */
  background: linear-gradient(transparent, var(--paper-painted) calc(var(--scene-h) * 0.24));
  color: var(--ink-2);
}

.footer__scene {
  width: 100%;
  height: var(--scene-h);
  object-fit: cover;
  object-position: 71% 50%; /* the hall */
  pointer-events: none;
  user-select: none;
}

/* The page ends here, so the room the bottom bar takes (TabBar, --tabbar-room) is the footer's
   own, on its sheet, rather than a strip of the page beneath it */
:root[data-nav-layout='compact'] .footer {
  padding-bottom: calc(var(--foot) + var(--tabbar-room));
}

.footer__top {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  gap: 48px;
  margin-top: clamp(16px, 2vw, 40px);
}

.footer__logo {
  width: 168px;
  color: var(--clay-600);
}

.footer__brand p {
  margin-top: 16px;
  max-width: 30ch;
}

/* However many columns the content makes (one for the plain links, one per section with
   pages), they share the width and wrap beneath each other when they no longer fit */
.footer__cols {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 140px), 1fr));
  gap: 36px 24px;
  margin-top: 12px;
}

/* A group's small title is the page's label, in the footer's ink: quieter than its section */
.footer__groups {
  --group-label: var(--ink-2);
}

/* A column's section, and the groups inside it (.t-label) */
.footer__title,
.footer__group {
  margin-bottom: 14px;
}

.footer__title {
  color: var(--clay-600);
}

.footer__cols li + li {
  margin-top: 8px;
}

.footer__cols a,
.footer__base a {
  transition: color var(--dur) var(--ease);
}

/* Taller targets for a finger, reaching halfway into the space between the rows, so they meet
   without overlapping (the rows don't move) */
.footer__title a,
.footer__cols li a,
.footer__base a {
  display: inline-block;
  padding-block: 4px;
  margin-block: -4px;
}

.footer__cols a:hover,
.footer__base a:hover {
  color: var(--clay-600);
}

.footer__base {
  margin-top: 64px;
  padding-top: 22px;
  /* Hairline that respects the container's side padding */
  --hairline: color-mix(in srgb, var(--ink-2) 24%, transparent);
  background: linear-gradient(var(--hairline), var(--hairline)) center top / calc(100% - var(--gutter) * 2) 1px no-repeat;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
}

.footer__base span {
  margin-right: auto;
}

@media (max-width: 860px) {
  .footer__top {
    grid-template-columns: minmax(0, 1fr);
    gap: 44px;
    margin-top: 4px;
  }

  .footer__logo {
    width: 132px;
  }

  .footer__cols {
    margin-top: 0;
  }

  .footer__base {
    margin-top: 48px;
  }
}

/* Two columns on a phone. With exactly three, the middle one (the longest today) runs beside the
   other two, so there is no hole under the first; any other number simply wraps. */
@media (max-width: 560px) {
  .footer__cols {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .footer__cols:has(> :nth-child(3):last-child) {
    grid-template-rows: auto 1fr;
  }

  .footer__cols > :nth-child(2):nth-last-child(2) {
    grid-row: span 2;
  }
}
```

## Why it is built this way

1. **`data-nav="dark"` is gone from the footer.** It is light now. Left in, the header and bottom bar turn to dark glass with cream words over the pale footer.
2. **Keep it an `<img>`.** Don't inline the SVG or turn it into a component: it is about 8,000 shapes, and as an image the browser draws it once. Keep `loading="lazy"`, so it is fetched only as the footer nears.
3. **The painting is transparent** wherever its paper is bare, so the footer's background shows through it. Don't give the image a background, a mask or a fade.
4. **Never crop the top or foot.** `--scene-h` follows the painting's own ratio (29.2vw), so `cover` only ever trims the sides. A shorter band would cut the strokes off in a straight line.
5. **The background starts from `transparent`,** not `--paper`, so the page's paper grain runs on into it without a line.
6. **The scene is in the flow now.** The old one hung above the footer in a reserved margin (`margin-top: var(--scene-h)`). That margin is gone.
7. **No arrival fade.** The old scene faded in (`is-in`, `useInView`); the approved one is simply there.
8. **On phones, the middle of exactly three columns spans two rows,** so there is no hole under the first. Any other number of columns wraps as usual.
9. **The groups' titles are `--ink-2`.** `LinkGroups`' default, `--ink-3`, is too faint on this paper for small text.

## Clean up

- Delete `src/components/backdrop/footer-scene.svg` and `scripts/sync-himalaya.mjs`. Nothing else uses them.
- `tokens.css`: `--on-dark-2` and `--line-dark` have no users left. Remove them, unless dark sections are coming back soon. `--bark` stays: the hero uses it.
- `src/lib/hooks.js`: the comment on `useSurfaceUnder` gives the footer as an example of a dark section. It no longer is. `useInView` stays: `Emblem` and `BloomPhoto` use it.
- `AGENTS.md`, the `scripts/` lines at the top: `sync-himalaya.mjs` becomes `sync-footer-painting.mjs`, "the footer's painting".
- `prototypes/README.md`: rewrite the `src/components/backdrop/` row.
- `prototypes/CHANGELOG.md`: add an entry.
- Leave `saadho-animations/background/` alone; the Satsang studies still use it.

## Ask the user

**How should the hero meet the painting?** The Satsang page is only its hero for now, and that photo ends in a dark edge. The footer comes straight after it, so the painting's pale sky meets a hard dark line. The old footer had the same line. In the approved study a plain paper section (the call to join) sits between them, and that is what makes the painting feel seamless. It will resolve itself when the page gets its sections back. If it should look right before then, the choice is the user's.

## Done when

- [ ] Beside the study at 1440×900 and 390×844, the painting, its crop and the words match.
- [ ] Nothing overflows at 320, 390, 820, 844×390, 1024, 1440 and 1920 wide.
- [ ] The header and bottom bar are readable over the painting and over the footer.
- [ ] On phones, the last line clears the bottom bar.
- [ ] More sections with pages, long names, and no section with pages: nothing breaks.
- [ ] Links work by keyboard, with a visible focus ring.
- [ ] `npm run build` passes, the console is clean, and the clean-up above is done.
- [ ] Safari, and a real phone.

**What has been checked so far,** in Chrome, in the copy of the app: the build, the console, all the widths above, the header and bottom bar, and the three kinds of awkward content. Text contrast is 7.5 for the links and 6.8 for the titles (4.5 is the minimum). The study scrolled at 60 frames a second on a simulated phone. **Not checked:** Safari with this painting, a real phone, Firefox, keyboard focus, and a screen reader.

In this repo's terminal `node` may be broken by nvm's lazy loader. Homebrew's works: `/opt/homebrew/bin/node`.
