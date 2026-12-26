# AGENTS.md

How to work in this repository, for people and AI agents alike. Read it before changing code.

## What this is

saadho.org, built with Astro: the pages' words are in MDX, their parts are React components, and
the result is plain HTML pages (`make html`). The design is earthy, calm, meditative and minimal.
Motion is slow and soft.

```
content/          what the site says
  pages/          one .mdx per page; its address is its path (pages/programs/panchakshari.mdx)
  site/           the navigation, the footer, sign-in (YAML)
  forms/          the forms' words (YAML)
assets/           every image the pages use, named in images.yaml
src/
  pages/          the routes: [...slug].astro draws every page in content/pages
  layouts/        SiteLayout.astro: the head, the page's look on <html>, navigation, footer
  sections/       one folder per MDX tag: Faq/Faq.astro (the tag), faq.js (what it may hold),
                  FaqAsk.jsx + faq-ask.css (its design). parts/ is what sections share
  components/     shared React pieces: Button, Quote, BloomPhoto, icons/ …
  nav/ footer/    the header, the phone menu, the bottom bar; the footer
  forms/          the panels, their fields and the sheet they open in
  studies/        designs being tried, and the /study pages that switch between them
  lib/ styles/    hooks and helpers; theme.css (colours), tokens.css (everything else), base.css
checks/           earlier tests, no longer kept up (see 9)
archive/          the React prototype this came from, the animation studies, documents. Frozen
```

Imports use `#sections/…`, `#components/…`, `#lib/…`, `#assets/…` (package.json, `imports`), and
`./` inside a folder. An image imported by itself takes `?url`.

## The rules

### 1. Words live in `content/`, never in components

- A section is a tag. Its attributes are settings; everything inside is Markdown. `src/lib/readSection.js`
  turns that into plain data, and the section's own `<kind>.js` says which words are which. So a
  React design is given props and never knows about Markdown.
- What a tag may hold is checked as the site builds: `attrs` and `holds` in the section's `<kind>.js`,
  and `src/lib/smallTags.js` for the small tags. Anything wrong stops the build and names the page and
  the section. Say what is wrong in words an editor understands.
- No component asks which page it is on, or tests for a particular key or label. If it needs to know
  something, the content says it.
- A page names its own look: `theme` and `marks` in its front matter, `design` on each section.
- An image is used by its name in `assets/images.yaml`, which also holds its alt text and framing.
- Approved wording is never changed in passing, typographic marks included.

### 2. React for the parts, Astro for the pages

- Anything reused is a React component. `.astro` files are only routes, layouts and the wrappers
  that stand for MDX tags: Astro can use React, but React can't use Astro.
- Each part that moves or responds is an island. A section is `client:visible={NEAR}`; what is on
  screen at once is `client:load`. What does neither has no `client:` at all, and ships no script.
- An island's component is its file's default export, `export default island(Name)`. React context
  doesn't reach from one island to another; `island()` hands each the page's marks.
- **The first render must match the built HTML.** While rendering, never read `window`, the clock,
  the time zone, the language or storage. Wait for `useHydrated()`, or do it in an effect. Round any
  number that comes from `Math.sin` and the like. The page is built once, so a date worked out while
  building is wrong the next day: work it out in the browser.
