# Changelog

What changed in the saadho.org prototypes, newest first. Design studies live in
`../../saadho-animations`; changes there are listed where the site uses them.

## 2026-12-20: A lighter end to the night's page

### Changed
- Mahashivratri's Inner Preparation is now `pane` (the page's card is its photograph, its name
  and link on a pane of milky glass at its foot, the words beside it), and its Contribution
  `dock-night` (the terms as rows by a flame; the figure and the call on a pane of the page's
  night that rides the screen's foot while they are read, then settles after them). `path` and
  `offering` stay in the study; nothing is archived.
- The closing call is chosen like a section: `CLOSING_DESIGNS` in `sections.js`, a page's
  `closing.design` (both pages: `linga`, unchanged) and `?study=1&closing=<name>`, with a row in
  the study switcher; the archive's closing chapter reads it. The flame lit in its lamp is
  `closing/ClosingMark`, shared by the closings.
- `Quote` may be signed with the brush (`sign="brush"`) and set from the right (`align="end"`).

### Added
- Studies that rebalance the page without another painting: related `notice`, `portrait`,
  `diptych`, `layered`; contribution `card`, `band`, `aside` (centred on a phone), `bar`,
  `margin`, `headline`, `dock`, `held`; closing `word`, `card`, `horizon`, `tiles`, `facing`.

## 2026-12-19: The night in paintings

### Changed
- Mahashivratri's Registration & Participation is now `line` (the steps as quiet columns on
  one brush stroke, the flame at the arrival). Inner Preparation keeps its card (`path`) and
  the Contribution its `offering`; the other studies stay in the study, nothing archived.
- The night's scenes on a laptop take turns either side of the thread and the words, centred
  under the head, each painting centred on its words, so they no longer stack down one column
  with their glows touching (from a 58rem container; every scene to the right, with more room
  between moments, below that and in the study `?flow=scenes-beside`). Phones are unchanged.
- Mahashivratri's flow is now `scenes-rising` (the sunrise scrolled through at its foot) with
  the wide daybreak, and the poem stands on the wide dawn, the sun risen higher. The earlier
  16:9 pair stays in the study (`?daybreak=together`, `apart`, `off`); nothing is archived yet.
- The night's scenes stay Mahashivratri's flow. The vigil and the three studies that showed
  them one painting at a time (`held`, `drift`, `lantern`) are set aside in the archive
  (`src/archive/program/flow/`, with their hooks).
- Mahashivratri's night and poem are now its painted night: the flow in `scenes`, its daybreak
  the sunrise and the night's end in one painting (the culmination without a scene of its
  own), and the poem as the `prayer` card on the dawn. The hymn and the daybreak `apart` and
  `off` stay in the study (`?verse=hymn`, `?daybreak=apart`).
- Spacing where the program pages ran thin or hollow. Below the hero, the passage (`shrine`)
  takes the bottom bar's room, which the hero keeps under its facts on phones and tablets, back
  from its own top, so the two no longer stack into a hole of dark (Mahashivratri and
  Panchakshari, 210 → 140px on a phone; laptops unchanged). The scenes keep half their top
  after another night section (one dark, no change of surface between them). In the passage,
  a centred quote's paragraphs have more room between them, and his words and ours are a
  head's gap apart. A letter that ends on its voice no longer adds the letter's gap to the
  section's own padding (Panchakshari's passage now meets the mantra in the page's usual
  rhythm).
- The night's scenes graded into one set by `scripts/build-night-flow-scenes.py`, which makes
  their web copies from the originals: Dhyan's orange cloud calmed to the set's amber,
  Prasadam's cool haze warmed to plum, Kirtan given a heart, Abhishekam's pale light and
  Yagya's hot flame brought to the middle; the originals unchanged.
- The night's sunrise and the poem's dawn graded to one morning by the same script: the
  transition's coral calmed toward rose and its orange toward apricot and honey, the poem's
  mountains a little deeper and warmer; the night and both papers exactly as painted.

### Added
- `scenes-rising` (flow, now Mahashivratri's): the night's foot as a sunrise the reader scrolls
  through. As the dawn comes up the screen its sky stays night while the sun's own light comes
  up in the fold of the mountains, then swells, spreads along the ridges and rises a little as
  the night lifts from the horizon upward. The scroll drives it (a view timeline), once, on the
  way down: it holds where it has come (`flow/useSunrise.js`), so going back up never sets it,
  and a dawn reached in a jump or under reduced motion has simply risen. Without view
  timelines it rises by itself as the dawn comes into view.
- Quiet studies for the three sections after the sunrise, planned for the page's balance (no
  paintings, type first, at most one mark each, no motif repeated between neighbours):
  Inner Preparation `sankalpa`, `print`, `measure`; Registration & Participation `line`,
  `rows`, `sentence`; Contribution `terms`, `count`, `settled` (`?study=1&related=…`,
  `&process=…`, `&contribution=…`). The page keeps its own until one is picked; nothing is
  archived.
- Three studies of the night's flow that show one painting at a time, from the same content
  as `scenes` (`?study=1&flow=held`, `drift`, `lantern`): `FlowHeld`, the night held on one
  stage, each moment brought onto it by a screen of scroll, its painting large; `FlowDrift`,
  one sky behind the section that takes on each moment's painting as its words are read and
  sinks back to night between; `FlowLantern`, the moments as words on the thread with one
  painting that follows the reading, beside them on a laptop and in a band under the header
  on a phone. Each changes slowly going down and quickly going back up, and at once in a leap.
- `FlowScenes` (flow `scenes`), a study from the client's concept for Mahashivratri's Sacred
  Flow of the Night (`?study=1&flow=scenes`): a small watercolour scene glowing in the dark by
  each moment (under its words on a phone, beside them on a laptop), the moments on one thread
  of the brush lit by embers, the culmination by the flame, and the section's foot a daybreak
  from edge to edge, rising behind the culmination's sunrise, that runs on into the poem's
  paper. Reached as the reader comes down: the
  thread painted down to each moment, its ember put down, its words brought up from the dark,
  its painting lit as it comes into view.
- `hymn-dawn` (verse): the hymn on the dawn's warm paper over its painting, the mountains along
  its foot (`?verse=hymn-dawn`; with `&flow=scenes` the night runs on into it).
- `VersePrayer` (verse `prayer`), a study from the client's concept: the poem centred as a
  prayer card on the dawn's paper, the title and the close in the clay, the lines in the sans
  wrapping into even halves on a phone, the name in spaced capitals, the dawn's mountains along
  its foot (`?verse=prayer`).
- The concept's own thread and ember, traced into vectors in their copper and gold by
  `scripts/trace-night-flow-marks.py` (`flow/marks/`), mark the scenes' thread. As in the
  concept, the thread dims as it comes to each ember and brightens as it leaves it.
- Section's `foot`: a painting along a section's foot from edge to edge (the hymn on the dawn
  and the prayer share it; the hymn looks exactly as before, compared in screenshots).
