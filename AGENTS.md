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
  pages/          the routes: [...slug].astro draws every page in content/pages, talks/[...on].astro the talks'
  layouts/        SiteLayout.astro: the head, the page's look on <html>, navigation, footer
  sections/       one folder per MDX tag: Faq/Faq.astro (the tag), faq.js (what it may hold),
                  FaqAsk.jsx + faq-ask.css (its design). parts/ is what sections share,
                  parts/list/ a whole page that is a list: head, search, subjects, filters, pill, foot (talks, articles)
  components/     shared React pieces: Button, Quote, BloomPhoto, icons/ …
  nav/ footer/    the header, the phone menu, the bottom bar; the footer
  forms/          the panels, their fields and the sheet they open in
  studies/        designs being tried, and the /study pages that switch between them
  playground/     components by themselves, by the part of the site they are for, and the /playground pages that show them
  board/ tasks/   the board: what is worked on, what the owner said, and every component alive (/board, /tasks; see 10)
  lib/ styles/    hooks and helpers; theme.css (colours), tokens.css (everything else), base.css
tasks/            what waits to be reviewed and what was said about it, one .md each (10). Not in git
checks/           earlier tests, no longer kept up (see 11)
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
- A page names its own look: `theme` and `marks` in its front matter, `design` on each section. The articles have one look for all of them: `look` in
  `content/site/articles.yaml`, part by part, out of the designs in `src/components/articles/look/parts.js`.
- An image is used by its name in `assets/images.yaml`, which also holds its alt text and framing. The page is sent AVIFs made from it, in several
  widths (`src/lib/images.js`): its `<img>` takes `srcSet` as well as `src`, and says in `sizes` how wide the picture is drawn (`src/lib/coverSizes.js`).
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
- The Panchakshari page is the measure for letters and room, on every page and form. Which role says what, which gap
  lies between what, and the parts that hold them already are in `src/styles/README.md`; the values are in `tokens.css` (Type,
  Space). Mahashivratri's own are only the weight of its name and the rooms its paintings make.
- Type: put the role's class in the JSX (`t-display`, `t-title`, `t-heading`, `t-body`, `t-label`, …;
  tokens.css, Type). Component CSS never sets font sizes, weights, line heights or tracking. Where a
  class can't reach, use the role's tokens.
- z-index comes from the `--z-*` scale.
- What always comes together has one name: the keyboard's ring (`--focus-ring`), a scrolled box without a bar (`.no-bar`), a card's edge and
  shadow, a dark chip on a photograph, the 44px of a finger (`--tap`), a line of Hindi. `styles/README.md` has the list.
- `@property` claims a name for the whole site, whichever file it is in: such a name begins with its component's
  (`--brand-near`, never `--near`), or another component's value of that name silently becomes a 0. The few that
  several components move are in `styles/motion.css`, and mean nothing else anywhere.

### 4. Components: small, separate, reusable

- One component, one file, one stylesheet it imports itself, after the shared components it uses.
  A file never styles another component or reaches into it: pass refs and callbacks.
- A shared component's own size and spacing are written `:where(.name)`: in the built site its
  sheet can come after the sheet of whoever uses it (not in `make dev`), and a plain class would then win.
- Look in `src/components` and `src/sections/parts` before writing anything. Extend with a prop
  rather than copy. The same thing looks and behaves the same everywhere.
- Marks, rules, arrows and icons are drawn with the logo's brush (`components/icons`), never a CSS
  hairline or a generic icon set where a brush version exists. A design names the marker (`flame`,
  `bead`); the page's `marks` say how it is drawn. The one exception is another brand's mark (WhatsApp, Facebook),
  which keeps its own true shape: `components/icons/BrandIcon.jsx`.
