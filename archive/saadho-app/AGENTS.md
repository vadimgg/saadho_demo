# AGENTS.md

How to work in this repository. Read it before changing code. These rules apply to people
and AI agents alike.

## What this is

The new saadho.org, prototyped as a React + Vite app in `prototypes/` (plain CSS with design
tokens, no UI framework). The components here move into the real site, where **content comes
from a CMS**: editors will add, rename and reorder sections, pages and photos without touching
code. So prototype code is not throwaway. Write it as if it ships, because it will.

```
prototypes/                React app (npm run dev → http://localhost:5180, npm run build)
  src/styles/              theme.css (every colour: the theme), tokens.css (every other
                           design value), base.css (reset, type roles, the site-wide
                           reduced-motion policy), motion.css (registered properties)
  src/components/          shared building blocks: Button, Avatar, BloomPhoto, ArrowList, …
  src/components/nav/      the navigation: header/, menu/, tabbar/, navData.js (content),
                           navContent.js (checks content), useNavLayout.js (full vs compact)
  src/lib/                 hooks, motion.js, breakpoints.js, cx.js, content.js, pageTheme.js
  src/components/program/  a program page's content sections: the design registry (sections.js,
                           the closing call's too), the shell (Section, SectionHead) and each
                           kind's live designs
  src/components/footer/   the footer: FooterLinks (the words), PaintedFooter (every page ends in it)
  src/pages/               pages, each with its copy in a content file (program/ is one template,
                           ProgramPage, with a content file per program)
  src/study/               Prototype: the study layer, which tries other designs, themes and
                           paintings over a page's own from the address (?study=1)
  src/archive/             Prototype: every design set aside, shown as a gallery at #/archive
  src/routes.js            Prototype: which page and footer each #/ address shows
  scripts/                 sync-tab-icons.mjs, sync-brush-icons.mjs, sync-emblems.mjs,
                           sync-ornaments.mjs, sync-himalaya.mjs, sync-footer-painting.mjs
                           (icons, emblems, ornaments, the archived footer's Himalaya scene and
                           the painted footer's valley, drawn from ../saadho-animations), and
                           trace-/build-*.py, which make paintings and drawings for the live
                           site and for the archive (each says where it writes)
assests/                   original photos (served as-is)
ref/                       site plan and copy documents
```

The design direction is earthy, calm, meditative and minimal. Motion is slow and soft.

## The rules

### 1. Keep it clean, every time

Each change leaves the code at least as clean as it found it. When a prototyping round
ends, clean up before moving on:

- Remove dead code, unused files, unused CSS rules and leftover experiments.
- Remove duplication: if the same markup or styles appear twice, make one shared piece.
- Remove raw values that should be tokens (see §3).
- Keep comments and docs true. When structure changes, update `prototypes/README.md` and
  the comments that point at moved or renamed files.
- `npm run build` passes, with no console errors in the browser.

Prototype-only behaviour stays at the edges and is labelled, so it's easy to strip:
preview URL params live in `App.jsx` and `src/study/`, and fake data lives in data files. For example,
`SignInForm` accepting any 6 digits is marked `Prototype:`. Never bury prototype shortcuts
inside reusable components.

### 2. Content comes from data, never from components

Components must not know what the content is. They render whatever the content gives them.

- **One source of truth for content.** The navigation's content is one object (`nav/navData.js`)
  in the shape the CMS will send. `NavContentProvider` (in `App.jsx`) shares it, and every
  part reads it with `useNavContent()`: header, phone menu, bottom bar, footer. Components
  never import content files directly. New content-driven features follow the same pattern.
- **Check content once, defensively.** A `normalize…()` function, like `normalizeNav` in
  `navContent.js`, turns editor input into one dependable shape. It drops incomplete
  entries, makes keys safe as ids and unique, avoids reserved keys, and warns in
  development only. It never throws. Document the shape with a JSDoc typedef.
- **No hardcoded content keys or labels in components.** `s.key === 'satsang'` is a bug.
  Express it in the content instead, for example `live: { section: 'satsang' }`.