- A `wide` daybreak in the study (`?daybreak=wide`): the transition and the poem's dawn painted
  wide (3:1), the sun risen higher under the poem, each framed on its sun. A painting may now
  carry its size (`backdrop.width` / `height`), and Section's `foot` takes its shape on a wide
  screen, so it lies low on a laptop; its `focus` sets how much room the section keeps under
  the words. (The transition's band takes the same shape with the sunrise study.)
- A Daybreak row in the study (`?daybreak=`): `apart`, the culmination's sunrise and then the
  daybreak (the content's); `together`, the two in one painting, the dawn rising straight out
  from under the culmination's words; `off`, the night ending where the poem begins. Without a
  daybreak the scenes draw no dawn at all. The dawn reaches up behind the culmination either
  way.

- Things arrive once, on the way down (`useArrival` / `useArrivals` in `lib/hooks.js`, and one
  policy in `base.css`): what the reader did not see coming, passed above the screen or reached
  in a leap (a jump to a section, the page reopening part way down), is simply there,
  so scrolling back up or landing anywhere shows everything plainly, with nothing fading, wiping
  or waiting. The shrine's painting and lamp, the hymn's tripundra, the night's scenes, its
  thread, embers and words, and the prayer's lines arrive this way. The night's paintings and
  the poem's mountains are fetched with the page at low priority, so none is late.
- The night's thread now runs on from each moment as it is reached, toward the next, over a
  long, slow stroke, so the line leads the eye on instead of waiting for the next moment; the
  ember is put down with its words.

### Fixed
- Reveals skipped on a brisk scroll: on a 120Hz screen a trackpad moves the page a little every
  8ms, which the leap test read as a jump, so the paintings appeared at once instead of coming
  up. A leap is now only a single step of more than a screen (a jump, the page reopening part
  way down); scrolling at any speed plays everything.
- A hairline where the daybreak met the poem, on screens that round the join between two
  pixels: the flow's own ground now ends in the dawn's paper under its foot, and the dawn
  reaches a pixel up under the section before it.
- The paintings: seven scenes, the daybreak and the poem's dawn, each with its prompt and every
  version in `ref/paintings/mahashivratri/` (`night-flow-*`, `grace-of-shiva-dawn`), web copies
  in `src/paintings/night-flow/` and `src/paintings/grace-of-shiva/`. A prompt for the thread's
  embers in the brush style, `ref/icons/mahashivratri/night-flow-markers`, where the concept's
  own marks are kept.
- Content: a flow moment, a flow and a verse may carry a `backdrop`; the vigil and the hymn
  leave them out, so the page looks as before.
- `--night-deep` (the page's night in shadow, which the scenes are painted into) and
  `--paper-dawn` (the warm paper the dawn paintings come to) in `theme.css`; Section's `dawn`
  surface.

### Changed
- Ornament's `stretch="down"` lays a rule down a run: the vigil's thread and the pillar's light
  share it in place of their own copies (both look exactly as before, compared in screenshots).

## 2026-12-19: The archive, by what each part of a page does

### Changed
- The archive's gallery (`#/archive`) reads as a catalogue. An index first, every part of a
  page named for what it does (Passage, Verse, Mantra, List, Rhythm, Schedule, Order of the
  event, How to join, Contribution, Questions, Related page, Closing call, Looks, Footer), with
  its code name, how many designs are set aside and what it is for, grouped in the order a page
  runs. Each chapter says what that part is for, shows the designs pages wear in its place now
  (each a link to see it there) and the ones set aside (each a jump to its exhibit). Every
  exhibit has a plate: its name, its place in the chapter, a line on what it looks like and
  whose words it is drawn with, and a way back. The looks have a chapter of their own, each
  option with its line, chosen in place; the Archive pill also goes to any chapter. Under the
  header the archived section navigator is the gallery's way about, on by default: it names
  the kind of section in view, from Passage to Footer, with every chapter a tap away, and lands
  the gallery's jumps clear of itself (`?sectionnav=off` hides it).
- Each archived kind's `designs.js` has `NOTES`, a line per design; the archived themes, bar
  looks and menu icons carry theirs in `archive/designs.js`. The gallery's parts are in
  `src/archive/gallery/`, each with its own stylesheet.

## 2026-12-19: Pages name their designs; the archive

### Added
- The archive, a gallery at `#/archive` of every design set aside, each drawn with a real
  page's content (`src/archive/`: `ArchivePage.jsx`, its words in `content.js`, `samples.js`,
  `assets.js`, `designs.js`). It is loaded lazily, so none of it ships with the pages;
  `routes.js` holds the only import. Each exhibit sits in an `ExhibitBoundary`, so a design
  that no longer draws says so and the gallery stands. Its Archive pill tries `?theme=` (with
  the archived `marigold`, `snowline`, `deodar` and `original`), `?tabbar=`, `?menuicon=`,
  `?sectionnav=` (off, on, join) and `?navmark=` over the whole gallery.
- `design` on each section in a page's content, naming how it is drawn. `SECTION_DESIGNS` in
  `components/program/sections.js` replaces `SECTION_KINDS`: each kind lists its live designs
  by name, the first its default. `normalizeProgram` falls back to the kind's first, with a
  development warning, when a section names none or one the kind lacks.
- `variant(Component, fixedProps)` in `lib/variant.js`: a named design that is a component
  with some props fixed (`ask-dark` is `FaqAsk` on the night, `gold-lit` is `ListCarousel`
  lit in gold).
- `barLook.js` (`BAR_LOOK`, `brush-contrast`): the bottom bar's one look for every page, put on
  `<html data-tabbar>` by `App.jsx` before first paint.
- A section "Studies and the archive" in `AGENTS.md` (§9), and a bullet in §2 that a page
  names its own look.

### Changed
- Mahashivratri and Panchakshari name their designs. Mahashivratri: prose `shrine`, flow
  `vigil`, verse `hymn`, related `path`, process `ledger`, contribution `offering`, faq
  `ask-dark`, theme `nightfall`. Panchakshari: prose `shrine`, mantra `mandala`, list
  `gold-lit`, steps `vibhuti`, schedule `days-light`, faq `ask-dark`, theme `dusk`. Both look
  exactly as they did before (full-page screenshots at 390, 1024, 1240 and 1440 match pixel
  for pixel).
- `ProgramPage({ content })` draws each section in its design. Its `sections`, `Closing` and
  `heroLook` props are gone; `ProgramClosing` is the only closing call.
- The study layer moved to `src/study/` (`study.js`, `StudyProgramPage.jsx`,
  `StudySwitcher.jsx`, `study-switcher.css`, `theme-studies.css` with `valley` only,
  `shrine-studies.css`). `StudySwitcher` is generic (it takes rows), and the archive uses it
  too. What can be tried now: `?<kind>=<design>` for any kind with more than one design,
  `?theme=` (`dusk`, `nightfall`, `valley`), `?shrine=` and `?tz=`; `?study=1` shows the
  switcher, whose rows appear only where there are two or more choices.
- Satsang ends in the painted footer, like every page; `HimalayaFooter` is archived, and
  `scripts/sync-himalaya.mjs` now writes `src/archive/footer/footer-scene.svg`.
- Satsang, like every page, has the one bottom bar look (`tabbar.css` as the base,
  `tabbar-brush.css` the painted bar; the Menu drawing is `logo-waves`): there from the top of
  the page, so on phones and tablets the hero's words rise to make room for it, as on the
  program pages. The other looks and drawings are in the archive.
- The section navigator is archived (`src/archive/nav/section/`) and no page draws it, so
  `App.jsx` no longer pairs the header's tone with a docked navigator. Pages keep their
  `sectionNav` and `navLabel` content for it.
- Assets only archived designs use moved into `src/archive/` (`assets.js`: `LISTENING`,
  `PAINTED_ICONS`, `TEAL_GOLD_ICONS`, `GROUNDS`; `paintings/`, `photos/`). The lit gold icons
  stay live as `GOLD_ICONS` in `src/assets.js`.
- Scripts point at the new places: `trace-tab-brush.py` (archived drawings to
  `src/archive/nav/brush/`), `trace-gold-icons.py` (unlit to `src/archive/paintings/gold-icons`,
  lit to `src/paintings/gold-icons`), `build-ground.py` (the teal grounds to
  `src/archive/paintings/`), `build-element-paintings.py` (to
  `src/archive/program/mantra/paintings`) and `sync-himalaya.mjs`.
- `AGENTS.md` and `README.md` follow the new structure.

### Removed
- The hero's watercolour look (`PageHero` has no `look`), and `FactStrip`'s `tone`.
- The page watercolour wash and mountains: `src/components/watercolor/` (`WatercolorEdge`
  is kept in the archive for the archived `StepsDusk`), `Section`'s `edges` and
  `scripts/build-watercolor.py`.
- The study rows and parameters `?hero`, `?wash`, `?mountains`, `?sectionnav`, `?navmark`,
  `?tabbar` and `?menuicon` on program pages. The last four now belong to the archive's
  gallery.

## 2026-12-19: A process kind, three verse studies and a strung vigil

### Added
- The `process` section kind: a few steps taken in order towards an outcome, with no days,
  unlike `steps` (`ProcessSection` in `programContent.js`: `intro`, `steps` of `title`, `text`,
  `label` and `icon`, then `cta` and `note`; the last step is the outcome). Registered in
  `sections.js` with its plain baseline `ProcessPlain` (an ordered list, the label in clay over
  the title and words, then the call and a note); Mahashivratri's registration uses it. A step's
  `icon` is a painted gold icon's src, drawn in the place each design keeps for one. Four
  designs are a study (`?process=`, `STUDY.process`, in this order): `ProcessPatrika` (the
  default: on the night, paper cards with their flaps folded to a point, a dab of kumkum put on
  each as it is reached, the outcome sealed with vermilion lac and the tripundra painted into
  it), `ProcessLedger` (on the sand, rows between brush rules, a large numeral in its own
  column, rule and numeral drawn as each row is reached), `ProcessPath` (the steps as waypoints
  on a path of brush strokes up the foothills to the ashram's lamp, each stretch measured by
  `usePathLegs`) and `ProcessThreshold` (each step a round-arched doorway, the last opening onto
  the lit sanctum).
- Three studies for the `verse` kind (`?verse=`, `STUDY.verse`: `pillar` the default, `hymn`,
  `pothi`, then `chant` and `plain`): `VersePillar` (on the night, the poem on a pillar of gold
  light, each line coming into light as it is reached), `VerseHymn` (on the sand, lines flush
  left in a centred block, the tripundra before a larger last line, the name signed flush right)
  and `VersePothi` (on the sand, the poem on a long pale-gold manuscript leaf, upright on a
  phone). `?study=1` has a row for each of the two kinds where the page has them. `VerseChant`
  is still the registry's.
- Three studies for the `contribution` kind (`?contribution=`, `STUDY.contribution`: `lamp` the
  default, `lamp-night`, `split`, `pass`, then `offering` and `plain`): `ContributionLamp` (the
  amounts in a round-headed alcove of the night cut into the paper, a flame put down on its sill
  and its light rising, each figure warming into gold; `lamp-night` sets it on the section's own
  night), `ContributionSplit` (an editorial spread, the figures large in one column and the words
  in the other, a mala of beads between them, as many as fit, `useFitCount`) and
  `ContributionPass` (a paper card and a stub of the night along a cut tear, the figures in gold
  and the call across the stub).
- The prompts for the client's painted icons, beside those for the paintings, in `ref/icons/`
  (indexed by page, a folder per prompt with its `prompt.md` and `results/`).

### Changed
- `FlowVigil` is strung by the reader's scroll: the thread's tip follows a line low on the
  screen (a `view()` timeline per segment), each bead is put down as the thread reaches it, and a
  moment's words come into full ink before it rises past a fifth of the screen. Once at rest a
  moment is strung and stays (`useStrung`, via `afterAnimations`, which replaces `useStringing`),
  and the culmination's flame is lit with the dawn behind it. Without view timelines each moment
  is strung as it comes into view, those arriving together a `--dur-draw` apart.
- `ProseLetter` on laptops splits into two columns (the head left, the text right) only when
  the letter has opening lines. Without them it keeps its one centred axis there, as on a phone,
  the voice a little wider (`--letter-voice-w`, 36em) than the paragraphs (`--letter-w`, 28em);
  `ProseShrine`'s stroke under the title is set from the left only in the split.

## 2026-12-19: Mahashivratri 2027, the default page

### Added
- The Mahashivratri 2027 page (`src/pages/program/mahashivratri.js`, from
  `ref/Mahashivratri 2027.docx`), drawn by the program template with the section navigator off.
  It is now the default: `/`, `#/programs/mahashivratri` and any other address show it,
  `#/programs/panchakshari…` shows Panchakshari and `#/satsang` Satsang. Both program pages are
  drawn by `StudyProgramPage`, so `?study=1` and its other parameters work on both. It is the
  first page under Programs in the navigation (`navData.js`).
- Page themes. A page's content names its theme (`theme`, read by `normalizeProgram`; `dusk` when
  it names none) and `ProgramPage` applies it with `usePageTheme` (`src/lib/pageTheme.js`), which
  puts it on `<html data-theme>` before paint, so the header and footer wear it too. `theme.css`
  has a new "Page themes" block holding `dusk` (moved unchanged from `theme-studies.css`) and the
  new `nightfall`: the violet night after dusk, taken from the poster, with the night a
  plum-violet, the gold the poster's lettering, the words on it rose-cream and lilac, the sand a
  faint rose, and `--night-painted` (`#1D1427`) the deeper violet the page's paintings are
  painted on; the paper stays the footer painting's paper, so the painted footer still joins
  without a seam. `?theme=` falls back to the page's own theme; `THEMES` is now dusk, nightfall,
  original, valley, marigold, snowline and deodar (`original` is only a name with no CSS, which
  shows the base palette). Satsang has no theme.
- Four section kinds, each with a plain baseline kept beside its design, registered in
  `sections.js`, with typedefs and checks in `programContent.js`: `flow` (`FlowVigil`: the night
  as a mala on a ground that follows it, each moment a bead strung as it is reached, the last
  a lit flame), `verse` (`VerseChant`: the poem one line to a row, each line coming into full ink
  as it is read, the tripundra painted under the title), `related` (`RelatedPath`: the page the
  words point to as one quiet card with its photo) and `contribution` (`ContributionOffering`:
  the amounts, then five rudraksha beads told from the guru bead outward).
- The hero's `byline` (`PageHero`, typed in `programContent.js`): a short line in the serif close
  under the title (`t-statement-m`), as the poster sets "With Gurudev Sri Anish", arriving after
  the title's words and hidden, like the lede, on short phones. A hero without a lede sets its
  title as a name (`hero__title--wide`): on one line where it fits in about half a laptop's
  screen, so the photo keeps the other half for its subject. Mahashivratri's hero has the title,
  the byline, the call, and the document's three facts (date and hours, venue, seats; the
  contribution has its own section); it has no lede, as the document has no paragraph for it.
  Heroes with a lede (Panchakshari, Satsang) are unchanged.
- On phones, an odd number of facts gives the first, which leads, a row of its own (`FactStrip`),
  so the rest pair up; four facts are unchanged.
- A closing call's `quote` (`{ text, name }`): someone's words that `ClosingCall` signs the page
  off with after the call. A steps section's `intro`: its head's lede, passed on by every steps
  design.
- Two brush ornaments from `saadho-animations/ornaments`, `tripundra` (Shiva's three bands of ash
  with the bindu, painted on from the left, the bindu last) and `bead` (a rudraksha bead), synced
  by `sync-ornaments.mjs`.
- The hero's photo, `PHOTOS.abhishekam`: Gurudev at the Maha-abhishekam, the kalash pouring onto
  the Shivalinga (`assests/gurudev/6-9950-08ae4a4b.jpg`, 2560px, kept at 85%), with the room's
  dark carried on to its left and below it and its far right cropped
  (`src/photos/abhishekam-hero.jpg`): on laptops he stands beside the words, on phones his face
  sits in the top third above them with the kalash pouring beside him, and no words cross his
  face at any width.
- The passage's painting, `PAINTINGS.lingaGlowViolet` (`linga-glow-violet.png`: the Shivalinga of
  `linga-glow-dusk.png` repainted on the violet night, under its own key so the shrine and theme
  studies leave it alone). The prompts for the paintings, one file each
  and indexed by page, are in `ref/paintings/` (`README.md`).

### Changed
- The `ProgramContent` and section typedefs moved from `panchakshari.js` to `programContent.js`.
- `useReadTo` moved into `lib/hooks.js`, shared by `ProseKindle` and `VerseChant`.
- `theme-studies.css` keeps valley, marigold, snowline and deodar.
- `StudyProgramPage` sets `data-shrine` only when the content has the Shivalinga's passage, so
  Mahashivratri, which has none, is no longer given a shrine's night.
- The keyboard focus ring takes the gold (`--ochre`) on dark grounds (`data-nav="dark"`), where
  the clay ring was too faint to find (`base.css`), on every page.

### Still to come
- The pillar paintings are being explored for the passage's painting (the Shivalinga's is on the
  page now), and optionally a dawn painting for the night's flow.
- The Form of Intent page, which the page's call points to (`#/programs/mahashivratri/intent`).

## 2026-12-18: The footer's valley without the tree

### Changed
- The painted footer's valley no longer has the tree reaching in from the left (its branch
  across the sky, its leaves and the flecks drifting off it, and its trunk over the left hill):
  the sky's cloud wash and the hill behind it are painted back in. `saadho-animations/footer`'s
  new `clear_tree.py` paints it out of a copy of the concept
  (`concept/golden-mountain-ashram-without-tree.png`; the original stays), and `build.py` traces
  that copy where the two differ, keeping the original's palette and frame, so the rest of the
  painting is unchanged. Synced with `scripts/sync-footer-painting.mjs`.

## 2026-12-18: The painted bar after the concept, and Menu's drawings

### Added
- The painted bar's Menu is the old menu icon, the logo's two waves (`WaveIcon.jsx`), painted in
  the client's brush (`?menuicon=logo-waves`, the default): the tracer bends two of Menu's
  strokes to the old icon's line and fills its shape with them (round ends, swelling middle, the
  shorter wave on top), so they carry the brush's grain, streaks and dry edges, and crosses them
  for its x, which closes the menu (in the bar as it steps away, and as the header's x while the
  menu is open). It takes the bar's paint as every icon does: ink on the cream page, gilded
  over the dark.
- Its other drawings stay to compare (`?menuicon=`, the Menu icon row of `?study=1`): `strokes`,
  the client's three strokes (the drawing until now); and, each brushed in gold by the client
  and traced (`../assests/tab-brush/menu-*.png` into `src/components/nav/tabbar/brush/menu-*.svg`)
  at the size of the row's drawings, `mark`, the logo's mark, its dot over two waves, in a light
  hand; `mark-bold`, the same fuller; and `waves`, two waves that close as the x painted beside
  them.