- What must be right before the first paint, before React is there, is a few lines of inline script
  (SiteLayout's navigation layout, `sections/Hero/opening.js`).
- With script off, every word is still there to read (`@media (scripting: none)`).
- Each section stands in a `.page-part`. A rule about the section before or after it goes through
  that (`:where(.page-part):has(.hero) + :where(.page-part) .program-section`), never `.a + .b`.

### 3. Design values live in tokens

- Component CSS takes colours from `styles/theme.css` and the rest from `styles/tokens.css`: no raw
  hex, no `rgba()` of a palette colour, no anonymous `cubic-bezier()`. For a one-off transparency,
  `color-mix(in srgb, var(--token) N%, transparent)`. Neutral highlights and shadows inside one
  recipe (the glass, a button's glaze) may stay literal.
- Write `backdrop-filter` alone, never beside `-webkit-backdrop-filter`: the build adds the prefix, and
  given both it keeps only the prefixed one, so Chrome loses the glass (never seen in `make dev`).
- A value two components use, or that someone might change across the site, is a token. Choreography
  and geometry only one component needs are custom properties on its root.
- A theme only sets palette values. Components never ask which theme is on.
- Type: put the role's class in the JSX (`t-display`, `t-title`, `t-heading`, `t-body`, `t-label`, …;
  tokens.css, Type). Component CSS never sets font sizes, weights, line heights or tracking. Where a
  class can't reach, use the role's tokens.
- z-index comes from the `--z-*` scale.

### 4. Components: small, separate, reusable

- One component, one file, one stylesheet it imports itself, after the shared components it uses.
  A file never styles another component or reaches into it: pass refs and callbacks.
- Look in `src/components` and `src/sections/parts` before writing anything. Extend with a prop
  rather than copy. The same thing looks and behaves the same everywhere.
- Marks, rules, arrows and icons are drawn with the logo's brush (`components/icons`), never a CSS
  hairline or a generic icon set where a brush version exists. A design names the marker (`flame`,
  `bead`); the page's `marks` say how it is drawn.
- Stateful behaviour lives in named hooks, documented at the top.
- `block__element`, `block--variant`, `is-*` and `data-*` for state. Flat selectors. Join with `cx()`.

### 5. Layout survives any content

- Measure, don't compute from item counts. Rows use `min-height` and padding, never `height`.
- The navigation's layout is decided once (`nav/useNavLayout.js`) and written on `<html>` as
  `data-nav-layout`; CSS follows that, not a media query of its own.
- Breakpoints script needs are in `lib/breakpoints.js`.
- Try long labels, more items, a missing photo, 360px and the 1024–1240px range.

### 6. Motion

- Timings come from tokens (`--dur-*`, `--ease-*`). Animate `transform` and `opacity`.
- Script never repeats a CSS duration: wait for the real thing (`afterTransitions()`, `lib/motion.js`).
- Reduced motion is one policy: nothing travels, light still changes. Every distance is multiplied
  by `--motion`. A wipe that can't stop says what it does instead under a `Reduced motion:` comment.

### 7. Accessibility is part of done

Everything works by keyboard: focus opens panels, Esc closes them, focus follows and returns. Use
`aria-current`, `aria-expanded`, `aria-controls`; what is hidden is `inert`. Photographs have alt text
from `images.yaml`; decoration has none.

### 8. Studies

A page's look is what its MDX says. Other designs are tried on its study page, `/study/<its address>`.
While you work (`make dev`) a Studies button stands bottom left on every page, and leads there.

- **The menus:** each section has one at its top right, a plain drop-down button, `gallery: cards-paper ⌄`
  (a tool, so a plain chevron and no brush), that opens the list of designs, with whatever else can be tried
  there (a painting, the daybreak, a time zone). A section with nothing to choose has none. Beside the
  Studies button is the whole page's, `theme: nightfall ⌄`, with Marks and the bar's card under their own
  headings and the way back to the page's own looks. The button hides and shows them all; what is chosen stays.
- **The address says what is chosen**, so a link shows it: `?faq=ask`, `?theme=valley`. Where a page has two
  sections of a kind, `?faq.<id>=ask` is one of them. `src/studies/choiceGroups.js` lists what there is.
- **A section of several parts** (the talks: how one is found, how each stands in the list) has a menu for each,
  `card: details ⌄`, and `?card=opens`. Its `<kind>.js` gives its designs by part (`parts`), as `STUDIES` does; the
  section is drawn once and puts each menu, given in `tools`, where its part is.
- **For a screenshot,** `?studies=0` leaves the button and the menus out, on any page.
- Finished pages never import `src/studies`, and `make html` leaves all of it out.

To work on a design:

- **Try:** a new file in `src/studies/<kind>/` (a component, named like `FaqQuiet.jsx`, exported by name) and, in
  `src/studies/designs.js`, its import and a line in the kind's list of `STUDIES` (`quiet: [FaqQuiet],`, or
  `[FaqAsk, { surface: 'sand' }]` to try props of a design that is there). It takes the content the kind's
  `read` gives, and is in the section's menu by its name, after the page's own. Nothing else. Never change a picked
  design to try something: add one beside it.
- **Pick:** move it to `src/sections/<Kind>/`, give it its island, add its name to the kind's
  `designs`, and name it in the page's MDX.
- **Set aside:** take its line out and move its files to `archive/`.

### 9. Leave it cleaner, and check

- Remove dead code, unused CSS and images, and anything written twice. Keep comments true: they say
  why, briefly, in plain words.
- **No tests.** This is a demo website: don't write tests, and don't run or extend the ones in `checks/`.
  Instead, make sure it builds (`npx astro build`), and look at what you changed in the browser, on a phone's
  width and a laptop's. No errors or hydration warnings in the browser's console.
- Say plainly what changed on purpose, and what you haven't checked.
- Nothing is pushed, or merged to `main`, until it has been seen on the local site and approved.