- **Assets travel with their content.** A section's photo (`src`, `alt`, `position`,
  `focus`) is part of the section, not a separate map joined by key.
- **A page names its own look.** Its theme and each section's `design` are in its content,
  so pages may differ (Mahashivratri and Panchakshari do). Components never ask which page
  they are on.
- **One edit reaches every screen.** A change to a section, page or photo must show up on
  desktop and mobile alike. If a feature exists in one layout, its content reaches the
  other too.

### 3. Design values live in tokens

- **Raw values.** Component CSS uses tokens from `src/styles/theme.css` (colour) and
  `src/styles/tokens.css` (everything else), never raw hex or `rgba()` palette colours.
  For a one-off transparency, use `color-mix(in srgb, var(--token) N%, transparent)`.
  Neutral white highlights and shadow tints inside a local recipe, like the glass or the
  button glaze, may stay literal.
- **Global or local.** A value goes in `theme.css` (a colour, glass) or `tokens.css` (the
  rest) if two or more components use it, or if it's a brand decision someone might change
  site-wide: colour, glass, depth, z-index, durations, curves. A colour built from another
  is built with `var()` or `color-mix()` in `theme.css`, so a change of theme carries
  it. Choreography and geometry only one component needs are custom properties on that
  component's root, such as `--tone` or `--panel-h` on `.nav`.
- **Page themes.** A page wears the theme its content names (`theme`: a name from theme.css's
  Page themes; `dusk` when it names none), put on `<html>` by `usePageTheme` (`lib/pageTheme.js`)
  so the header and footer wear it too. A theme only sets palette values, and components never
  ask which theme is on.
- **Type.** One system of roles, defined once. `tokens.css` (Type) holds the scale and each
  role's whole recipe (`--type-<role>-size`, `-lh`, `-track`, `-weight`; large roles are
  fluid from a 360px phone to a 1440px laptop); `base.css` has one class per role:
  `t-display`, `t-title`, `t-heading`, `t-statement-l` / `-m` / `-s` / `-xs`, `t-lede`,
  `t-body`, `t-body-s`, `t-meta`, `t-label`, plus `t-strong` (the sans's strong weight).
  - Put the role's class in the JSX. Roles carry no colour.
  - Component CSS sets colour and layout only: no raw font sizes, weights, line-heights
    or letter-spacing, and never a copy of a role's recipe.
  - Where a class can't reach (a pseudo-element, a state that switches roles), use the
    role's tokens, or its shorthand: `font: var(--font-heading)` plus
    `letter-spacing: var(--type-heading-track)` and, for serif roles,
    `font-variation-settings: var(--serif-axes)`.
  - Exceptions are geometry, kept local and commented: text sized to a drawing or a box
    (an avatar's initial, the one-time code's digits, the ruled question's writing and
    its rows), the bottom bar pointing `--type-label-size` / `--type-label-track` at its
    own so five labels fit, a crowded row pointing `--type-label-track` at
    `--type-label-track-tight`, and the fields' label row on the narrowest phones.
  - A new typeface is retuned in `tokens.css` (`--font-serif`, its axes, the roles'
    weights). Review the whole hierarchy with `?specimen=type` (and `&serif=<id>`).
- **Layers.** z-index comes from the `--z-*` scale.

### 4. Components: small, separate, reusable

- **One component, one file, one stylesheet it imports itself.** A file never styles
  another component. Import shared components before your own CSS, so the cascade order
  is guaranteed.
- **Reuse before you write.** Check `src/components/` first: Button (incl. `tint`), Avatar
  (incl. `pressable`), BloomPhoto (incl. `inView`), ArrowList, MoreLink, Quote, SignOutButton, FactLine,
  FactStrip, ClosingCall, RichText (inline text with links), Tabs (a choice between a few short options, the current one in clay), StepButton (a row's brush arrows, back and on), `program/Section` + `SectionHead` (every program section renders through them), `program/closing/ClosingMark` (the flame lit in its lamp over a closing), `hero/PageHero` (the full-bleed photo hero: Satsang's and every
  program's; incl. `align`, the words on the left or centred), `footer/FooterLinks`, and the navigation's DropCard, SectionPanel and MenuLevel. Extend them with a prop or variant
  rather than copying their markup or CSS. The same thing looks and behaves the same on
  every screen: the phone menu's Donate and circle are the header's, not lookalikes. Before
  drawing a new design, check `src/archive` (`#/archive`): bring one back, or borrow from it,
  rather than redraw it.
- **Icons are drawn with the logo's brush.** Use `icons/BrushIcons` (arrow, ink line,
  Sign out, You), the tab bar's icons, `icons/Emblem` (the four yogas and five fires,
  painted on as they arrive), and `icons/Ornament` (sign-off rules, a divider's two
  halves either side of an emblem, the dot, drop, flame and bead markers, Shiva's
  tripundra, and the client's gold-leaf marks: the moon over waves and the tripundra
  with its bindu, and flames and rudraksha the page's mark set draws in place of the
  flame and bead markers, in ink or gold). A design names the marker (`flame`, `bead`),
  never the set: the page's content names that (`marks`). Ornamental marks
  (sign-offs, dividers, markers) use `Ornament`, never a CSS or SVG hairline. They come from `../saadho-animations` through the
  `scripts/sync-*.mjs` scripts, and the gold-leaf marks from the client's paintings through
  `scripts/trace-gold-marks.py`; never edit the generated files by hand. Reach
  for a generic icon set only where no brush version exists yet. An arrow's lean is
  the icon's own (brush-icons.css): its control only sets `--lean: 1` (hover, focus)
  and `--push: 1` (a press).