- Which drawing stands for which icon, on every page, is one list: `components/icons/iconSet.js`. A component asks by what it is for
  (`<PenIcon name="search" />`), and never draws a sign of its own; to change an icon, or the whole set, change that list. Signs that do more than a drawing can (quotation marks,
  the line of steps, a row's dots) are components, named in the same file (`SIGNS`), which also says what is no icon. Other sets are tried whole (8).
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
- In Safari a mouse's clicking wheel glides, for up to 400 ms after a notch (`lib/softWheel.js`). Script that moves the page at once
  (`behavior: 'instant'`) wins over it; so does a press or a key.
- From page to page the old one melts into the new (`layouts/page-fade.css`). To and from an article the old one goes first, then the new
  one comes (`layouts/breath.css`): a page asks for it by `change="breath"` on its `SiteLayout`. A picture that is pressed has a way of its own (`components/talks/wayOver.js`).
- Reduced motion is one policy: nothing travels, light still changes. Every distance is multiplied
  by `--motion`. A wipe that can't stop says what it does instead under a `Reduced motion:` comment.

### 7. Accessibility is part of done

Everything works by keyboard: focus opens panels, Esc closes them, focus follows and returns. Use
`aria-current`, `aria-expanded`, `aria-controls`; what is hidden is `inert`. Photographs have alt text
from `images.yaml`; decoration has none.

### 8. Studies

A page's look is what its MDX says. Other designs are tried on its study page, `/study/<its address>`.
A talk's own page has one too, `/study/talks/<slug>` (`src/components/talks/read/README.md`, `next/README.md`), and an article's,
`/study/articles/<slug>`: every part of it, from its head to its end (`src/studies/article/ArticlePart.jsx`).
While you work (`make dev`) four words stand low in a corner of every page, `Studies`, `Playground`, `Board` and `Tasks`: the ways there. The number of what waits for the owner stands at `Board`. The heads of `/playground`, `/board` and `/tasks` lead to one another by the same three words (`src/studies/toolWays.js`, `playground/tools/ToolLinks.jsx`).

- **The panel:** Studies opens it: one line for everything that can be changed on this page, in the page's order and in
  plain words (`src/studies/parts.js` has the names), with what is chosen, in gold where it isn't the page's own. On the
  page itself there is nothing. Going over a line draws a line round its part of the page; a press opens its designs, which
  the arrow keys go through. The other way round, the line is lit whose part is under the pointer. What has one choice isn't
  listed. What a design is made of in the playground (9, `uses`) is linked under its designs. A tool, so a plain chevron and no brush (`src/studies/tool.css` is the look of every tool).
- **The address says what is chosen**, so a link shows it: `?faq=ask`, `?theme=valley`. Where a page has two
  sections of a kind, `?faq.<id>=ask` is one of them. `src/studies/choiceGroups.js` lists what there is.
- **Ready looks,** the panel's first line where a page has them: several choices kept together under one name, `?set=ink` for short; a choice written beside it wins.
  To keep a combination, add its name, a sentence and its choices, as the address has them, to its kind of page in `src/studies/looks/readySets.js`: every part, also what is the page's own today, so that
  the look stays as it is when the page changes. “Save this look” does so too.
  The owner keeps their own with “Save this look”, on any page that has a study: they lie in `tasks/looks.json`, for you to read, and are asked for by their names just so.
  Never write there by hand while a server runs; to try it, work on a copy of the folder (`TASKS_DIR`).
- **A section of several parts** (the talks: how one is found, how each stands in the list) has a line for each, and
  `?card=opens`. Its `<kind>.js` gives its designs by part (`parts`), as `STUDIES` does. The element that is a part says so,
  `data-part="card"`: that is all the page's own code knows of the panel. A new part has its name in `parts.js` too.
- **Icons are chosen as a set,** never one by one: `?icons=reed`. A set is one hand's drawing of every icon in the site's list, or says that it draws only some; `src/studies/icons/sets.js` has them,
  and says how one is added and how one becomes the site's own. `/playground/icon-sets` shows every icon of each.
  The set goes along as one follows links from page to page, wherever that page has a study (`src/studies/keepChoices.js`).
- **For a screenshot,** `?studies=0` leaves all of it out, on any page.
- Finished pages never import `src/studies`, and `make html` leaves all of it out.

To work on a design:

- **Try:** a new file in `src/studies/<kind>/` (a component, named like `FaqQuiet.jsx`, exported by name) and, in
  `src/studies/designs.js`, its import and a line in the kind's list of `STUDIES` (`quiet: [FaqQuiet],`, or
  `[FaqAsk, { surface: 'sand' }]` to try props of a design that is there). It takes the content the kind's
  `read` gives, and is in the panel by its name, after the page's own; the comment over its line is what the panel says of it. Nothing
  else. Never change a picked design to try something: add one beside it.