### Changed
- The painted bar's centre (`?tabbar=brush-contrast`) is a painted coin rather than a lit orb,
  matched to the client's concept on its dark, cream and rust bars: a face of deep vermilion
  (sindoor laid over gold, deeper at its foot) with the paper's grain in it, its edge a quiet
  lip of its own colour. Its light and shade take their colour from whatever lies behind each
  part of it (the page above the bar's edge, the glass on the bar), not from the bar's tone: a
  layer of light brightens what is behind by a third under a veil of pale gold at a quarter,
  which cancels out on paper, so it glows gold where its top rises over a dark section (as in
  the concept), warms the clay band only modestly, and leaves the cream page as it is, with no
  orange outline or haze. Its shade beneath is a warm umber, seen on the cream and lost on dark.
  Its lotus is pale apricot gilded toward cream, a little larger.
- The icons carry no halo; their colour gives the contrast: a pale, luminous gold over every
  dark ground (night, teal, rust; apricot with ash, lit toward cream at the top), the words a
  paler gold; a warm dark brown on the cream page, the words to match; the current tab's in
  cream or rust, on a stroke of gold or vermilion.
- The brush is crisp at the bar's size: `scripts/trace-tab-brush.py` now cuts the paint into
  levels of its own strength (the weakest at 0.6, where it was filled almost flat, and thin
  paint still holds on the rust), smooths it along each stroke so its mottle reads as bristle
  streaks, deepens the light and dark inside a stroke, opens the slits between bristles, and
  keeps the faint wash from ringing the strokes; every drawing is traced again. The noise laid
  over the paint in CSS (it crossed the strokes like scanlines) is gone.
- The dark glass is deeper and richer (more saturated, dimmer), with a paper's fibres and
  mottle in it, and casts only a faint shadow above the bar's edge, so the page behind the
  coin's top keeps its own colour. The painted looks' glass is one pane whose filter, tint and
  foot ease with the bar's tone (`--brush-glass-filter`, `--brush-glass`, `--brush-glass-foot`),
  where two cross-fading panes let the page show sharply through the bar for a moment at every
  change of tone; the icons' sheen and the current tab's stroke ease with it too (their colours
  registered in `motion.css`).
- Checked over every ground of the program page in every theme, the section designs with their
  own bands, and Satsang, and through the changes of tone while scrolling.

## 2026-12-18: The chosen designs are the defaults

### Changed
- The program page opens with the client's choices, each now first in its study, the others
  kept to compare: the schedule on the paper (`?schedule=days-light`), the questions on the
  night (`?faq=ask-dark`), the painted bottom bar with its contrasting centre
  (`?tabbar=brush-contrast`), and the Ardhanarishvara behind the shrine
  (`?shrine=ardhanarishvara`). The mandala, the shrine passage and the lit carousel were
  already the defaults. The plain bottom bar is named (`PLAIN_TABBAR`, `default`) rather than
  being whichever look is first.

## 2026-12-18: The experiences' icons lit, with gold dust

### Added
- `?list=gold-lit`, now the carousel's starting design (also in the List row of `?study=1`):
  the experiences' gold icons drawn as the client's reference paints them, lit. Their paint is
  the reference's amber, deep orange in the shadows to pale yellow in the light
  (`src/paintings/gold-icons-lit/`, `GOLD_ICONS_LIT`): `scripts/trace-gold-icons.py` now also
  writes each trace in that amber, carrying every colour along the paint's lightness from the
  gold grid to the lit one (`../assests/gold-icons/wellness-icons-lit.png`), so the bowl, which
  has no lit painting, is lit like the others, and the set is matched as a whole to the lit
  painting's mean colour. The study finds each icon's lit twin by its file, so a page left open
  while the dev server re-stamps an icon's src still shows the lit one. Each icon gives off a soft orange halo round its
  strokes, brushed on with it, light enough that the strokes stay crisp (`--pigment-ember`;
  gold light on the dark mixed toward olive). Each comes to rest in a cloud
  of the client's midnight mist on the page's own night, one across the row's places (round the
  icon on a phone, an even band behind two or three), still as the icons pass over it, while the mist inside drifts the same way at a fifth of the row's
  speed, so it lies further back (a parallax on the row's scroll; still under reduced motion): the mist's wisps alone, as a mask
  (`components/program/list/mist.webp`, made seamless across by `scripts/build-ground.py` from
  `../assests/grounds/nebula-mist.png`), lit warm along the icons' waves and grey-blue above
  and below, dissolving into the night at its ends, top and foot, so the corners, the head and
  the words stand on the night alone, as in the client's mockup. There is no lamp's pool, which muddied the night. Specks of gold dust drift
  slowly up round it and glint (`GoldDust`, `components/program/GoldDust.jsx`), only while it
  is in view. Reduced motion: the dust holds still where it lies.

### Changed
- The carousel (every design of it) follows the finger as it is leafed through: each
  experience comes up as it enters the page's column, its figure growing to its size and its
  words drifting in a little behind it, and goes down the same way as it leaves, its words
  first, so one's words are gone before the next one's come (a scroll-driven view timeline per
  slide; where the browser has none, those in view are lit as before). Its icons are painted on
  once, as the row comes into view, so one arriving is already painted instead of crossing
  empty and brushing on after it stops. Reduced motion: nothing grows or drifts; the fades
  stay. The previous gold look stays
  at `?list=gold-ink`.

## 2026-12-18: The Ardhanarishvara behind the shrine, a study

### Added
- `?shrine=ardhanarishvara` (or the Shrine row of `?study=1`): the passage set over the
  Shivalinga's painting shows the Ardhanarishvara in its place, Shiva and Shakti as one figure,
  the night half under the crescent and the lit half in warm light, in a fine ring of gold
  (`src/paintings/ardhanarishvara.png`, `PAINTINGS.ardhanarishvara`). It brings the slate night
  it is painted in (`--night-painted`, `src/pages/program/shrine-studies.css`), so it runs into
  the section unseen, and wins over a theme's repainting of the Shivalinga. The content keeps
  the Shivalinga (`linga`, the default).

### Changed
- The shrine honours its painting's `focus`, as a backdrop's other places do: the painting and
  its fade are centred on it (the Ardhanarishvara's face sits high in its painting). Without
  one, as the Shivalinga, it is centred as before.

## 2026-12-18: The painted bottom bar, a study

### Added
- The phone bottom bar painted after the client's concept, `?tabbar=brush` (also in the
  Bottom bar row of `?study=1`). Glass across the screen with a paper grain in it, tinted so
  lightly that it takes the colour of what passes beneath as you scroll: cream over the page,
  the night over the night, rust over the clay band, teal over a teal ground (deepened over a
  dark section, so the colour comes through rich), with a fine rim along its top. The
  client's icons are brushed in ink on the light and in gold on the dark: the home under its
  arch, the sun rising over the water, the lotus, the joined palms and Menu's three strokes;
  the words are in the serif. The current tab's icon is lit and lifted into a brushed enso
  that rises over the bar's edge, in a soft glow, its words a step heavier on a stroke of the
  client's brush in gold (the top one of Menu's strokes, traced on its own); the enso
  paints itself round from where the brush lands as the bar rises on a page, and as a tab
  becomes current (under reduced motion it fades in whole). Teachings has no drawing of its
  own yet, so it keeps its line drawing.
- `?tabbar=brush-orb`: the same bar with the current tab's drawing on a disc raised half out
  of the bar, a lens of what passes beneath that changes with it as the bar's glass does: over
  a dark section a jewel of that colour, deepened and richer (a rust bead over the clay, deep
  teal over teal, deep slate over the night), its drawing in cream, its rim gold; over the
  cream page a raised pearl of the paper, its drawing in rust, its rim apricot. Lit from above
  with the paper's grain in it, a soft shadow beneath and a warm light about it; it swells into
  place as the bar rises and as a tab becomes current (under reduced motion it fades in).
- `?tabbar=brush-contrast`: the same disc in a colour set against what passes beneath rather
  than taken from it: over a dark section (the night, teal, a photo) an ember of orange, bright
  enough to hold over the clay band too; over the cream page the logo's clay, deep against the
  light paper and one with the current tab's rust words (a deep teal was tried there first, and
  fought the warm paper); its drawing in cream on both. A lens that turned the colour beneath
  to its opposite was tried first: it gave dull maroon over teal and a harsh cyan over the clay.
- In the painted looks the bar holds the menu: it shows from the top of the page, and the
  header keeps only Sign in (or you), its ☰ shown only as the open menu's ×, fading in with the
  header's light; closing the menu, focus returns to the bar's Menu (`menuInBar`, `App.jsx`, from
  `<html data-tabbar>`; `MenuButton`'s `closeOnly`; `TabBar`'s `menuRef`). A phone on its side,
  where the bar steps aside, keeps the ☰ (`TABBAR_HIDDEN` in `lib/breakpoints.js`, the bar's
  CSS asking the same). The hero keeps its words clear of a bar shown from the top, its shade
  rising with them (`--tabbar-room-top`, 0 where the bar rises only once you scroll).
- The icons and the enso are traced as vectors by `scripts/trace-tab-brush.py` from the
  paintings in `../assests/tab-brush` (into `src/components/nav/tabbar/brush/`): one colour
  each, the paint's strength in its opacity, so the bar paints them in any colour through
  them as masks, their dry-brush grain and wisps showing in it. The five share one
  artboard, so they keep the sizes and line they were painted in.
- `TabBar` puts each icon's name on it (`data-icon`), for a look to paint its own drawing.

## 2026-12-18: The experiences in gold on teal, a study

### Added
- `?list=gold-ink`, now the page's starting design for the list, closer to the client's
  mockup of it: the same teal deepened to the mockup's ink teal and quieted to about half its
  contrast, so it reads as one still dark under the words (`GROUNDS.tealInk`,
  `src/paintings/teal-ink.webp`, made by `scripts/build-ground.py` with the rest), filling the
  section to its borders, which meet the paper and the sand at a line as the night does, with
  no clouds at its ends (`Section`'s `groundBlend="fill"`). `?list=gold` is kept to compare.

- Two more of it that keep the section's borders, the night meeting the paper and the sand
  at a line as it did, with the teal blended into the night inside them, as the tripundra's
  painting is: `?list=gold-night`, the teal fading into the night at its top and foot through
  the same soft clouds, and `?list=gold-pool`, the teal held in a soft oval round the icons,
  fading into the night toward every edge. `Section`'s `groundBlend` says which (`page`, the
  default, `surface` or `pool`).
- A study of "You Begin to Experience during Sadhana", `?list=gold`: the carousel with each experience drawn by the client's icon brushed in gold,
  on the teal they were painted on. The meditating figure is Inner Peace, the circle and its
  point Focus, the balanced stones Harmony & Alignment, the web coming apart Release Karmic
  Layers, the joined hands Devotion, the bowl with leaves Sattvic Foods and the crescent moon
  Restful Sleep. Each icon is brushed on as it arrives, as the painted icons are, in a warm
  light that lies wholly behind it, so its strokes stay as crisp as they were brushed: a
  lamp's soft pool round it and a low glow on the ground it stands on. The painted icons are
  a chip away (`?list=painted`).
- The icons are traced as vectors, one SVG each, on one artboard and one baseline so a row
  of them lines up (`src/paintings/gold-icons/`, `GOLD_ICONS` in `src/assets.js`, 50 to 85 KB
  each), by `scripts/trace-gold-icons.py` from the client's two paintings, kept in
  `../assests/gold-icons` (not committed). The content carries each in an item's new `gold`,
  checked by `normalizeProgram`.
- `Section`'s new `ground`: a texture laid in place of the surface's flat colour, here the
  client's teal clouds (`GROUNDS.tealClouds`, made seamless across by
  `scripts/build-ground.py`). Its top and foot dissolve in soft clouds, leaning as the
  texture's do, into the surface before it and the one after (the paper, the sand or the
  night), so the page passes into it and out of it without a line; the padding makes room
  for them, and the header turns light only where the teal is solid.

### Changed
- Every gold study's light is gathered closer and warmer round each icon, as in the mockup: a
  pool about the icon's own size behind it, its heart stronger.

## 2026-12-18: The page's new starting designs, and the schedule and questions in each other's light

### Changed
- The program page, with no study chosen, now opens on the invitation over the painted
  Shivalinga (`?prose=shrine`), the experiences in painted icons (`?list=painted`), the night
  of the rhythm under the tripundra (`?steps=vibhuti`) and the Dusk theme (`?theme=dusk`): each
  is first in its row of the study switcher. The designs they replace are a chip away
  (`?prose=night`, `?list=carousel`, `?steps=verses`). The client's choices in `sections.js`
  are unchanged.
- The theme that is `styles/theme.css` as it is, the one that was the default, is now called
  `original` (`?theme=original`), since it is no longer the default.

### Added
- A study of the schedule and the questions with their grounds swapped, so the page
  alternates light and dark from the rhythm's night band to the close:
  `?schedule=days-light` lays `ScheduleDays` on the paper, its span and times in the clay that
  reads there, and `?faq=ask-dark` lays `FaqAsk` on the night, its card a sheet of the night's
  lighter dark lifted by a hairline of its light, its chips on the same dark and the question
  asked held in the night's clay. Each design takes a new `surface` prop for it; the defaults,
  `?schedule=days` on the night and `?faq=ask` on the sand, are unchanged.

## 2026-12-16: MahaShivRatri under the tripundra, a study

### Added
- A study of the Programs page's last step ("MahaShivRatri, the Night of Grace"),
  `?steps=vibhuti`: the verses as they are, with the night band set over a painting of the
  tripundra glowing gold in a smoky brown mist. The tripundra stands where the flame did,
  over the title, and the mist lies behind the title and words. It comes up as the step is
  reached and breathes in the lamp's light, as the flame did, and dissolves into the night
  at its sides and down the band's foot into the schedule below. Prototype: the painting is
  a PNG (`src/paintings/tripundra-mist.png`, 1.4 MB), to judge on the page before it is
  drawn as an SVG. The default, `?steps=verses`, is unchanged.
- The content carries it: a step's new `backdrop` (`{ src, focus }`, checked by
  `normalizeProgram`), from `PAINTINGS.tripundraMist` in `src/assets.js`. `focus` says where a
  painting's subject is when it is not at its centre (`'50% 22.8%'`); a passage's backdrop
  takes one too. `StepsVerses` draws it with `figure="painting"`; a last step without one keeps
  its flame.

## 2026-12-16: The experiences in painted icons, a study

### Added
- A study of the Programs page's experiences ("You Begin to Experience during Sadhana"),
  `?list=painted`: the carousel with the client's seven painted icons (Inner Peace, Focus,
  Harmony & Alignment, Release Karmic Layers, Devotion, Sattvic Foods, Restful Sleep) in
  place of the brush emblems, each in the lamp's light and brushed on from the left as it
  arrives. Restful Sleep is the moon alone: its star and the star's glow were taken out of
  the SVG at the client's ask. The default, `?list=carousel`, is unchanged.
- The content carries them: a list item's new `painting` (its src, checked by
  `normalizeProgram`), from `PAINTED_ICONS` in `src/assets.js`, vector SVGs in
  `src/paintings/icons/` (25 to 40 kB each, about 10 kB gzipped). `ListCarousel` draws them
  with `figure="painting"`; an item without one keeps its emblem.