- **Keep components to rendering.** Stateful behaviour lives in named hooks, such as
  `useNavMenus`, `useNavSheet`, `useAccountSwap`, `useNavLayout`, `useMenuSteps` and `usePulseMarks`, documented
  at the top.
- **Never reach into another component's internals.** No `querySelector('.other__class')`
  across components. Pass refs (`burgerRef`, `rowRef`) and callbacks (`onStepChange`).
- **Class names.** `block__element`, `block--variant`, and `is-*` or `data-*` for runtime
  state. Keep selectors flat. When states can't happen together, use one enum attribute
  rather than several booleans.
- **Join classes with `cx()`** from `lib/cx.js`.

### 5. Layout must survive any content

Editors will add sections, write long labels and swap photos. Nothing may break.

- **Measure, don't compute.** Never derive sizes from item counts or magic numbers. The
  header sheet measures its open panel; the drop card measures its contents.
- **Text may wrap.** Rows use `min-height` plus padding, never a fixed `height`.
- **Never overflow.** The header switches to logo · Sign in · ☰ whenever its row doesn't fit
  (`useNavLayout` sets `data-nav-layout` on `<html>`). Every part's CSS follows that
  attribute, not its own copy of a media query. The narrow breakpoint is defined only in
  `lib/breakpoints.js`.
- **Empty is valid.** A section with no pages is a plain link; a section with no photo
  renders without one.
- **Test with awkward content** before calling layout work done: more items, very long
  labels, missing photos, a renamed section, both layouts, and the 1024–1240px range.

### 6. Motion

- **Timings come from tokens** (`--dur-*`, `--ease-*`, `--fold`/`--unfold`). A
  component's own choreography is named custom properties anchored to start points
  (e.g. `--enter`). No anonymous `cubic-bezier()` values in components, except one-off
  icon keyframes.
- **Enter and exit get their own transitions**, declared on the state selector. Reset
  things invisibly once faded, with `transition: x 0s linear <after>`.
- **Animate `transform` and `opacity`.** `clip-path`, masks and filters are fine on small
  or short-lived layers. Use `will-change` sparingly.
- **Never mirror a CSS duration in a JS timer.** Wait for the real motion with
  `afterTransitions()` / `afterAnimations()` from `lib/motion.js`, narrowed with a filter
  when unrelated motion may be running. `setTimeout` is only for deliberate pauses, like
  hover intent or reading time, and those are named constants.