- **Pick:** move it to `src/sections/<Kind>/`, give it its island, add its name to the kind's
  `designs`, and name it in the page's MDX. An article's goes to `src/components/articles/look/`: its name and what the panel says of it to `parts.js` there,
  what draws it to that part's `Article….astro`, and its name to `content/site/articles.yaml`.
- **Set aside:** take its line out and move its files to `archive/`.

### 9. The playground

**How to add, how to remove**

1. Add: a folder, `src/playground/<name>/`, with a `piece.jsx` in it. It is in the playground by being there; no list names it.
2. Say in it which part of the site it is for, `part: ['talks/card']` (`src/playground/tools/places.js` has them; a new word makes a new part).
3. It takes nothing from another piece's folder: what two of them use is in `tools/shared/`, or in the site, where it belongs.
4. Remove: delete the folder. Nothing else names it: lists, counts and the studies' links follow.
5. One that goes to the site moves its component there, and its `piece.jsx` takes it from the site; the site never takes from here.

`/playground` shows the site's parts by the page they are on, and one part at a time, `/playground/<name>`: the thing alone and alive,
close up or on a phone, a tablet and a laptop; beside it where it stands on its page, and its alternatives, small. A press on one brings
it large, and plays what it is about. All else (states, movements, speed, grounds) is behind “More about it”. Like the studies it is
there only in `make dev`: finished pages never import `src/playground`, and `make html` leaves it out. The same components are on the board (10), where
the owner says what they think of them.

- **Design here** what is one component, an animation or a transition. **Design in a study** (8) what is a section or a
  page's look: how it stands among the page's words and beside its neighbours is half of it.
- **What a piece says** is told in full at the top of `src/playground/tools/pieces.js`:

  ```jsx
  export default {
    part: ['talk/play-ring'],
    tab: 'The ring',
    names: { gold: 'Gold ring with a bead', plain: 'A plain circle' },
    notes: { gold: 'The bead goes round once in a talk. Watch it as you press.', plain: 'Only the sign: the quietest.' },
    plays: ['paused', 'playing'],
    uses: { gold: '/study/talks/<slug>?read=dusk' },
    on: ['night', 'paper'],
    states: { paused: {}, near: { as: 'hover' }, playing: { isPlaying: true } },
    ways: [['paused', 'playing'], ['playing', 'paused']],
    versions: {
      gold: ({ go, state, ...props }) => <PlayRing {...props} onClick={() => go(props.isPlaying ? 'paused' : 'playing')} />,
      plain: …,
    },
  };
  ```

  Each field begins a line, and those that say what it is (all but `states`, `ways`, `versions`, `draw`) are written out: they are
  read before the file is run.
- **Its words are for someone who sees it for the first time:** `tab` and `names` say what one sees (“Video steps aside”), not what
  it is called in the code. A video is a “video”, never a “film”. `notes` has a sentence or two for each version: what is different in this one, and what to watch. Look at it
  before you write that, and again when you have changed it. Several pieces of one part are tabs beside each other.
- **Where it stands:** `uses` is the address it is seen at, or one for each version: a page's address says it is on the site, a
  study's that it is being tried, `{}` that it was not picked. Without it, it is being tried here. `picked: 'thread'` says which
  version was chosen, until it is there. Keep it true when it moves. What is on the site comes first by itself.
- **States** are props. `as: 'hover'` (`active`, `focus-visible`) shows the component's real `:hover` with no pointer on it:
  write nothing for it in the CSS. `go('playing')` says that a press on it has taken it there.
- **Only the thing itself is seen.** Where more is drawn (one card of a list), `shows`, a selector, says what that is: the picture is cut
  to it, and its neighbours go pale. A small thing is drawn larger, with its true size a press away.