## 2026-12-16: The invitation over a painted Shivalinga, a study

### Added
- A study of the Programs page's invitation ("The Inner Bhava"), `?prose=shrine`
  (`ProseShrine`): `ProseNight`'s letter with a watercolour of a Shivalinga glowing in the
  dark set into the night between the opening lines and Gurudev's words, his words read
  beneath it under the diya. The painting dissolves at its edges into its own dark, which the
  section deepens into from the night at its top; it comes up as it arrives. Prototype: the
  painting is a PNG (`src/paintings/linga-glow.png`, 1.8 MB), to judge on the page before it
  is drawn as an SVG. The default, `ProseNight`, is unchanged.
- The content carries it: a prose section's new `backdrop` (`{ src }`, checked by
  `normalizeProgram`), from `PAINTINGS` in `src/assets.js`; designs without a place for it
  leave it out. Its dark is `--night-painted` in `theme.css`.

## 2026-12-16: A Shivalinga over the Programs page's last word

### Changed
- The closing call ("Make the sankalp.") is set under a Shivalinga in watercolour in place of
  the flame: the client's painting, traced as a vector (`src/paintings/linga-halo.svg`,
  `assets.js` `PAINTINGS.lingaHalo`), its stone, the tripundra's three bands of ash, the
  sindoor, its thin ring of gold and the gold pool at its foot. Its paper fades out from the
  middle into a light of the same paper (`--paper-painted`), so no edge of the sheet shows; it
  comes up as the close arrives, settling a little. Reduced motion: it fades in where it rests.
  It is 2.4 MB (490 kB gzipped), loaded lazily.
- The content chooses it: a closing's new `painting` (`{ src, alt?, width?, height? }`,
  `ProgramContent`, checked by `normalizeProgram`), so a program of another deity keeps its
  marker. `ProgramClosing` draws it; the marker stays for the studies.

### Added
- `?closing=drawn` (`closing/ClosingDrawn`), to compare: a Shivalinga the browser paints in SVG
  (`components/program/Shivalinga`), an umber stone mottled where the pigment settled, the ash
  and sindoor, standing in a pool of gold under a fine ring of gold, painted in part by part as
  it arrives. Its pigments are in `theme.css`: `--pigment-gold`, `--pigment-umber`,
  `--pigment-sindoor`, `--pigment-ash`.
- The flame stays to compare too: `?closing=flame`. The study's default is `?closing=linga`.

## 2026-12-16: More room on the Programs page, phone first

### Changed
- The spacing scale opened up, close inside a thing and wide between things, so no section
  reads as dense text (`tokens.css`, Layout; phone → laptop):
  - `--gutter` 16 → 24px on a phone (still 40px on a laptop), so reading text never runs
    close to the screen's edge. Site-wide: the header, menu and footer keep the same edge.
  - `--section-y` 64 → 88px on a phone (still 144px on a laptop): the room at each
    section's top and foot. The "Trial: 64px" is over.
  - `--section-head-gap` 32 → 48px on a phone, 48 → 64px on a laptop.
  - `--section-item-gap` 20 → 32px: between steps, schedule sessions, slides and questions.
  - `--section-title-gap` 16 → 20px, `--section-eyebrow-gap` 12 → 14px, and a new
    `--section-text-gap` (16px) for an item's heading to its words.
  - A few lines set apart (`Lines`: the invitation's opening, the list's closing words)
    0.5 → 0.75em apart; the FAQ card's margin 20 → 24px on a phone.
- The notes under a call (the schedule's, the closing's) sit at the title gap, close enough
  to read as the call's own. On a laptop the steps' columns are an item gap apart, and the
  schedule's sessions keep an item gap either side of their rules.

## 2026-12-16: Looks for the phone bottom bar to compare

### Added
- Looks of the phone bottom bar under study, `?tabbar=` or the new Bottom bar row of the
  `?study=1` switcher; the current bar stays the default (`default`). Each is set on `<html>`
  (`data-tabbar`) and kept as you follow the bar to another page, to see it with another tab
  current (`src/components/nav/tabbar/tabbar-looks.css`, `TABBAR_LOOKS` and `tabbarLookOf`
  in `study.js`). Most set the bar's centre apart (Programs, today):
  - `ring`: the centre's icon in a fine circle, filled faintly on its own page
  - `orb`: the icon in cream on a disc of the logo's clay, inside the bar
  - `arch`: the bar's edge swells into a low hill, the icon larger, up in it
  - `rise`: a larger clay disc lifted half out of the bar, cradled by the hill
  - `island`: the bar floats off the screen's foot as a rounded pane, lit like the header's,
    its centre an orb (its labels a step smaller, to fit the narrower pane)
- `TabBar` marks the middle of an odd number of places `tabbar__item--centre`, whatever it
  is, and `--tabbar-room` adds what a look reaches above the bar (`--tabbar-reach`), so the
  footers and anything else kept clear of the bar stay clear of a hill or a floating bar.

## 2026-12-16: The Programs page in one type system

### Changed
- One rule for the two faces, written into `tokens.css` and the README: the serif names and
  speaks (titles, headings, a quote, short figures), the sans is read and acted on (every
  opening line, paragraph, item's words and note). Each part of the page now wears the same
  role wherever it appears:
  - Every item's name is the heading (22 → 28px): the list's names (already), and now a
    step's title, a session's days in the schedule and the FAQ's questions (on the card and
    on the all-answers sheet), which were the smaller statement.
  - A section's opening lines are always the lede, the sans. The invitation's were a small
    serif with one line a size up; they are now the lede, its strong line in the sans's
    bold. `SectionHead` loses `introRole` (and `SectionIntro` its `role`), so no design can
    set them otherwise; the studies that did (`ListIndex`, `ListFocus`, `ListWords`,
    `ProseFolio`, `ProseFolioBare`, `ProseKindle`) follow.
  - An item's words are the body, the sans: the carousel's sentences were a serif statement.
  - A voice is `statement-m`: Gurudev's words, and now the mantra's "The mantra becomes an
    invocation…" (was `statement-s`).
  - The steps' times ("Day 1", "Five Sundays") are small clay capitals over the title, as a
    section's label is over its own, where they were larger than the title under them.
  - The closing call reads as the page's last section: its line in the title's voice (was
    `statement-m`), its note in the lede's (was the body), both in the second ink as a
    section's opening is.
- Spacing by role: inside every item (a step, a slide, a session, a question) the label,
  heading and words sit `--section-eyebrow-gap` apart (they were 6, 10 or 12px). The closing
  call's raw gaps became the section tokens: title to note as a head's, the call as
  `SectionCta`'s, the line under it as a schedule's note.
- On a laptop the steps' columns sit closer (three quarters of the head gap, was one and a
  half), now their times are small, so the shorter titles hold one line at the heading's size.

## 2026-12-16: The colour theme in one file, and five themes to compare

### Changed
- Every colour the site wears moved out of `tokens.css` into its own file,
  `src/styles/theme.css` (imported first, in `main.jsx`): the palette and the roles built
  from it. The site looks exactly as before (full-page screenshots match pixel for pixel).
  `--line-dark` is now built from `--on-dark` (the same colour), so a theme carries it.
  `scripts/sync-himalaya.mjs` and `scripts/build-watercolor.py` read their colours from it.

### Added
- Colour themes under study, `?theme=` or the new first row of the `?study=1` switcher,
  Theme: each sets the palette over the default on `<html>` (`data-theme`), so the header,
  the page and the footer all wear it (`src/pages/program/theme-studies.css`, `THEMES` and
  `themeOf` in `study.js`). All keep the logo's rust and make the page the paper the footer's
  valley is painted on, so the page runs into the painting with no band of changing colour;
  the rest of their colours come from the painting:
  - `valley`: only that; the sand, sheets and lines move with the paper
  - `marigold`: the sand a wash of the painting's marigold gold, the lamps and names in its
    brighter gold
  - `snowline`: the sand the grey of snow in shade, slate lines
  - `deodar`: the night the deep olive under the painting's trees, a pale sage sand, the
    marigold's gold
  - `dusk`: the night the slate blue of the far ranges, a warmer gold
  Valley, marigold and snowline keep the night, so the hero is exactly as it is; in deodar
  and dusk the hero's foot, which fades into the night below it, follows their night.

## 2026-12-16: The program page's chosen designs, working as one page

### Added
- `ListCarousel`, the list's new default (`?list=carousel`, the first chip of the `?study=1`
  switcher's list row): `ListFocus`'s experiences at its size, each its emblem large in a
  lamp's light with its name in gold and its sentence, laid in `ListDeck`'s row, which
  follows a finger and snaps to each, on the night. One at a time on a phone, on the axis of
  the head above it; two on a tablet; three on a laptop with the fourth waiting in the margin.
  Those wholly in view are lit and their emblems painted on as they arrive; one passing
  through the margin is dim and fades out at the screen's edge. Under the row, a dot for each,
  drawn out in gold while it is in view, between two arrows; touching a dot brings that one
  to the row's start (`useDeck`'s new `goTo`). The row is its own scroller (touch, trackpad,
  the arrow keys once focused), so the page's scroll is never taken over. `ListFocus` and
  `ListDeck` stay in the study.

### Changed
- The hero runs into a dark section below it without a seam: its shade's very foot is the
  bark itself, and reaches two pixels past the hero's edge (which clips it), so on screens
  whose pixel ratio puts that edge on a fraction of a pixel (2.625, 1.25, 1.5) the drifting
  photo can no longer show as a bright hairline between the hero and `ProseNight`.
- `StepsVerses`: with no call or note after it, the night band is the section's foot, so it
  runs on into the dark schedule below instead of leaving a strip of sand between the two.
  The band is the night sections' plain bark (no grain), so the two read as one night.
- A night section after anything but the paper reaches a pixel up under what ends above it,
  so where two dark grounds meet on a fraction of a pixel no light hairline shows between.
- README: the program sections' chosen designs brought up to date (`ProseNight`,
  `ListCarousel`, `MantraMandala`, `StepsVerses`, `ScheduleDays`, `FaqAsk`).

## 2026-12-15: The hero on a watercolour of waves (a study)

### Added
- A second look for the hero to compare with the photo edge to edge, which stays the
  default: `?hero=watercolor`, or the `?study=1` switcher's new first row, Hero (`?hero=photo`
  goes back). In the layout of the first Satsang page: the title, the lede and the calls on
  the left, the photo on the right dissolving into the air, the facts along the foot on their
  hairline, the words in ink on light paper. Behind the photo and the words, a watercolour of
  waves in blue, violet, rose and apricot, flowing in from the left and thinning to bare
  paper before the photo's figure. The photo is printed onto it (multiply), so the paint
  shows through its light (the garden behind Gurudev) while he stays whole. On phones held
  upright the photo stands above the words and a painting of their own runs its waves across
  the lower half, under the photo's dissolving foot and the words, leaving the face clear.
  Arriving, the paint soaks in, then the photo comes out of it while the words arrive as
  before. `PageHero` takes it as `look="watercolor"` (`hero-watercolor.css`), and
  `ProgramPage` as `heroLook`, giving its facts `FactStrip`'s dark tone.
- **`WatercolorWaves`** (`components/watercolor/`): the watercolour, painted live in SVG
  rather than shipped as a picture. Each wash is a smooth shape (`waves.js`: points, pigments
  and how the water behaved), and an SVG filter does what water does to it as it dries: its
  edge wanders (a slow noise displaces it), the pigment pools into a fine darker rim and thins
  towards the middle, settles unevenly in clouds and granulates on the paper's tooth. The
  washes glaze one another (multiply) on the painted sheet (`--paper-painted`), under the
  page's grain. Two paintings, `wide` and `tall`; a container query picks the one for the
  shape of its box, and only that one is painted. Nothing in it moves, so it is painted once
  and costs nothing to scroll.
- Four pigment tokens for it in `tokens.css`: `--pigment-blue`, `--pigment-violet`,
  `--pigment-rose`, `--pigment-apricot`.

## 2026-12-15: The mantra in watercolour, and Aum spelt so (a study)

### Added
- A fourth design of `mantra` to compare with `MantraMandalaGold`, which stays the default:
  `?mantra=painted`, or its chip in the `?study=1` switcher's Mantra row. **`MantraPainted`**
  lays the client's watercolour of the elements down the page and letters it as their picture
  of it is, read in the mantra's own order, Aum Namah Shivaya, as `MantraStupa` reads: ॐ
  written in a ring of gold with its orbits, in the lamp's light; then earth's ochre peaks,
  water's slate-blue wave, fire's lotus of flame, air's veils of wind and space's violet
  galaxy, small, one under the other with air between, a thread of gold down them all. Each
  syllable is written in gold on its painting, on the thread, in a soft bloom of the paper's
  light that lifts it off the paint; under each part a quiet caption in the serif's
  capitals: its sound and its element in English (NA · EARTH), and under the ring ॐ's name,
  AUM. Each part is said as it comes up into view, and stays: its paint blooms out from its
  heart as a wash spreads on wet paper, the light comes up, and the syllable is written with
  its caption coming up alongside it. A part waits for the paint of the one before to come up
  (half a syllable's breath, from the CSS), so parts that come into view together (a tall
  screen, a fast scroll, a page opened partway down) are said in the mantra's order, quick
  enough to keep pace with a reader's scroll; one already scrolled off the top holds nothing
  up. The paintings load with the page, so the paint never blooms before it has arrived.
  Under reduced motion the paint fades in where it lies.