- **Reduced motion is one policy:** nothing travels, while fades and changes of light stay.
  - Every slide, rise and zoom multiplies its distance by `--motion`, which is 0 under
    reduced motion.
  - Wipes that can't simply stop declare a still alternative in their own CSS, under a
    `Reduced motion:` comment.
  - Keyframe plays end at once (`base.css`).
  - No blanket `!important` blocks in components. Motion run from script checks
    `prefersReducedMotion()`.

### 7. Accessibility is part of done

- **Keyboard.** Everything works by keyboard: focus opens panels, Esc closes them, and
  focus follows you into menu levels and back.
- **States and semantics.** Use `aria-current`, `aria-expanded` and `aria-controls`.
  Hidden levels and cards are `inert`.
- **Images.** Meaningful images have alt text from the content; decorative ones use
  `alt=""` and `aria-hidden`.
- **Reduced motion** is respected (§6).

### 8. Verify, don't assume

- **Build and console.** Run `npm run build` and check the browser console.
- **Refactors.** For changes meant to look the same, compare before and after: screenshots
  of the key states, or computed styles, for the header at the top, both glass tones, every
  panel and card, the phone menu and its levels, and the bottom bar.
- **Interaction changes.** Test hover, press, release, keyboard, and resizing across the
  layout switch, with normal and reduced motion.
- **Report outcomes plainly**, including anything that changed visibly on purpose and
  anything not yet verified.

### 9. Studies and the archive

Designs are tried, picked and set aside. The pages only ever hold the ones picked.

- **A design is one unit.** `Name.jsx`, `name.css`, its own `useName*.js` hooks and its
  `@keyframes`, named with its block prefix. Motion several designs share lives in
  `styles/motion.css`. When a design moves, its CSS, hooks, keyframes and `@property`
  registrations go with it. Helpers it shares with a live design stay live.
- **Explore.** Add the design to its kind's folder and to `sections.js`, and try it with
  `?study=1&<kind>=<name>`. The closing call is chosen the same way: `closing/`,
  `CLOSING_DESIGNS` and `?study=1&closing=<name>`, and so is the hero: `hero/heroes.js`'s
  `HERO_DESIGNS` and `?study=1&hero=<name>`.
- **Pick.** Set `design` on the page's section (or its `closing` or `hero`) in its content file. A page's look is read
  from its content alone.
- **Archive.** Move the unit to `src/archive/program/<kind>/` and its line from
  `sections.js` to that folder's `designs.js`, with a line on what it looks like in its
  `NOTES` (the plate the gallery names it with). The gallery shows it with no other change;
  a new kind also gets its chapter, named for what it is for, in `archive/content.js`.
  Content fields only it reads move to `archive/samples.js`. Assets only it uses move into
  `src/archive/` (`archive/assets.js`), and the script that writes them is repointed.
- **Looks.** Themes, mark sets, bar looks and Menu drawings are studied in `src/study/`. A
  picked one goes into `styles/theme.css`, the page's content (a mark set) or the
  component's own CSS. A set-aside one goes into `src/archive/`, and its name into the lists
  in `archive/designs.js`.
- **Keep it tidy.**
  - Archived designs are frozen. Only imports, and comments naming moved files, are
    updated. Fix one only to bring it back.
  - Live code never imports from `src/archive`. `routes.js`'s lazy route is the one import.
  - A live component may keep a mode only archived designs use, when removing it would mean
    forking the component. The mode's doc carries an `Archive:` note naming who uses it.
  - When you rename or delete a live piece an archived design imports, update the import or
    move the piece into the archive.
  - Each exhibit sits in an error boundary, so a design that no longer draws says so and
    the gallery stands.
  - The archive's `content.js` and `samples.js` are `Prototype:` data feeding the gallery,
    outside §2's content flow.

## Writing style

Comments explain *why* in plain words, briefly: the intent, and the design reason behind a
value. Don't narrate what the code obviously does. User-facing copy follows the content
documents in `ref/` and lives in data or `content.js` files, not inside components.