- **The first look tells the most.** `plays` is the way that shows what it is about: it is played at every press on a version. `tile:
  { state, on, width }` is how it is seen where its first state doesn't tell the alternatives apart; `tile: { at: 0.45 }` holds the small
  pictures in the midst of that way, where they differ in how they move. `node src/board/stills.js <name>` takes the board’s small pictures anew.
- **Each version stands in a window of its own**, as wide as the real one and made small: `vw` and media queries are the page's,
  and a mistake in one shows there and nowhere else.
- **A whole page is read at full size:** a piece with `wide: 'page'` and `screen: true`, and no `shows`, has “Full page” beside the screens, `?room=full`: it lies over the whole
  window, and low in the corner, as Studies is, “Designs” (or D) shows all of it in three levels: the designs, each a page of its own, the picked one first; what was changed in one (a section, only the pictures,
  the whole page); and the variants of that, beside the page as it is. “Earlier designs” and the archive lie under them. A press, like the left and right keys, which stay among the variants of one part, shows a version at
  the part that is different, and what moves there begins then. “Compare” (or C) goes to the one it was made from, at the same place, and back. What nobody has looked at yet is “new”. Without a `version` in the address
  the list is open from the start. Esc closes it.
- **A variant of a design** has its line in `changes`: `'ridge-linga': { part: 'initiation', says: 'The light becomes a Shivalinga' }` (`pieces.js` has the rest: `parts` and their `kind`, `from`, `called`, `at`, `aside`).
  Without `part` it stands as a design of its own. Then `node src/board/stills.js <name>` takes its small picture at that part. A link that leads there ends in `&part=own`; without that, at the top.
  Once one is no longer worked on, its name goes into `aside`; once one is picked, into `picked`.
- **The owner judges there,** at the bar or in the list, and what they press wins over `aside`. Only they do: never set a rating, or write to `tasks/ratings.json`. *Good*: they like it; build on it, but it is no order to put
  it on the site. *Not*: they don't; make nothing more of it unless they ask. *Archive*: it is out of sight; we no longer propose or polish it. Its files stay where they are.
- **The address says what is on show** (`src/playground/tools/look.js`), for a link or a screenshot:
  `/playground/button?version=text&state=pressed&on=night`, `?room=phone` (`tablet`, `laptop`, `all`, or a width: `560`),
  `?way=near.pressed&speed=0.1`, stopped in the middle, `&speed=0&at=0.4`; `?tools=0` is the piece alone. Speed reaches CSS and `el.animate()`; what a script draws by the clock, and
  its timers, keep their own pace.
- **Look at all of it** before it goes to a page: every state on every ground it will lie on, each way at ¹⁄₁₀, reduced
  motion, all three screens and `?room=360`.
- **Once one is picked** its component moves into the site (4) and the others go, to `archive/` if they are worth keeping. There
  is never a second copy: until a page or a study uses it, it lives in its playground folder; from then on, in the site.

### 10. The board

`/board` is the one place where the owner sees what waits for them, what is being made and what is done, with every component alive beside it. They
look, and press “Looks good”, an answer, or write what they think. (`/tasks` shows the same files as a plain list.) Both are there only in `make dev`,
and `make html` leaves them out. Each task is a file, `tasks/<name>.md`, in the main copy of the repository, not in a worktree. The folder is not in
git: the repository is public, and these are notes. How the board is made: `src/board/README.md`.

**Keep your card up to date. This is for every agent, Codex too,** with `node src/board/card-file.js` from any worktree (`--help`):

1. As you begin something the owner will want to see, `new "Title" --part talk/share`: it is Being made. A new component has a card by itself, as
   soon as its folder is there; give it a task, so that the owner knows what it is for.
2. When it can be looked at, say so: `say <card> "What was done" --state review`. It is For you.
3. The owner has answered: do it, and `say` what you did, with `--state review` again.
4. “Looks good” of something that is on the site makes it done. Of a version that isn’t (`on: piece/version`), the task goes to Being made: put that
   version on the site (9, “Once one is picked”), `say` so and set it `done`, for the owner has said it.