- **`scripts/build-element-paintings.py`**: cuts the painting
  (`../assests/elements/element-collection.png`, on transparency) into its six parts, bands
  with no gap between them, so laid again they are the painting whole
  (`components/program/mantra/paintings/`, WebP with transparency, 50–100 KB each). First it
  lifts the star out of the ring's centre, where the page writes ॐ, lets in room under each
  part for its caption and some air, and lays a thread of gold under the paint down the
  column, broken for each syllable and caption. `paintings.json` keeps each band's size (its
  room is kept before it loads), its heart (where its syllable is written and its paint
  blooms from) and where its caption stands; `elementPaintings.js` maps a syllable's `form`
  to its band.

### Changed
- Om's name in the content is spelt **Aum** (`panchakshari.js`), so the designs that show it
  read Aum (AUM where it is set in small capitals). The default shows only ॐ, so it looks the
  same; the paragraph on Om is unchanged.

## 2026-12-14: Watercolour washes at every change of colour, and the mountains apart (a study)

### Changed
- The watercolour study is now two, each off by default, so the page is unchanged:
  - **`?wash=1`** (the `?study=1` switcher's Wash row): every change of colour on the page as a
    gentle wash, made from the paint of the two gentlest paintings (the ivory-to-sand mist and
    the sand-to-ivory wisps) laid again in each change's own colours: an ochre mist and wisps
    into and out of the sand; the same in a deeper ochre around the mantra's pale gold band;
    umber wisps with the night rising into them at dusk and thinning out of it at dawn; and
    terracotta wisps around the invitation's clay band. `Section` paints them by its `surface`
    (`sand`, `night`), so every design on those surfaces has them, and a band of colour in a
    section has them through **`WatercolorFrame`** (`ProseBand`'s clay, `MantraMandala`'s gold
    or clay). Each colour has two pairs; where it comes again on the page, the next part takes
    the next pair (`useWash`), so the steps' sand and the questions' sand differ. Where a
    section meets another coloured surface, or follows the hero, that end stands down and the
    page meets it as it did.
  - **`?mountains=1`** (or `prose`, `list`; the switcher's Mountains row): the bolder paintings,
    kept to two moments: the invitation's clay band between terracotta mountains and warm
    foothills, and the night between golden ridges at dusk and a sky of sunlit cloud. They take
    the wash's place there when both are on.
  `?watercolor=` is gone. `StepsDusk` paints its own edges, as before.
- `scripts/build-watercolor.py` also makes the washes: it lifts the two gentle paintings' paint
  off their paper (how much light it takes out, against each row's clean paper), then lays it
  again on the page's surfaces in a pigment taken from the tokens (`--ochre`, `--bark-2`,
  `--clay-500`; `--clay-300` for the clay's haze), multiplying the layers in as watercolour
  does. Into the night or the clay, the deep colour comes in as a graded wash whose front bleeds
  up into the paint, with a warm haze ahead of it. Each wash is cut to its band's shape around
  its paint, and its paint thins out toward its ends, which are the surfaces' own colours, so
  no line shows. Sixteen washes, 6 to 10 KB each.

### Removed
- The `sand-mist` and `sand-wisps` edges (the sand's washes replace them), and `useWatercolor`
  (now `useWash` and `useMountains`).

## 2026-12-14: Six "chapters" designs, one per section kind (a study)

### Added
- One new design of each section kind, from research into the Isha Foundation site, the
  Sadhguru app, high-end fashion, games and award-level web design, taken as inspiration and
  made Saadho's own (nothing copied). The direction: a section opens like a chapter (scale
  contrast, a left-aligned head), colour fields from the earth palette, photographs as torn
  paper, progression where the content is a journey, and scroll as the instrument. Phone first.
  The current designs stay the defaults; each is a chip in the `?study=1` switcher, or all at
  once: `?prose=folio&list=index&mantra=chant&steps=chapters&schedule=sky&faq=ask`.
  - **`ProseFolio`** (`?prose=folio`): an editorial folio. The passage opens with its photo,
    full-bleed, its foot torn like handmade paper (`proseFolioTear.js`), the emblem a seal on
    the tear; a left-aligned head, Gurudev's words as a pull quote, a drop cap. On a laptop, a
    spread with the photo beside the words.
  - **`ListIndex`** (`?list=index`): a numbered index on a saffron field; the current row's
    word in Devanagari stands large and faint behind the rows and changes as each row passes
    the middle of the screen (`useIndexFocus`, `useWordFit`).
  - **`MantraChant`** (`?mantra=chant`): one syllable to a stage, the field deepening from the
    paper through gold and clay into night as the mantra is chanted, Om in the lamp's gold at
    night's end; a small strip at the foot of the screen spells the mantra as it is chanted
    (`MantraChantHud`, `useChant`).
  - **`StepsChapters`** (`?steps=chapters`): chapter cards that stack under the header as they
    arrive, each with its time set large and a meter of the 42 days with its own days lit; the
    last card is the night, its flame lit (`useChapterStack`).
  - **`ScheduleSky`** (`?schedule=sky`): a dial of the day, the horizon across it; the chosen
    batch's hour is a lamp on its rim that travels from dawn to dusk when the batch changes,
    its word written in the centre; the sessions follow as tickets (`useSkyTurn`,
    `scheduleSkyFormat.js`).
  - **`FaqAsk`** (`?faq=ask`): an answer card over the questions as chips; tapping one turns
    the card to its answer and marks the question as read; a control lays every answer out
    (`useAsk`).

### Changed
- A `prose` section may carry a `photo` (`{ src, alt, position?, positionNarrow? }`, checked
  by `normalizeProgram`); the invitation has Gurudev's portrait speaking (`PHOTOS.listening`).
  Only `ProseFolio` draws it; the other designs leave it out.

## 2026-12-14: Three more designs of the invitation (a study)

### Added
- **`ProseKindle`**, **`ProsePatrika`** and **`ProseUnion`** (`components/program/prose/`),
  three designs of `prose` to compare with `ProseBand`, which stays the default
  (`?prose=kindle`, `patrika`, `union`, or their chips in the `?study=1` switcher's Prose row).
  Same props as `ProsePlain`; no content changes. Phone first:
  - `kindle`: a vigil on the night. The head and Gurudev's words set from one edge, his words
    at the title's size; each word stands as an ember until the reading reaches it, catches in
    gold and settles to cream (a `view-timeline` per word where the browser has one, so the
    words keep the reader's pace; elsewhere they catch one after another once in view). Once
    his name crosses the reading line, the diya above the words, faint until then, is painted
    and lit, its light comes up behind them and the sacred line is written. On a laptop (a
    container query from 52rem) the head stays beside the words as they are read.
  - `patrika`: an invitation card on the sand. It comes into view closed, two clay doors with
    a gold frame held by a round seal with the passage's emblem, and opens as it rises up the
    screen, each door swinging out on its hinge (3D, driven by the scroll; elsewhere once most
    of it is in view) and laid back beside the card, the seal parting with them. Inside, on the
    card's paper, the sacred line at its head, as a patrika begins, then the diya and his words.
    The doors are decoration (`aria-hidden`, no clicks): the words are always there for a
    screen reader. Reduced motion: the doors fade instead of swinging.
  - `union`: `ProseBand`'s letter, with the band behind his words made of two grounds, the
    bark and the clay, which come in from the screen's edges as the band arrives and meet under
    the words, so they are read across the seam; cream like the paper, the words show only once
    a ground is under them. A pillar of light then rises on the seam from the diya. Reduced
    motion: the grounds stand met.

## 2026-12-14: Three more designs of the closing call (a study)

### Added
- **`ClosingTicket`**, **`ClosingNumeral`** and **`ClosingVow`** (`components/program/closing/`),
  three designs of the page's closing call to compare with `ProgramClosing`, which stays the
  default, and `ClosingMala` (`?closing=ticket`, `numeral`, `vow`, or their chips in the
  `?study=1` switcher's Closing row). Each takes the closing's content as it is, so the dates
  and the line are unchanged; the designs differ in what holds the eye in place of a small
  marker on bare paper:
  - `ticket`: a pass to keep, as a show's invitation is an object. A paper card with a clay stub
    to tear off along a perforation, notched at either end; the cuts are masks, so the page
    shows through the holes, and the card's drop shadow follows them. The card holds the
    marker and the practice's length in small capitals ("42 days"), the line and its note; the
    stub holds the deadline's day set large like a calendar's leaf ("20"), the month, the days
    left, and the call in cream across the stub. The stub is under the card on a phone and
    beside it on a laptop (a container query); the card is laid down as it comes into view.
  - `numeral`: a poster, type as the picture. The practice's `days` as a figure the size of the
    column in the serif at its lightest, its unit under it in small capitals; first a faint
    impression in the paper, then the ink rises in it from the foot, clay into gold. The words,
    the call and the days left (led by the marker) under it on a phone, beside it on a laptop,
    the two centred as one spread. Reduced motion: the ink fades up instead of rising.
  - `vow`: the call over a photograph, as a campaign ends on its picture. The closing's new
    `photo` (a seeker tying red thread to a tree: a vow being made) printed on an inset sheet,
    blooming into colour as it arrives (`BloomPhoto`); on a phone the line, the note and the
    call across the sheet lie over its darkened foot, on a laptop they stand beside it on the
    evening it fades into. The days left sit on a pane of frosted glass at the top, led by the
    marker.
  On the narrowest phones (under 19rem) the ticket and the photo's sheet reach the screen's
  edges, so the call keeps its one line.
- The closing's content may carry a **`photo`** (`{ src, alt, position, focus }`), checked by
  `normalizeProgram` (left out without its `src`); the Panchakshari page's is the offering
  photo (`PHOTOS.uncertain`), marked Prototype. Only `ClosingVow` draws it.
- `closingDays.js`: `daysCount` (a number of days as its figure and unit, "42" · "days") and
  `dayAndMonth` (a date as its day and the rest, "20" · "January 2027", and the whole of it for
  screen readers), both in the page's language with Intl.

## 2026-12-14: What may open up, one at a time (two studies)

### Added
- **`ListFocus`** (`components/program/list/`), a design of `list` to compare with `ListWords`,
  which stays the default (`?list=focus`, or its chip in the `?study=1` switcher's List row).
  On the night, one experience at a time: its emblem large in a lamp's light, painted on afresh
  each time it is chosen, its name and its sentence under it. Beneath, every experience's emblem
  small, strung on one stroke of the brush like a mala's beads: a tablist, chosen by a touch, a
  swipe across the light (`useChoice`), or the arrow keys, Home and End. The beads stay one row
  on the narrowest phone, each giving up a little room alike. All the experiences share one
  place, so the tallest holds the room and nothing below moves as the choice changes; the ones
  not on show are inert. The section is about one phone screen tall.
- **`ListScene`** (`?list=scene`), a held scene on the sand: once its head has gone by, the
  stage holds at the top of the screen while the scroll brings one experience after another
  into it (a step of `--scene-step`, 30svh, each; `useFocusCount`), its emblem painted on large
  over a wash of gold, its name and sentence; under them a mala of brush beads lit up to the
  one on show. After the last has been held a step, the scene lets go. Nothing to tap; screen
  readers read the list straight through.
- An experience's **`name`** (`ListItem`, `programContent.js`): a word or two in the page's
  language that heads it in the designs that show one at a time ('Peace', 'Focus'…; draft copy,
  pending editorial approval, in `panchakshari.js`). The other designs leave it out.

## 2026-12-14: The five elements, three designs of the mantra (a study)

### Added
- Three designs of `mantra` to compare with `MantraMandalaGold`, which stays the default and
  unchanged: `?mantra=stupa`, `index` and `swatches`, or their chips in the `?study=1`
  switcher's Mantra row. Each makes the mapping of the five syllables to the five elements
  the thing that is seen first, by giving each element a form and a colour of its own.
- **`TattvaForm`** (`components/program/mantra/`), shared by the three: an element's form as
  the tattva yantras draw it (earth a square, water a crescent, fire a triangle, air a circle,
  space an egg), one line drawn on with a wash inside, in its element's colour: ochre, moss,
  clay, the warm grey of smoke, the night (`tattva-form.css`, all from the palette, each in a
  strength for lines, grounds, words on paper and words on the night). Prototype: geometric
  stand-ins until brush versions are painted in `../../saadho-animations`.
- **`MantraStupa`**: a column of the forms on a night band, read down from ॐ in the mantra's
  own order, Om Namah Shivaya: ॐ at the head with its name under it, in the lamp's light,
  then a tier to each syllable, Na at the top to Ya at the foot, every tier the same size.
  Each form holds its syllable in Devanagari, with the sound on one side and the element on
  the other, so it reads across ("Na · न · Earth"). The figure is held in view while the page
  scrolls on: the first beat writes ॐ and brings up its light, a soft aura, then each beat
  lays the next tier down. Its under-drawing shows faintly first, so the reader sees what is
  coming. On a screen too short to hold it, the figure is built as it comes into view, in the
  same order, a syllable to a breath. (It began as a stupa built from the ground up, whence
  its name; the client chose the mantra's order, top to bottom.)
- **`MantraIndex`**: a ruled ledger on the paper, as a fine catalogue or a type specimen sets
  its pieces: ॐ first, then a line to each syllable, the syllable large in its element's
  colour, its sound and element, and its form as a key on the right, the line faintly tinted
  from that side as it is read. With room it turns into a row of columns, a spec sheet.
- **`MantraSwatches`**: a swatch book, a chip of colour to each syllable, ॐ's gold first, the
  form drawn large on the colour with the syllable in cream, its name and number on a strip
  of paper under it. On a phone a snapping row, the next chip peeking, with the mantra's
  sounds as its pager; on a laptop all six at once. About one phone screen tall.

### Changed
- A mantra syllable may name its element's `form` (`panchakshari.js` typedef and content,
  kept by `normalizeProgram`). The other designs leave it out.

## 2026-12-14: The rhythm, three more designs to compare (a study)

### Added
- Three designs of `steps` (the rhythm) to compare with `StepsPath`, which stays the default
  and unchanged: `?steps=almanac`, `ribbons` and `dusk`, or their chips in the `?study=1`
  switcher's Steps row. Each makes when a step happens the first thing read. No content
  changes.
- **`StepFigure`** (`components/program/steps/`), shared by two of them: when a step happens
  set large, from `figureOf` (`stepDays.js`): its number in the serif and the word that says
  what it counts in small capitals on its baseline ("Day 1", "Days 1–42", "5 Sundays",
  "6 March"), its dates quietly under them.
- **`StepsAlmanac`**: a ledger, as a printed programme or a retreat's itinerary sets its days.
  Each step a row between fine rules, led by its figure; on a phone the figure heads its row,
  with room (a container query) it stands in a column of its own, so the numbers read down the
  page at a glance. The last step's flame stands before its figure and is lit. Rows rise in
  as they are reached, one after another (`useWalk`).
- **`StepsRibbons`**: cards of paper on the sand, each carrying the whole span as a ribbon of
  brush dots, one a day in weeks (`ribbonOf`, `stepDays.js`), with its own days picked out in
  clay (Day 1's drop, the five Sundays; every day, in ink, for the daily practice) and the
  flame after the last week, faint on every card, as a season pass keeps its final reward in
  view. The last card is a card of the night, its flame lit. Its days are put down first to
  last as each card is reached. One card to a row on a phone, two with room. Said in words for
  screen readers (`describeDays`).
- **`StepsDusk`**, with watercolour edges, which it always paints (it is not one of the
  `?watercolor=` places): the steps before the last on the paper, each led by its figure,
  side by side with room; then golden ridges at dusk (`dusk-ridges`) darken into a night from
  edge to edge (`data-nav="dark"`), where the last step's flame is lit over its figure, title
  and words, with the section's call and note in its light; then the night lifts into sunlit
  cloud (`sky-mist`) and back into the paper, which ends the section.

## 2026-12-14: Questions as an index (a study), and the folded dialogue in Safari

### Added
- **`FaqIndex`** (`components/program/faq/`), a separate design of `faq` to compare
  (`?faq=index`, or its chip in the `?study=1` switcher's Faq row); `FaqAccordion` stays the
  default. The questions as an index, each numbered in Devanagari (१ २ ३) in soft ochre, and
  one answer at a time on a sheet of paper laid on the sand (the brighter sheet, with the
  page's grain), so the section is no longer than its list of questions. The sheet carries
  the question's number (॥ १३ ॥) and the question itself in the serif, a brush rule, then the
  answer, so it is never in doubt which question it answers. On a laptop (`FAQ_INDEX_SPREAD`,
  960px, in `lib/breakpoints.js`) the index and the sheet stand side by side: a vertical
  tablist (`role="tab"`, `aria-selected`; the arrow keys, Home and End move through it, Tab
  goes on to the sheet), the current question in a soft wash of clay with its number in clay,
  the sheet held in view beside it (sticky) and its words fading in anew (`.arrive`) as
  another is chosen; it keeps a floor of height so turning from one answer to the next barely
  moves its edge. On a phone each question opens its own sheet under it (`aria-expanded`;
  folded `inert`), unfolding at the sheet's pace; several may be open together, so opening
  one never moves the question just tapped. The first starts open. Reduced motion: the sheet
  is there at once and fades in.

### Fixed
- **`FaqDialogueFold` in Safari**: a longer answer, opened, was cut off after its first line,
  and the next question sat over the rest. Safari lays out a baseline-aligned grid item that
  holds an opening (a grid row from 0fr) as if its words ran on one line. Folding, the answer
  is now set level with its question by their first lines (`align-items: start` and a
  measured offset from the type roles' lines) instead of by baseline. `FaqDialogue`, which
  holds no opening, keeps its baseline. Checked in WebKit and Chrome.

## 2026-12-14: What may open up, as cards (a study)

### Added
- **`ListCards`** (`components/program/list/`), a design of `list` to compare with `ListWords`,
  which stays the default (`?list=cards`, or its chip in the `?study=1` switcher's List row).
  The experiences as cards on the sand, so the list is seen at a glance before it is read. The
  first leads, as `ListLitany`'s first line does: a card of the night across the whole row, its
  emblem lit in a lamp's light (`Lamplight`), its word in gold and its sentence in the cream
  serif. The rest are small cards of paper, each with its emblem on a soft wash of gold, its
  Devanagari word in clay and its sentence: two to a row on a phone, three on a laptop (a
  container query), one under another on the narrowest phones, and a row that is not full is
  centred. Nothing scrolls sideways. Each card rises in as it comes up, the cards of a row one
  after another (`useReveal`, staggered with CSS `mod()`), then its emblem is painted on and its
  word written. Under the cards, the list's `emblem` is only faintly drawn (its under-drawing),
  for what the Naad does beyond what can be noticed, above the closing words and the call.
  Reduced motion: the cards fade in where they stand. Same props as `ListPlain`; a card without
  an emblem or a tag is the rest of it alone. No content changes.

## 2026-12-14: The schedule as one timeline, now the default

### Added
- **`ScheduleTimeline`** (`components/program/schedule/`), the new default design of `schedule`
  (`SECTION_KINDS`, and first in the `?study=1` switcher's Schedule row). `ScheduleRows`, the
  default before it, and the other designs stay to compare (`?schedule=rows`, `plain`, `agenda`,
  `band`). The chosen batch's sessions stand in the order their days come as
  stations on one stroke of the brush, from the first day to the last, so the span reads at a
  glance as one practice: each station's marker (a drop for a day of its own, a dab for a run of
  days), its day in small clay capitals ("Saturday · 23 Jan", "Sundays"), the session's name in
  the serif, a run's dates under it, and its time (`ScheduleTime`, the viewer's own first). On a
  phone the line runs down the left with the words beside it; with room (a container query from
  44rem) it runs down the middle, the days on its left and the sessions on its right. The
  batches are chosen with `Tabs` at every width, and their Devanagari `tag` is not drawn. As the
  line comes into view it is walked once: each station is put down and its words fade up, then
  the stroke is drawn on to the next. Under reduced motion nothing travels: the stroke and the
  words fade in.

## 2026-12-14: Watercolour edges (a study)

### Added
- **`WatercolorEdge`** (`components/watercolor/`): painted hills and mist where one surface of
  the page turns into another, from the watercolour dividers in `../assests/watercolor`. Off
  by default, so the page is unchanged; `?watercolor=1` turns them all on and
  `?watercolor=prose,list` some, and the `?study=1` switcher has a Watercolor row (`all`,
  `prose`, `list`, `steps`). Three places, each in the default design of its kind:
  - `prose` (`ProseBand`): the clay band rises out of the paper as terracotta mountains and
    breaks at its foot into warm foothills. The band lies over their painted clay, its own
    grained clay fading in and out across its room, so no seam shows.
  - `list` (`ListWords`): the night falls over golden ridges at dusk, and lifts at its foot
    into a sky of warm, sunlit cloud (the sky mist).
  - `steps` (`StepsPath`): the sand settles in as a low ochre mist and lifts in faint golden
    wisps, in lower bands (their marks fill only the middle of the paintings).
  Each band is as wide as the screen and as tall as the painting's proportions allow (11rem on
  a phone, up to 30rem), cut toward its hills where it must be. Until the painting has loaded
  and come into view the band is a plain fade between its two surfaces; then the painting soaks
  in (a change of light, so it stays under reduced motion). Decorative, and fetched lazily.
- `Section` takes `edges` (`{ top, foot }`): watercolour edges in place of its padding there.
- `scripts/build-watercolor.py` makes the paintings' WebP files (10 to 40 KB each, from PNGs of
  1 to 2 MB): it dissolves the ruled line where a painting's flat end meets its paint, and
  grades each painting's ends to the page's surfaces (`--paper`, `--paper-2`, `--clay-600`,
  `--bark`), so they meet without a seam. The seventh painting, golden foothills in cocoa
  mist, isn't used.

## 2026-12-14: Questions, held as a dialogue (two studies)

### Added
- **`FaqDialogue`** and **`FaqDialogueFold`** (`components/program/faq/`), two designs of `faq`
  to compare with `FaqAccordion`, which stays the default (`?faq=dialogue`,
  `?faq=dialogue-fold`, or their chips in the `?study=1` switcher's Faq row). Both hold the
  questions as a dialogue about one axis, `FaqDialoguePairs`, on the sand: on a laptop (a
  container query, from 46rem) each question in the light serif is set to the page's centre
  from the left and its answer in the sans starts from it on the right, on one baseline, the
  two met by an ochre brush bead on the axis, so down the page the beads are a mala, one a
  question, and no answer can be taken for another's. Questions and answers are a description
  list (`<dl>`).
  - **`FaqDialogue`**: every answer in view, nothing to open. On a phone each pair is one
    centred block, the answer close under its question and the bead over it, with room
    between one pair and the next. As each pair comes up the screen (`useFocusCount`) its
    bead is put down and, a breath later, its answer is given; pairs that arrive together (a
    jump to the section) are told one after another, and a given answer stays. A link in an
    answer reached by keyboard shows at once.
  - **`FaqDialogueFold`**: folded, to take little room (under half of `FaqDialogue`'s length
    on a phone, and less than the accordion's). Each question is a button
    (`aria-expanded`, `aria-controls`; a folded answer `inert`) that shows or hides its
    answer, unfolding at the sheet's pace as `FaqItem`'s does: beside it on a laptop, under
    it on a phone, where the questions read down one edge with the beads hanging in the
    margin. A bead stands faint until its answer is open, then is put down in full. The first
    starts open; several may be open together. Under the head a text `Button` with two faces,
    "Show all answers" / "Hide all answers", opens every answer, the beads told down the axis
    one after another, or folds them all.
  - Reduced motion: the beads and answers fade in, and an answer unfolds at once.

### Content
- `faq` gains optional `showAll` and `hideAll`, the words of a design's control that shows or
  hides every answer; `normalizeProgram` gives them as "Show all answers" / "Hide all
  answers" when the content leaves them out. Drawn only by `FaqDialogueFold`.

## 2026-12-14: The page's last word, held at night (a study)

### Added
- **`ClosingMala`** (`components/program/closing/`), a second design of the closing call to
  compare with `ProgramClosing`, which stays the default (`?closing=mala`, or the new
  Closing row in the `?study=1` switcher). An inset sheet of the dark evening (bark, with the
  paper's grain) laid on the paper, so the painted footer's sky still follows bare paper. On
  it the practice's days are strung as a mala, one brush bead a day on a ring placed with CSS
  `sin()` / `cos()`; as it comes into view the beads are told one by one from the top,
  clockwise, then the flame at the centre is put down and lit, its light added to the dark.
  Beside it on a laptop (a container query), under it on a phone: the line, the note, the
  call, and how long is left before the deadline ("Registration closes in 37 days"), counted
  from the viewer's own today in the browser's words (`closingDays.js`, Intl's relative
  time) and gone once the day has passed. Reduced motion: the beads and flame fade in.
- `ProgramPage` takes the closing's design as `Closing` (default `ProgramClosing`);
  `study.js` lists the designs (`CLOSINGS`, `closingNameOf`).

### Content
- `closing.days: 42` and `closing.deadline: { on: '2027-01-20', label: 'Registration closes' }`
  (Prototype, pending editorial approval), drawn only by `ClosingMala`; `toClosing` checks
  them.

## 2026-12-14: Questions, and the page's last word

### Added
- **`FaqAccordion`** (`components/program/faq/`), the default design of `faq` (`?faq=plain`
  keeps the plain one): on the sand, between the schedule and the closing call on the paper.
  Each question is a centred line in the light serif between hairlines, and a button
  (`aria-expanded`, `aria-controls`; its folded answer `inert`) that unfolds its answer at the
  sheet's pace (`--unfold` / `--fold`): a grid row from 0fr to 1fr, so the height animates
  smoothly in every browser, Safari included, without measuring. A native `<details>` can't
  fold back smoothly there. The open question turns clay and a brush dab is put down between
  it and its answer; there is no plus or chevron, which a centred line can't carry evenly.
  The first answer starts open. Several may be open at once, so opening one never moves the
  question under the reader's finger. Reduced motion: the answer is there at once, and its
  words fade in. `FaqItem` is one question.
- **Links to a section of the page** in `RichText`: `{ text, section }` scrolls to that
  section (`lib/sectionJump.js`, `jumpToSection`) and never changes the address. The section
  navigator takes such a jump as if its own name had been chosen (the head lands under its
  bar, focus goes to the heading); without a navigator, the section is scrolled to under the
  header. `normalizeProgram` leaves the words of a link to a section that isn't on the page
  plain, and keeps a link's words if its address is missing.
- **`ProgramClosing`**, the program page's closing call: `ClosingCall` (which gains an
  optional `mark`, set over its line; without one it is unchanged) with the content's brush
  marker. The flame is lit as the close comes into view, and a lamp's light (`Lamplight`)
  comes up around it and breathes. The Invitation lit the diya; the close keeps its flame.
  It stays on the paper, so the painted footer's sky follows with no edge.

### Content
- `faq`: the eyebrow "Before you join", and the answer to "Where do I take part?" now links
  to the schedule on the page rather than to a local-time page that doesn't exist yet
  (Prototype, pending editorial approval).
- `closing.mark: 'flame'` (Prototype, pending editorial approval); `normalizeProgram` now
  checks the closing too (`toClosing`).

## 2026-12-14: How it will happen: the schedule, rows chosen

### Added
- **`Tabs`** (`components/Tabs.jsx`), shared site-wide: a choice between a few short options as
  plain words in one segmented row, the current one in a soft wash of clay (no bar, no wave)
  that fades from one option to the next, slowly. `role="tablist"` / `tab` / `tabpanel`,
  `aria-selected`, `aria-controls`, roving tabindex, arrow keys with Home and End; a single
  option draws its panel alone. Two to four fit at 320px, their words wrapping evenly.
- **Three schedule designs** (`components/program/schedule/`), same props as `SchedulePlain`:
  - **`ScheduleRows`** (Aesop's ruled rows): each session a centred block between hairlines,
    its name in the serif, its days on one line ("Sundays · 31 Jan, 7, 14, 21, 28 Feb"), then
    its time; under the tabs the batch's hour in Devanagari, written on between two brush
    strokes, and written anew when another batch is chosen.
  - **`ScheduleAgenda`** (Stitch's itinerary, Luma): led by the date, large in a column; under
    the title the 42 days as one brush stroke (`Ornament`'s new `stretch`), a drop at the
    opening and completion, a dab on each Sunday, drawn first day to last. On a laptop a
    timetable whose batches share its dates; on a 320px phone each date leads its session.
  - **`ScheduleBand`** (Stitch's dark toggle band): the toggle and the sessions on a night band
    (both batches sit in India's dark hours, before sunrise and after sunset), the current tab
    filled with clay, the hour written in gold in a lamp's breathing light; the notes after it
    on the paper.
- **Local time, in every design** (`ScheduleTime`, `localWhen` in `scheduleFormat.js`): for a
  viewer outside IST, their own time leads ("Fri 22 Jan, 8:00 – 9:30 PM your time"), its day
  said where it moves, IST beneath; worked out with Intl from the ISO dates and the zone's
  offset. "Check the time where you are" (`ScheduleNotes`) shows only while IST stands alone.
  Prototype: `?tz=<IANA zone>` previews another viewer (`viewerZoneOf`, `ViewerZoneContext`).
- On a laptop (`SCHEDULE_SPREAD`, `lib/breakpoints.js`), or with one batch, the batches stand
  side by side with no tabs, so nothing is hidden behind a choice.
- `.arrive` (`base.css`): words that replace others fade in (`@starting-style`); on a change of
  batch only the times and names that differ do, and the rest stays still.

### Changed
- The schedule's default is now **rows** (the client's choice): `SECTION_KINDS.schedule` is
  `ScheduleRows`, first in `STUDY.schedule`; plain, agenda and band stay for comparison
  (`?schedule=`).
- Schedule content: a session's `to` is optional; a batch may name its `lang` (Prototype: the
  browser's language picks the batch shown first, `useBatch`) and a Devanagari `tag` (draft,
  pending editorial approval: उषा dawn for Hindi, सन्ध्या dusk for English); `zone.yours`
  ("your time") and `batchesLabel` (for screen readers) default in `normalizeProgram`, which
  now also checks the zone's offset and sorts a session's dates.

## 2026-12-14: Thirty minutes, every day: path chosen

### Changed
- The steps section's default is now **path** (the client's choice): `SECTION_KINDS.steps` is
  `StepsPath`, first in `STUDY.steps`; plain, days and verses stay for comparison (`?steps=`).

## 2026-12-14: The section navigator

### Added
- **`SectionNav`** (`components/nav/section/`), on the program page: the header's second line.
  Once the hero has gone, the bar unfolds from the header's lower edge and names the section
  being read; it folds back into the header as you return to the hero, and away past the last
  section (the closing call and footer). Header and bar are then **one pane of glass with one
  tone**: the bar's pane reaches up under the header, whose own panes step back
  (`<html data-section-nav>`, `sectionNavDock.js`), so the frost runs on across the join with
  no seam and the one soft edge and shadow lie at the bar's foot; the tone (smoky over dark
  sections and the clay band, milky over paper) is sampled once, at the bar's lower edge, and
  the app gives it to the header (`useSectionNavTone`), both changing together at the
  header's pace. When the bar has folded away (`afterTransitions`), the header takes its
  glass and its own sampling back. Laptops with room: every name in one centred row on a
  slimmer bar (36px), in the small sans (`t-body-s`) and the quieter ink, so it reads as a
  local index beneath the site's navigation, the current one in clay. Phones, or a row that doesn't fit (measured, following
  `data-nav-layout`): the current name centred, between the brush divider's halves
  (`rule-left` · name · `rule-right`, mark `rules`, the default) or alone (`none`), the
  whole bar the button; tapping it unfolds a paper sheet of every name, centred as in the
  phone menu, the current one in clay. Open, header, bar and sheet are one cream sheet: the
  navigator's paper reaches up under the header, and the header's light turns with it at a
  sheet's pace (`<html data-section-nav-sheet="open|folding">`, `--tone-sheet-open`); folding,
  the sheet folds first, then the paper clears back to glass, as `.nav--folding` does
  (`--tone-sheet-fold`, `--tone-sheet-fold-delay`, now tokens the header uses too). The bar
  arrives as the header's sheet does: it unfolds (`--unfold`), then the words come slowly
  (`--dur-slow`) once it has mostly settled; leaving, the words fade first, then it folds
  (`--fold`). Names cross-fade softly as you read on. The bar's name and the sheet's rows both use
  `t-statement-s`, so a name has the same letterforms in each (the serif's optical size follows the size). Names
  change by a cross-fade, nothing slides. Choosing one scrolls the section's head to just
  below the bar (instantly under reduced motion; the address never changes) and moves focus
  to its heading; the sheet folds on Esc, a tap outside, focus leaving and scroll; ↑ ↓ Home
  End move through it. Reduced motion: the bar and sheet fade instead of unfolding.
  Hooks: `useCurrentSection` (the section across the bar's lower edge, IntersectionObserver),
  `useSectionNavLayout`, `useSectionSheet`, `useSectionJump` (names the section it is going
  to while gliding past the others).
- Content: `sectionNav` on `ProgramContent` (false off, true or `{ join, label }` on; left
  out, on for 4 sections or more) and `navLabel` per section (its short name there, else its
  title, shortened with an ellipsis where it must). Panchakshari's short names are drafts,
  pending editorial approval. `normalizeProgram` returns the navigator's props.
- An optional Join at the bar's end (laptops) or the sheet's foot (phones), off by default:
  `sectionNav: { join: 'Join' }` with the program's `cta`. Demo: `?sectionnav=join`.
- Prototype: `?sectionnav=0|1|join`, `?navmark=rules|none` (the content's `sectionNav.mark`),
  and their rows in the `?study=1` switcher.
- `--z-sectionnav` (under the phone menu and the header's sheets, which cover it);
  `useNavLayoutName()` (the header's layout decision, for script outside the header);
  `MoreLink` takes `--more-link-ink` / `--more-link-ink-deep` from a parent on a dark surface.
- `--glass-milky-sheen` / `--glass-smoky-sheen` and `--glass-milky-edges` /
  `--glass-smoky-edges`: the glass's sheen and edges, now shared by the header (same values)
  and the navigator's pane.

## 2026-12-14: Thirty minutes, every day, three designs

### Added
- Three designs of the steps section, after `plain` (still the default, `?steps=`), on the
  sand, each leading to the Great Night as a lit lamp.
  **path**: the steps on one centred axis (Journey's mountain light, Aman's itineraries), each
  at its brush marker under its time in small capitals (Day 1 · 23 Jan, Days 1 – 42,
  Sundays · 31 Jan – 28 Feb, 6 March); the last step's flame drawn larger and lit as soon as
  the path shows, then the path down to each step put down in brush dabs as the reader
  reaches it, like footsteps (`useWalk`). On a laptop the path runs across.
  **days**: the 42 days as a calendar of brush dots in weeks from Saturday 23 January, each
  week labelled by its date: Day 1's drop and the five Sundays in clay, and Mahashivratri's
  flame alone after the sixth week, lit at once while the days fill in toward it. The steps
  follow as its key, each title led by its marker; the calendar is said in words for screen
  readers. On a laptop the calendar and its key stand side by side.
  **verses**: numbered verses, Devanagari numbers (१ २ ३) written on large in clay as each is
  reached, brush dividers (rule-left · dot · rule-right) between; the last step set on a band
  of night (`data-nav="dark"`), with its flame lit in place of a number. On a laptop the
  verses before it stand in a row over the band.
- Steps content: an optional `span` ({ start, days }), and per step `on` (ISO dates) and `mark`
  (`dot` | `drop` | `flame`), checked by `normalizeProgram` (real dates only, a span of 1 to
  366 days, known markers). Panchakshari's (pending editorial approval): 42 days from
  23 January; Mahashivratri on Sat 6 March 2027, the night after Day 42 (Fri 5 March, the
  completion), as "42 days before Mahashivratri" counts. `scheduleFormat.js` exports `dateOf`.

## 2026-12-14: The mandala on gold

### Added
- **mandala-gold**, the client's choice for the mantra section and now the page default
  (`SECTION_KINDS.mantra`, first in `?mantra=`): the mandala on row's pale gold band, since
  the invitation above is already on clay. `MantraMandalaGold` sets `MantraMandala`'s new
  `tone` (`clay` | `gold`), which only swaps the colours the figure reads: syllables and ॐ in
  clay, sounds in ink, elements in clay, the bridge in the second ink, beads in ochre; no
  `data-nav="dark"`, so the header stays light glass. On a figure under 360px (phones at 390
  and less) its rings draw in a little, so the side readings keep a gutter's room inside the
  page's, and a long element wraps a little sooner.
- `Lamplight`'s `blend` (`lay` | `add` | `gild`), in place of `additive`: `gild` (overlay)
  makes the light a saturated gold heart on a pale ground.

### Changed
- The mandala (both tones) recites as the mantra is said: ॐ first, at the centre, its light
  coming up with it, then न म शि वा य clockwise from the top, one to a breath. The clay
  mandala's end state is pixel-identical to before.
- Row's Om light gilds its gold band instead of laying ochre on it, which read as a brown
  smudge.

## 2026-12-14: Five syllables, three designs

### Added
- Three designs of the mantra section, after `plain` (still the default, `?mantra=row|ladder|mandala`).
  Each glosses the name under the title on a ruled strip (`MantraTerms`: Panch · Akshar ·
  Naad, each word over its meaning, a spec sheet's line) and writes the syllables'
  Devanagari on in turn, one to a breath.
  **row**: the five side by side in one ruled row (Devanagari large in clay, the sound and the
  element under it), written left to right; then a second beat on a pale gold band from edge
  to edge, where ॐ is written large and the lamp's light comes up around it and breathes, over
  what Om is; the paragraph closes on the paper. Five always share one line (at 360 too);
  when a column's words can't fit (seven on a phone), `useOneRow` measures it and the row
  becomes two even rows (4 + 3).
  **ladder**: ॐ written and lit at the head, then a ruled row to each syllable about a centred
  axis (the Devanagari reaching to it from the left, so the five read down as the mantra in a
  column; the sound over the element to the right; a brush bead on the axis), chanted on from
  the top, after ॐ.
  **mandala**: on a band of clay (`data-nav="dark"`), ॐ at the centre of a ring of the
  syllables with a mala's beads between them and each reading outside the ring; recited round
  the ring from the top, the beads touched after each syllable, then ॐ written at the centre
  and the lamp's light added there (as the invitation's diya's) to breathe. Placed by angle
  with CSS `sin()` / `cos()`, so 3 or 7 sit as evenly as 5; sized by its own width (cqi).
  Reduced motion: the writing fades in over the same stretch, the beads fade in, the light
  comes up without breathing.
- `Lamplight` (`components/program/`): the lamp's light, taken out of `LampVoice` so the
  mantra's ॐ can be lit by the same pool (lamp, night and band look exactly as before:
  compared pixel for pixel).
- `--dur-syllable` (tokens): from one syllable of a mantra to the next as each is written on.

### Changed
- A mantra's syllables and its Om may carry `script`, their Devanagari (`MantraSection`);
  `normalizeProgram` keeps it. Panchakshari's are न म शि वा य and ॐ, pending editorial
  approval. `MantraPlain` doesn't show them and looks as before.
- `Invocation` takes `size` `xl` (the title's size) and `xxl` (the display's), for a syllable
  set as a figure, and a parent may pace it with `--invocation-write`; it is never
  letterspaced, even in a role whose Latin is tracked in.
- `SectionHead`'s `mark` may be a small figure as well as an ornament.

### Fixed
- `Invocation`'s writing mask cut off the top of a vowel sign that rises over the headline
  (शि in the invitation's ॥ ॐ नमः शिवाय ॥, and the list's words): the mask now has room for
  it, and the line sits where it did.

## 2026-12-14: What may open up in you, three designs

### Changed
- The list section's default is now **words** (the client's choice): `SECTION_KINDS.list` is
  `ListWords`, first in `STUDY.list`; plain, litany and deck stay for comparison (`?list=`).

### Added
- The band's diya now throws its light on the clay: `LampVoice`'s glow, added (screen) in
  pale cream-ochre through ochre so the terracotta warms toward amber around the flame, coming
  up as the flame catches and breathing as night's does (`LampVoice` gains `lit`, `additive`
  and `children`; lamp and night are unchanged).
- Three designs of the list section, after `plain` (still the default, `?list=litany|words|deck`):
  **litany**, the experiences recited on the sand: centred serif verses between hairlines,
  the first set larger as the lead, each closed by its number in Devanagari between dandas
  (॥ ३ ॥), as a shloka is; as the reader reaches a verse, its rule is drawn out from the axis
  and its words come up from the soft ink to the full (a fade under reduced motion).
  **words**, on the night surface: each experience led by its own Devanagari word in gold,
  written on as it comes into view, its sentence in cream under it, a brush dab (`dot`)
  between them; under the title the list's emblem is painted between the brush divider's
  halves (`rule-left`, `rule-right`). **deck**, one experience to a sheet of paper (grain, a
  fine edge with a rule printed inside it, flat) in a row that scrolls sideways and snaps,
  the next sheet's edge showing; each sheet paints its emblem and writes its word as it
  arrives; the closing words and the call are the last leaf; under the row a brush dab per
  leaf, lit while it shows, between two arrows. The row is focusable (arrow keys), works by
  touch and trackpad and never takes over the page's scroll; on a laptop three sheets fill
  the column. About one phone screen tall (582px at 390, 613px at 360).
- `useDeck` (`components/program/list/`): which sheets of a snapping row are in view, and a
  step for the arrows, watched with an IntersectionObserver on the row.

### Changed
- A list's items may be `{ text, tag?, emblem? }` as well as strings; `normalizeProgram`
  makes every item an object, and a list may name an `emblem` (`ListSection`, `ListItem`).
  Panchakshari's list gets its words, emblems and the lotus (`sadhana`), marked as pending
  editorial approval. `ListPlain` shows `item.text` and looks as before.
- `Invocation` takes `size` (`m`, or `l` for a single leading word) and `lang` (`sa`, or `hi`).

## 2026-12-14: Ornaments, drawn with the logo's brush

### Added
- `icons/Ornament` with `ornament.css`: the marks between and around words, in the same hand
  as the logo, the arrows and the bottom bar (saadho-animations `ornaments/build.py`, copied
  by `scripts/sync-ornaments.mjs`). Sign-off rules `rule-s` / `rule-m` / `rule-l` (48, 72,
  120px), a divider's halves `rule-left` / `rule-right` (56px, heavy beside the emblem), and
  `dot`, `drop` and `flame` markers. Optional `drawn` paints one on.

### Changed
- The band's sign-off under the closing line is the `rule-m` ornament (tapered, a touch
  fuller in the middle) in place of the uniform `InkLine`; `ink-line--rule` is gone from
  `brush-icons.css`.

## 2026-12-14: The invitation is chosen: band

### Changed
- The client chose **band** for the invitation: it is now the default design of `prose`
  (`SECTION_KINDS`, and first in the study). `plain`, `lamp`, `night` and `sacred` stay
  registered for comparison (`?study=1`, `?prose=`).
- The header turns smoky, with cream marks, while it passes over the clay band (the band is
  marked `data-nav="dark"`); before, it stayed milky with a pinkish tint.
- The band's closing line is signed off with the brush ink line (`InkLine`, new `ink-line--rule`
  style in `brush-icons.css`) in place of the logo's wave, which read as a smile.

## 2026-12-14: The invitation, three more letters

### Added
- Three new designs of the prose section, after the client found the last round too plain
  (`?prose=band|night|sacred`; `lamp` stays to compare). Each is the centred letter, and each
  lets Gurudev's words stand apart from the text around them, borrowing from the two Stitch
  concept pages while keeping our type, tokens and emblems:
  **band**, his words leave the paper onto a band of clay that runs edge to edge, in cream at
  the large statement size, with the emblem painted on above them and, under his name, the
  sacred line written on; **night**, the whole letter on the night surface (the Great Night),
  the diya's light stronger and wider around his words, ochre accents, and the letter signed
  off with the sacred line in place of the wave; **sacred**, on the paper with Stitch's
  ornaments: the sacred line over the head, the emblem between two hairlines under the title,
  and his words on a flat parchment sheet with a fine rule inside its edge, his name in clay.
- Optional `invocation` on a prose section: a short sacred line in Devanagari. The
  invitation's is the Panchakshari mantra, ॥ ॐ नमः शिवाय ॥ (pending editorial approval).
  `Invocation` sets it, written on from left to right (faded in under reduced motion).
- `--font-devanagari` (Noto Serif Devanagari, weight 300, loaded with the other faces; its
  files, about 65KB, are fetched only where such a line shows).
- `ProseLetter`: `surface`, `crown`, `mark` and `signOff`. `SectionHead`: `mark`. `LampVoice`:
  the lamp's voice, shared by lamp and night (lamp looks as it did). `Quote`: `--quote-name`.

### Removed
- The **portrait** and **pull** designs, the quote's `photo`, `Quote`'s `sign` and
  `PHOTOS.portrait` with its photo.

## 2026-12-14: The invitation, three letters

### Added
- Three designs of the prose section, to compare with the plain one (`?prose=portrait|lamp|pull`).
  All are a centred letter (`ProseLetter`): the opening line in the light serif, so it isn't
  read as the text below; the closing line signed off with a long, low stroke of the logo's
  wave. Each gives Gurudev's words their own element:
  **portrait**, a small portrait printed onto the paper beside his name, black and white, then
  colour blooming from his face; **lamp**, the passage's emblem (a diya) painted on above the
  words and a small pool of warm light that comes up around them and breathes, very slowly
  (stilled under reduced motion); **pull**, a magazine's pull quote, a size up between two
  hairlines, his name let into the lower one.
- Optional `photo` on a prose section's quote, and an optional `emblem` on the section. The
  invitation's emblem (`isht`, the diya) is a stand-in. `PHOTOS.portrait`: Gurudev's face,
  cropped from the listening photo.
- `Quote`: `align="center"` (the name between two lines, the lines balanced), `size="m"`,
  `sign` (something of the speaker's beside the name, in place of its line), and
  `--quote-line` to lengthen the lines. `SectionHead`: `introRole`.

## 2026-12-14: Program page sections, plain

### Added
- **The program page's content sections** (`components/program/`, copy in `panchakshari.js` from
  `ref/PNS_1.1 Updated.docx`): the invitation (prose), what may open up (list), the mantra,
  the rhythm (steps), the schedule and the questions (faq), between the hero and the closing
  call. Each kind is a plain, honest baseline for now: one centred column, no motion. A kind's
  component is looked up in a registry (`sections.js`), and every design of a kind takes the
  same props, so designs drop in one for another. Sections share a shell (`Section`: paper,
  sand or night surface, `data-nav="dark"` on night) and a head (`SectionHead`).
- `normalizeProgram` (`programContent.js`): checks the sections once, like `normalizeNav`.
- `RichText`: inline text with links, as the CMS sends it. `lib/content.js`: the helpers both
  checkers share (`normalizeNav` now uses them).
- Spacing tokens for sections (`--section-eyebrow-gap`, `-title-gap`, `-head-gap`, `-item-gap`,
  `-para-gap`) and `--measure`.
- Prototype: `?study=1` shows a switcher to scroll to each section and try its designs;
  `?<kind>=<variant>` picks one (`pages/program/study.js`).
- The FAQ's title is a draft ("Frequently asked questions"), pending editorial approval.

### Changed
- `--section-y` is 64px at its least on phones (was 80px): a trial, so a section's core fits one
  phone screen. It also shortens the closing call's padding there (below 800px wide).

## 2026-12-14: Program page, painted footer

### Added
- **Panchakshari program page**, now the page the prototype opens on (`src/pages/program/`):
  the photo hero (Gurudev with folded hands), its call and four facts, then a closing call on
  the plain paper. `ProgramPage` is a template; each program is a content file
  (`panchakshari.js`). The facts' wording is a draft, pending editorial approval.
- **Painted footer** (`footer/PaintedFooter`), the main footer: the page runs out into a
  watercolour of the ashram's valley and the links sit on its bare paper. From the approved
  study in saadho-animations/footer (`scripts/sync-footer-painting.mjs`, `--paper-painted`).
- **Addresses** (prototype, `src/routes.js`): `#/satsang` shows the Satsang page; anything
  else the program page. The header, phone menu and bottom bar mark the page you're on.
- `ClosingCall`: a page's last word before the painted footer.

### Changed
- The footer is split in two: `FooterLinks` (the shared words) inside `PaintedFooter` or
  `HimalayaFooter` (Satsang's dark one, as before). Each page picks its own.
- The dark footer takes the painted footer's link layout: two columns on phones, where the
  middle of three runs beside the other two (132px shorter at 390 wide), the base row wraps,
  and group titles sit a little further from their links.
- The Satsang hero is now `hero/PageHero` plus Satsang's calls and facts, and `SatsangStrip`
  draws through `FactStrip`. No visible change (0 changed pixels at 390 and 1440).

## 2026-12-14: Typography system, serif candidates

### Added
- **Type roles.** One hierarchy for the whole site, defined once in `src/styles/tokens.css`
  and worn as classes from `src/styles/base.css`: display, title, heading, statement-l / -m /
  -s / -xs, lede, body, body-s, meta, label. Each role is a whole recipe (family, weight,
  size, line height, tracking). The large ones grow smoothly from a 360px phone to a 1440px
  laptop; the small steps sit a major second apart (12, 13, 15, 17, 19). Components wear the
  classes, or `font: var(--font-<role>)` where a class can't reach, and set only colour and
  layout. AGENTS.md §3 states the rule and the few geometry exceptions.
- **Type specimen** (`?specimen=type`, prototype only): every role with its live values and
  Saadho's words, plus a Sanskrit transliteration line.
- **Serif preview** (`?serif=<id>`, prototype only, `src/fontPreview.js`): try Newsreader,
  Literata, Cormorant Garamond, EB Garamond, Alegreya, Spectral or Marcellus in place of
  Fraunces, on the real pages and the specimen. A candidate without a 300 weight sets the
  light roles to 400 on purpose.
- `--serif-axes` / `--serif-axes-display`: the serif's own variation settings, so changing
  typeface is one edit (they were repeated in 15 places).

### Changed
- All serif statements share one line height (1.35); a few rows were re-padded to keep
  their height.
- The phone menu and hero titles follow the shared fluid line (about 1px larger on phones).
- The facts strip's small lines are 13px on phones (were 12px); footer column titles use the
  label role; the phone menu's Live tag is 12px (was 10px).
- Form fields inherit the page font.

### Removed
- The old one-off size tokens (`--fs-xl`, `--fs-2xl`, `--fs-3xl`, `--fs-display`,
  `--fs-title`, `--fs-statement-*`, `--fs-label`, `--track-label`) and the unused `.serif` and
  `.title` classes.

### Known
- Fraunces, as loaded today, sets the macrons on ā and ī in the wrong place, so IAST words
  like Sādhanā render wrongly. Newsreader and Marcellus lack the dot-below letters (ṛ ṣ ṇ ṃ ḥ).
  Literata and Spectral cover all of them.

## 2026-12-13: Satsang page reset, new site menu

### Changed
- **Satsang page.** Only the hero remains: the photo edge to edge under a dark fade at the
  top and foot, light words, Join on Sunday and Ask Gurudev with their fold-out panels. The
  first, longer design (scenes over the Himalayas) is frozen in `archive/satsang-v1/` and is
  not built.
- **Site menu.** Gurudev · Satsang · Programs · Teachings · Meet Gurudev · Saadho Naad ·
  Seva · Donate · Sign in. Programs and Teachings open panels; Programs has an "Advanced"
  group. Donate is a plain link; campaigns are reached from the Donate page. Ask Gurudev is
  reached from the Satsang page.
- **Phone bottom bar.** Home · Satsang · Programs · Namo Abhyas · Menu. The fourth tab reads
  Teachings once the person has completed Namo Abhyas (`?namo=done`). Labels fit five places
  from 360px.
- **Phone header.** Logo · Sign in (your circle once signed in) · ☰. Sign in opens the same
  card as on laptops.
- **Footer.** Its columns follow the menu, and its words come from the navigation content.
- Hero photo framing for phones lives in the content (`photo.positionNarrow`).

### Added
- **Footer scene.** The end of the Himalaya descent (dusk sky, misty ranges, the ashram with
  its lamp lit) as one still SVG at the top of the footer, loaded only as the footer nears
  (36 KB compressed). Generated by `footerSceneSvg` in saadho-animations and copied in by
  `scripts/sync-himalaya.mjs`.
- **Link groups** in the navigation content (`{ label, items }`), shown in the header panels,
  the phone menu and the footer (`LinkGroups`).
- **Bar shortcuts to pages**, and `before`: what a tab shows until a person reaches a
  milestone.
- **Brush icons** for Home (the ashram, its lamp lit) and Namo Abhyas (joined palms, in a
  bow), each with its own release motion.
- **Donate's pulse as a way out.** In the phone menu, Donate pours its clay wave, then opens
  the Donate page (`usePulseExit`); at once under reduced motion.

### Studies and references
- **Hero panels study** (`saadho-animations/hero-panels/`, `make hero-panels`): Join on
  Sunday and Ask Gurudev opening into their forms, the design the site's panels come from,
  with its handoff notes (`HANDOFF.md`) and a screenshot in the top-level README.
- **Satsang v4 study** updated, with its photos in `saadho-animations/satsang/photos/`.
- **Reference documents**: the Satsang and Live Satsang copy and the site plan
  (`saadho-animations/ref/`), the PNS 1.1 document, and two Stitch designs for the Donate page
  and the Winter Seva campaign (`saadho-app/ref/`).

### Removed
- The full-page Himalaya backdrop, its hook and the `?bg` / `?dusk` previews.
- The You tab in the bottom bar, the old About / Sangha / Wisdom sections, the Program
  Finder line, and their photos.

## 2026-12-11 to 2026-12-13: First prototypes

- The site's navigation: a still header whose light changes, panels with photos that bloom
  into colour, the phone menu that opens as a ripple, the bottom bar with brush icons, and
  Donate's clay pulse. Content in one CMS-shaped object (`navData.js`, `normalizeNav`).
- Sign in and My Sadhana Space in the header card and the phone menu.
- The first Satsang page: hero, sections below it, the Join and Ask panels shared across the
  page, and a version set in the Himalayas (now archived).