**Before you begin,** read what the owner said: `node src/board/card-file.js` prints all that has no answer yet (so does
`make tasks`). Do that before anything else on that task. The command also prints what they called good, not good, or put into the archive among a page's designs (9), until you say `heard`:
do so once you have taken it up, for no other agent is told again. A comment they write beside a design is in the task “Diksha: your comments on the designs”, with `on: piece/version`; answer it with `say <card> "…" --on piece/version`.

**The file** is written by that command or by hand, and is on the page at once. Codex signs `--as Codex`; what the owner said in the chat is `--as You`.

```md
---
title: Search results as cards
state: review
area: Talks
part: talks/found
changed: 2026-12-27 10:59
links:
  - { name: Search for “anger”, to: "/talks?q=anger" }
pictures:
  - { file: search-open.jpg, says: "After pressing Details" }
references:
  - { file: leaf.jpg, says: "This green" }
ask: Should this become the default?
answers: ["Yes, make it the default", Not yet]
---
Each result looks like a normal video card. “Details” shows everything that matched.

## Feedback

### You, 2026-12-27 14:32, on found-card/quiet

> The word is hard to see when the photo is bright.

### Claude, 2026-12-27 15:10

It lies on a darker line now. Look at the second picture.
```

- **The name** of the file is letters, figures and hyphens. `title`, `state` and `changed` are always there, the rest where it helps.
  `area` is one of those in use, if one fits. Words with a colon, a comma, a `#` or a question mark in them stand in quotation marks.
- **`part`** is the component it is about (`src/playground/tools/places.js` has them), and `on`, if it is about one of its versions, which:
  `on: found-card/quiet`. Without a `part` it is a card by itself, on the page its `area` names.
- **Its words** are for someone who doesn’t program: two or three short sentences, what one sees and what to try. What
  you couldn’t check is said there too.
- **Links** lead to the very thing: an address of this site from its slash on (`/study/talks?more=rests`), or a whole one.
- **Pictures** lie in `tasks/pictures/`, a .jpg at most 1500 wide (the command makes it so), one to three, each cut to what it is about; a new
  one has a new name. `references`, in `tasks/references/`, are pictures of ideas.
- **`ask`** is one question the owner is to decide, `answers` its choices, a few words each. Without `answers` it is answered in words.
- **`state`** is `progress` while you work on it, `review` when it can be looked at. `done` is the owner’s to say: “Looks good” does
  it (4 above says when not), and is written there as their words. What is done with is moved to `tasks/archive/`. Nothing is deleted.
- **`## Feedback`** is last in the file. The owner’s words are under `### You, <when>`, each line behind a `>`, and are never changed.
  Once you have done what they say, add your own entry, set `state: review` and `changed`, and bring the pictures and `ask` up to date.
  Only that entry says it is answered: write one when an approved thing has landed, too.
- **By hand, change only the lines you mean to,** in the file as it is at that moment: the page writes to it as well.
- **A mistake in a file** is shown in its place: look at `/board/task/<name>` once you have written one. Give the owner that address too.

### 11. Leave it cleaner, and check

- Remove dead code, unused CSS and images, and anything written twice. Keep comments true: they say
  why, briefly, in plain words.
- **No tests.** This is a demo website: don't write tests, and don't run or extend the ones in `checks/`.
  Instead, make sure it builds (`npx astro build`), and look at what you changed in the browser, on a phone's
  width and a laptop's. No errors or hydration warnings in the browser's console.
  `make dev`, the owner's, has React as visitors get it, for its true smoothness; it says little of what is wrong. So look for
  warnings with `npx astro dev --port …`, and judge a movement with `LIGHT=1` before it (or on the built site).
- Say plainly what changed on purpose, and what you haven't checked.
- This is a demo: what is finished, builds and has been looked at goes straight to `main`, without waiting for a yes. No other branch is pushed.
  The repository is public: first see that nothing private goes along (`tasks/`, spreadsheets, names, paths of a computer).
