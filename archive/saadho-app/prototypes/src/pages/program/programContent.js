import { slug, text, uniqueKey, warnIn } from '../../lib/content.js';
import { DEFAULT_PAGE_THEME } from '../../lib/pageTheme.js';
import { DEFAULT_MARK_SET, MARK_SETS } from '../../components/icons/markSets.js';

/*
  A program page's content (its typedefs first), checked once (see ProgramContent below). Like
  normalizeNav (components/nav/navContent.js), normalizeProgram() takes the content as an
  editor or the CMS wrote it and returns one dependable shape: sections whose kind has no
  component, or that lack what they need, are dropped with a warning in development; so are
  incomplete entries inside them; ids are made safe and unique. It never throws.
*/

/**
 * @typedef {object} ProgramCta
 * @property {string} label
 * @property {string} href
 *
 * @typedef {object} ProgramFact
 * @property {string} label  for screen readers: what the value is
 * @property {string} value
 * @property {string} [sub]  one quiet line under it
 *
 * @typedef {object} ProgramContent
 * @property {string} [theme]  the page's colour theme: the name of a block in styles/theme.css
 *   (Page themes), put on <html> as data-theme (lib/pageTheme.js); default 'dusk'. A name with
 *   no block there wears the base palette
 * @property {string} [marks]  how the page's markers are drawn: the name of a set in
 *   components/icons/markSets.js (MARK_SETS), which says what a flame or a bead is on it, put
 *   on <html> as data-marks; default 'brush', the brush's own. A name with no set draws those
 * @property {{ design?: string,
 *              photo: { src: string, alt: string, position?: string, positionNarrow?: string },
 *              title: string, mark?: string, byline?: string, lede?: string, ledeAccent?: string | string[],
 *              ledeNarrow?: string }} hero
 *   drawn in the design it names (`design`: one of HERO_DESIGNS in components/hero/heroes.js,
 *   the first when left out or unknown: the words on the left with the call; 'centred' sets
 *   them down the middle, with no call); photo.positionNarrow frames it for the stacked layout
 *   on phones and tablets; byline: a short line in the serif under the title ('With Gurudev Sri
 *   Anish'); lede: a sentence or two; ledeNarrow: a shorter one for a phone, in its place
 * @property {ProgramCta} cta          the program's one call, in the hero (where its design has
 *   one) and at the close
 * @property {string} factsLabel        what the hero's facts are about, for screen readers
 * @property {ProgramFact[]} facts      along the foot of the hero
 * @property {ProgramSection[]} sections  between the hero and the closing call, in order;
 *   each is drawn by the component its `kind` names (components/program/sections.js)
 * @property {{ design?: string, text: string, note?: string | (string | { text: string, strong?: boolean })[], cta?: ProgramCta, after?: string,
 *              quote?: { text: string, name: string },
 *              painting?: { src: string, alt?: string, width?: number, height?: number },
 *              mark?: 'dot' | 'drop' | 'flame' }} closing
 *   the page's last word, drawn in the design it names (`design`: one of CLOSING_DESIGNS in
 *   components/program/sections.js, the first when left out or unknown); after: a quiet line under the
 *   call (the deadline); quote: someone's words that sign it off after the call; painting: a
 *   painting set over it on its own paper, which fades into the page's (assets.js PAINTINGS;
 *   width and height, its size, hold its room while it loads; alt only if it says something
 *   the words don't); mark: a brush marker (icons/Ornament) set over it when there is no
 *   painting, the flame lit in a lamp's light
 * @property {boolean | { join?: string, label?: string, showAll?: string }} [sectionNav]
 *   Content kept for the section navigator, which no page draws now (it is in the archive:
 *   src/archive/nav/section): whether a page has one (false off; true or an object on; left
 *   out, a page of 4 sections or more), a short label ('Join') for the program's cta at its
 *   end, and what it is and what its bar does, for screen readers. Each section names itself
 *   in it with its `navLabel`
 *
 * RichText: inline text that may hold links,
 *   `string | Array<string | { text, href } | { text, section }>` (components/RichText.jsx):
 *   href leaves the page (mailto:, another page); section names a section of this page by its
 *   id, which the link scrolls to (one not on the page leaves its words plain)
 *
 * The sections. Each has a `kind`, a `design`, an `id` (what a link, or the study switcher,
 * scrolls to), an optional `eyebrow` and a `title`, then the fields of its kind. `design`
 * names how the section is drawn, one of its kind's designs (components/program/sections.js);
 * left out, or one the kind lacks, it is drawn in the kind's first. Every design of a kind
 * takes exactly these fields as props (without `kind` and `design`). An optional `navLabel`
 * names the section in the archived section navigator (src/archive/nav/section), in a word or
 * two ('Schedule'); without one it is named by its title. It is kept for that navigator;
 * normalizeProgram doesn't read it.
 *
 * @typedef {object} ProseSection  an opening or a passage; needs a title and one of lede, quote, body
 * @property {'prose'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {string} [titleEm]  the title's last words, in the section's accent colour
 * @property {'small'} [titleSize]  the title set a step smaller on a laptop (32px, H3), for one that is a long line
 * @property {string | Array<string | { text: string, strong?: boolean }>} [lede]  the line that
 *   opens it, or a few, each on a line of its own; strong sets one in bold
 * @property {boolean} [wide]  (prose) the paragraphs run on the voice's wider measure
 * @property {{ text: string, name: string, accent?: string | string[], size?: 's' | 'm' | 'l' | 'highlight' }} [quote]  someone's words (accent: a word in them, or a few, set in the gold; size: the quote's role, 'm' when left out, 'highlight' the paragraph highlight's)
 * @property {string[]} [body]                         paragraphs
 * @property {string} [coda]                           the closing line
 * @property {string} [emblem]  a brush emblem (icons/Emblem) the passage may be drawn with;
 *   a variant that has no place for one leaves it out
 * @property {string} [invocation]  a short sacred line in Devanagari (a mantra, ॥ … ॥),
 *   set as ornament around the passage; a variant that has no place for one leaves it out
 * @property {{ src: string, focus?: string, width?: number, height?: number }} [backdrop]  a
 *   painting the passage may be set over (decorative), its subject at its centre or at its
 *   focus ('50% 23%', x then y), and its size in pixels where a design lays it as a band from
 *   edge to edge, so the band can take the painting's own shape; a variant that has no place
 *   for one leaves it out
 *
 * @typedef {object} ListSection  needs one item at least
 * @property {'list'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {string} [intro]                          the line leading into the items
 * @property {Array<string | ListItem>} items          a plain string is { text }
 * @property {string | Array<string | { text: string, strong?: boolean, lead?: string }>} [outro]  a paragraph
 *   after them, or a few lines, as a prose's lede (a strong line's lead: its first words, in the ink)
 * @property {ProgramCta} [cta]
 *
 * @typedef {object} ListItem  normalized, every item is one of these
 * @property {string} text
 * @property {string} [name]    a word or two naming it in the page's language ('Peace'), which
 *   a design that shows one experience at a time may set as its heading
 * @property {string} [lead]  the first words of the name, set in the ink while the rest is in the gold
 * @property {string} [emblem]  a brush emblem (icons/Emblem) to draw with it
 * @property {string} [gold]  its icon brushed in gold (its src, assets.js GOLD_ICONS), which a
 *   design may draw in its emblem's place; decorative
 *   Variants without a place for name, emblem or gold leave them out
 *
 * @typedef {object} MantraSection  needs one syllable at least
 * @property {'mantra'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {{ word: string, meaning: string }[]} [terms]  what its name means, word by word
 * @property {string | Array<string | { text: string, strong?: boolean }>} [intro]  or a few
 *   lines, as a prose's lede
 * @property {{ sound: string, element: string, elementScript?: string, meaning?: string, script?: string, emblem?: string }[]} syllables
 *   elementScript is the element's name in Devanagari ('अग्नि'), read with its English one
 *   meaning is what the element is in the reader ('What is solid in you…'), which the designs
 *   that let a syllable be chosen show under the figure
 *   script is the syllable in Devanagari (शि), which the designs that have a place for it set
 *   as the figure, with the sound under it; emblem names a brush emblem (icons/Emblem) to
 *   draw with it, in the place a design keeps for one; none are drawn yet
 * @property {string} [bridge]                         the line that joins the syllables to what follows
 * @property {{ sound: string, text: string, script?: string }} [om]  script: ॐ
 * @property {string[]} [body]
 *
 * @typedef {object} ProcessSection  a few steps taken in order towards an outcome (applying,
 *   being reviewed, being confirmed); the last step is the outcome, which a design may set
 *   apart. Needs one step with a title. Unlike `steps`, it has no days: it is not a rhythm.
 * @property {'process'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {string | Array<string | { text: string, strong?: boolean }>} [intro]  the line
 *   that opens it, or a few, as a prose's lede
 * @property {{ title: string, text?: string, label?: string, icon?: string,
 *   figure?: { value: string, label?: string } }[]} steps  figure is an amount the step asks
 *   ('₹13,000', and whom it is for, if the content says), set after its text; label is
 *   the step's name for its place in the order ('Step 1'), where a design shows one; icon, its
 *   painted icon (a src, as a list item's `gold`), which a design may draw in the place it keeps
 *   for one, and decorative
 * @property {ProgramCta} [cta]
 * @property {string} [note]
 * @property {{ src: string, focus?: string, width?: number, height?: number }} [backdrop]  a
 *   very pale painting the steps may stand over, as a passage's backdrop (painted on the page's
 *   paper): a design that lays a ground lays it along the section's foot, and the others leave
 *   it out
 *
 * @typedef {object} StepsSection  needs one step at least
 * @property {'steps'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {string | Array<string | { text: string, strong?: boolean }>} [intro]  the line
 *   that opens it, or a few, as a prose's lede
 * @property {StepsStep[]} steps
 * @property {{ start: string, days: number }} [span]  the days the steps run over: the first
 *   (ISO date) and how many; the designs that draw the days (a calendar, a path's dates) need
 *   it, the others leave it out
 * @property {ProgramCta} [cta]
 * @property {string} [note]
 *
 * @typedef {object} StepsStep
 * @property {string} title
 * @property {string} text
 * @property {string[]} [on]  the days it falls on (ISO dates), in the span or the week after
 *   it; a step without them runs through the whole span (a daily practice)
 * @property {string} [label]  what the designs that name its days say in their place ('Day 1'),
 *   where the dates are told elsewhere (the schedule)
 * @property {'dot' | 'drop' | 'flame'} [mark]  the brush marker (icons/Ornament) that keys it
 *   to its days, wherever a design draws them: a step's days in clay, gold for the flame
 *   (a lamp: the designs light it)
 * @property {{ src: string, focus?: string }} [backdrop]  a painting the step may be set over,
 *   as a passage's backdrop; a design that sets the last step apart may set it there, its
 *   subject where the marker would be, and the others leave it out
 *
 * @typedef {object} ScheduleSession
 * @property {string} name
 * @property {string} [day]   which day of the sadhana it is ('Day 1'), which a design may set under its days
 * @property {string} [text]  what happens that day, which a design may set under the name
 * @property {string[]} on   ISO dates (YYYY-MM-DD), calendar days in the program's zone
 * @property {string} from   24-hour time, HH:MM, in the program's zone
 * @property {string} [to]   left out, the session simply begins at `from`
 *
 * @typedef {object} ScheduleBatch
 * @property {string} id
 * @property {string} label
 * @property {string} [lang]  the language it is held in ('hi'): a viewer whose browser speaks it
 *   is shown it first
 * @property {{ label: string, href: string }} [localTime]  where to see this batch's times in the
 *   reader's own zone, in place of the section's
 * @property {ScheduleSession[]} sessions
 *
 * @typedef {object} ScheduleSection  needs one batch with one session at least
 * @property {'schedule'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {string} [summary]
 * @property {{ offset: string, label: string, yours?: string }} zone  the zone every time is in
 *   (offset: '+05:30'), its name, and what the viewer's own time is called beside it ('your time')
 * @property {ScheduleBatch[]} batches
 * @property {string} [batchesLabel]  what the choice between batches is called, for screen readers ('Batches')
 * @property {{ label: string, href: string }} [localTime]  where to see the times in the reader's own zone
 * @property {{ label: string, text: string }[]} [notes]
 * @property {ProgramCta} [cta]  the call under the table, which goes with it when the section is off
 * @property {string} [note]  a quiet line under the call
 *
 * @typedef {object} FaqSection  needs one question with its answer at least
 * @property {'faq'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {{ q: string, a: RichText }[]} items
 * @property {string} [showAll]  what a design's control that shows every answer at once says
 *   ('Show all answers')
 * @property {string} [hideAll]  what it says once every answer is shown ('Hide all answers')
 *
 * @typedef {object} FlowSection  the order of an event, in time; needs one moment with a name
 * @property {'flow'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {string | Array<string | { text: string, strong?: boolean }>} [intro]  as a prose's lede
 * @property {string} [icon]  a painted drawing of the bottom bar's (icons/BarIcon: 'sadhana' is the Programs lotus)
 *   that keys every moment in place of the painted ember; the culmination keeps its flame
 * @property {FlowMoment[]} moments  in the order they happen; the last is the culmination,
 *   which a design may set apart
 * @property {string} [coda]
 * @property {{ src: string, focus?: string }} [backdrop]  a painting of the night's end, as a
 *   passage's backdrop: a design that paints the night may run its foot out through it, its
 *   top the night and its foot the surface below, and the others leave it out
 *
 * @typedef {object} FlowMoment
 * @property {string} name
 * @property {string} [text]
 * @property {string} [time]  when it happens ('6 PM'), which a design may set as its label
 * @property {'dot' | 'drop' | 'flame'} [mark]  a brush marker (icons/Ornament) keying it
 * @property {{ src: string, focus?: string }} [backdrop]  a painting of the moment, as a
 *   passage's backdrop; a design that paints the night may set it by the moment's words, and
 *   the others leave it out
 * @property {Array<{ src: string, alt: string, position?: string, width?: number, height?: number }>} [photos]
 *   two or three photographs of the moment, which a design that shows the night in photographs
 *   sets beside its words, and the others leave out (more than three are cut to three)
 *
 * @typedef {object} VerseSection  a poem; needs one line
 * @property {'verse'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {string[]} lines  one line of the poem per entry
 * @property {string} [name]   who wrote it
 * @property {{ src: string, focus?: string }} [backdrop]  a painting the poem may be set on,
 *   as a passage's backdrop (painted on the dawn's paper, --paper-dawn); a design that
 *   paints the poem lays it under the words, and the others leave it out
 *
 * @typedef {object} RelatedSection  a passage that points to another page; needs page.title,
 *   page.href and page.label
 * @property {'related'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {string | Array<string | { text: string, strong?: boolean }>} [lede]  as a prose's lede
 * @property {string[]} [body]  paragraphs
 * @property {string} [note]    one line to stand out ('Mandatory for all participants')
 * @property {{ title: string, href: string, label: string, text?: string,
 *              photo?: { src: string, alt: string, position?: string, positionNarrow?: string } }} page
 *   the page it points to: its name, address, the link's words and one line about it, with
 *   a photograph (as a section's `photo`)
 *
 * @typedef {object} VoicesSection  what seekers say of the sadhana; needs one voice
 * @property {'voices'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {{ text: string, name: string, lang?: string }[]} items  each a quote and who said it;
 *   `lang` ('hi') marks one in Devanagari
 *
 * @typedef {object} ContributionSection  what taking part asks; needs one amount
 * @property {'contribution'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {{ label: string, value: string }[]} amounts  each a figure ('₹13,000') and whom it is for
 * @property {string[]} [lines]  what the contribution includes, and how places are offered
 * @property {ProgramCta} [cta]
 * @property {string} [note]     a quiet line under the call
 *
 * @typedef {object} GallerySection  glimpses of an event in photographs; needs one photo
 * @property {'gallery'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {string | Array<string | { text: string, strong?: boolean }>} [intro]  as a prose's lede
 * @property {GalleryPhoto[]} photos  in the order the editor set
 * @property {{ src: string, focus?: string, width?: number, height?: number }} [backdrop]  a painting
 *   laid along the section's foot (painted on the dawn's paper, --paper-dawn); a design that
 *   takes it (cards) sits on the dawn and lets it end the section
 * @property {string} [earlier]  what a design that names its way back through the photos calls
 *   it ('Earlier': the night's photos run in its order, dusk to dawn)
 * @property {string} [later]    and its way on ('Later')
 *
 * @typedef {object} GalleryPhoto
 * @property {string} src
 * @property {string} alt  what it shows; one without is given its caption, so it still says something
 * @property {number} [width]   its size in pixels, kept only as a pair (the CMS sends both):
 * @property {number} [height]  a design holds its shape while it loads and lays mixed shapes
 *   without cropping them; without them a design takes it as a landscape
 * @property {string} [position]  how it is framed where a design crops it ('50% 30%')
 * @property {string} [caption]   a few words under it, which a design may set as the photo's name
 * @property {string} [label]     a word or two over the caption naming the moment ('Kirtan'),
 *   which a design that sets the caption large may set above it as its overline
 * @property {string} [text]      a sentence about it, which such a design may set under the caption
 *
 * @typedef {ProseSection | ListSection | MantraSection | StepsSection | ProcessSection | ScheduleSection | FaqSection |
 *   FlowSection | VerseSection | RelatedSection | ContributionSection | VoicesSection | GallerySection} ProgramSection
 */

const warn = warnIn('program content');

/** Ids the page already uses for something else. */
const RESERVED = new Set(['main', 'root', 'hero-title']);

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const CLOCK = /^\d{2}:\d{2}$/;
/** A zone's offset from UTC: '+05:30' */
const OFFSET = /^[+-]\d{2}:\d{2}$/;
/** A language's tag, as a batch names its own: 'hi', 'en', 'pt-BR' */
const LANG = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
/** What a schedule's choice of batch is called for screen readers, and the viewer's own time
    beside the program's, when the content doesn't say */
const BATCHES_LABEL = 'Batches';
const YOURS = 'your time';
/** What a faq's control that shows or hides every answer says (FaqAsk), when the
    content doesn't say */
const FAQ_SHOW_ALL = 'Show all answers';
const FAQ_HIDE_ALL = 'Hide all answers';
/** What a gallery's way back and way on through its photos say, where a design names them,
    when the content doesn't say */
const GALLERY_EARLIER = 'Earlier';
const GALLERY_LATER = 'Later';

/** An ISO date that is a real day (not 2027-02-30). */
function isDay(v) {
  const d = ISO_DATE.test(v) && new Date(`${v}T00:00:00Z`);
  return Boolean(d) && !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
}
/** The brush markers a step may be keyed with (icons/Ornament) */
const STEP_MARKS = new Set(['dot', 'drop', 'flame']);
/** A steps section's span: a year at most, so a calendar of it stays a calendar */
const MAX_SPAN = 366;

const list = (v) => (Array.isArray(v) ? v : []);
/** Trimmed non-empty strings only. */
const strings = (v) => list(v).map(text).filter(Boolean);

/**
 * A string, or a list of strings, { text, href } links and { text, section } links to a section
 * of the page (by its id), with the empty parts dropped; '' if nothing is left. Whether a
 * section link's section is on the page is known only once every section is in (linkSections).
 */
function toRich(raw) {
  if (!Array.isArray(raw)) return text(raw);
  const parts = raw
    .map((p) => {
      if (typeof p === 'string') return p;
      const t = text(p?.text);
      const href = text(p?.href);
      const section = slug(p?.section);
      if (t && section) return { text: t, section };
      return t && href ? { text: t, href } : t;
    })
    .filter(Boolean);
  return parts.length ? parts : '';
}

/** An opening line, or closing words (Lines): a string, or a list of lines, each a string or { text, strong: true } or { text, accent: true }, with
    the empty ones dropped; '' if nothing is left. */
function toLines(raw) {
  if (!Array.isArray(raw)) return text(raw);
  const lines = raw
    .map((l) => {
      if (typeof l === 'string') return text(l);
      const t = text(l?.text);
      if (t && l.strong === true) return { text: t, strong: true, lead: text(l.lead) || undefined };
      return t && l.accent === true ? { text: t, accent: true } : t;
    })
    .filter(Boolean);
  return lines.length ? lines : '';
}

/** `rich` with each link to a section that isn't on the page (`ids`) left as its words. */
function linkSections(rich, ids, why) {
  if (!Array.isArray(rich)) return rich;
  return rich.map((p) => {
    if (!p.section || ids.has(p.section)) return p;
    warn(`${why}: no section "${p.section}" on the page to link to, so its words are left plain`);
    return p.text;
  });
}

/** A photograph, `{ src, alt, position?, positionNarrow? }`; none without a src. */
function toPhoto(raw) {
  const src = text(raw?.src);
  if (!src) return undefined;
  return {
    src,
    alt: text(raw.alt),
    position: text(raw.position) || undefined,
    positionNarrow: text(raw.positionNarrow) || undefined,
    ...(raw.width > 0 && raw.height > 0 && { width: Number(raw.width), height: Number(raw.height) }),
  };
}

/** Where a painting's subject is, two shares of it ('50% 23%'): across, then down */
const FOCUS = /^(\d{1,3}(?:\.\d+)?)% (\d{1,3}(?:\.\d+)?)%$/;

/**
 * A painting a section or one of its parts may be set over, `{ src, focus?, width?, height? }`
 * (decorative, so no alt); none without a src. focus is where its subject is, as `{ x, y }`
 * ('50%'), when it is not at its centre; one out of the painting is left out, so the subject
 * is taken as centred. width and height, the painting's size, are kept only as a pair of
 * positive numbers (a band laid from edge to edge takes the painting's shape from them).
 */
function toBackdrop(raw, why) {
  const src = text(raw?.src);
  if (!src) return undefined;
  const [, x, y] = FOCUS.exec(text(raw.focus)) ?? [];
  const focusOk = x !== undefined && Number(x) <= 100 && Number(y) <= 100;
  if (raw.focus && !focusOk) warn(`${why}: a backdrop's focus is "x% y%" within the painting, so it was taken as centred`);
  const sized = raw.width > 0 && raw.height > 0;
  if ((raw.width || raw.height) && !sized) warn(`${why}: a backdrop's width and height are two positive numbers, so its size was left out`);
  return {
    src,
    focus: focusOk ? { x: `${x}%`, y: `${y}%` } : undefined,
    ...(sized && { width: Number(raw.width), height: Number(raw.height) }),
  };
}

function toCta(raw) {
  const label = text(raw?.label);
  const href = text(raw?.href);
  return label && href ? { label, href } : undefined;
}

/**
 * One checker per kind: takes the raw section, returns its fields (the common ones, kind and
 * id, are added after) or null when it lacks what it needs, saying why through `why`.
 */
const CHECKS = {
  prose(raw, why) {
    const quoteText = text(raw.quote?.text);
    const quoteName = text(raw.quote?.name);
    if (raw.quote && !(quoteText && quoteName)) warn(`${why}: a quote needs its words and a name, so it was left out`);
    const quoteAccent = [raw.quote?.accent].flat().map(text).filter(Boolean);
    const quoteSize = ['s', 'm', 'l', 'highlight'].includes(raw.quote?.size) ? raw.quote.size : undefined;
    const quote = quoteText && quoteName ? { text: quoteText, name: quoteName, accent: quoteAccent.length ? quoteAccent : undefined, size: quoteSize } : undefined;
    const body = strings(raw.body);
    const lede = toLines(raw.lede) || undefined;
    if (!lede && !quote && !body.length) return null;
    return {
      lede,
      quote,
      body,
      coda: text(raw.coda) || undefined,
      wide: raw.wide === true || undefined,
      emblem: text(raw.emblem) || undefined,
      invocation: text(raw.invocation) || undefined,
      backdrop: toBackdrop(raw.backdrop, why),
    };
  },

  list(raw, why) {
    // A plain string is an item of words alone
    const items = list(raw.items)
      .map((it, i) => {
        const words = typeof it === 'string' ? text(it) : text(it?.text);
        if (!words) return void warn(`${why} item ${i + 1}: needs its words, so it was left out`);
        return {
          text: words,
          name: text(it?.name) || undefined,
          lead: text(it?.lead) || undefined,
          emblem: text(it?.emblem) || undefined,
          gold: text(it?.gold) || undefined,
        };
      })
      .filter(Boolean);
    if (!items.length) return null;
    return {
      intro: text(raw.intro) || undefined,
      items,
      outro: toLines(raw.outro) || undefined,
      cta: toCta(raw.cta),
    };
  },

  mantra(raw, why) {
    const syllables = list(raw.syllables)
      .map((s, i) => {
        const sound = text(s?.sound);
        if (!sound) return void warn(`${why} syllable ${i + 1}: needs its sound, so it was left out`);
        return { sound, element: text(s.element), elementScript: text(s.elementScript) || undefined, meaning: text(s.meaning) || undefined, script: text(s.script) || undefined, emblem: text(s.emblem) || undefined, form: text(s.form) || undefined };
      })
      .filter(Boolean);
    if (!syllables.length) return null;
    const terms = list(raw.terms)
      .map((t, i) => {
        const word = text(t?.word);
        const meaning = text(t?.meaning);
        return word && meaning ? { word, meaning } : void warn(`${why} term ${i + 1}: needs a word and its meaning, so it was left out`);
      })
      .filter(Boolean);
    const omSound = text(raw.om?.sound);
    return {
      terms,
      intro: toLines(raw.intro) || undefined,
      syllables,
      bridge: text(raw.bridge) || undefined,
      om: omSound ? { sound: omSound, text: text(raw.om.text), script: text(raw.om.script) || undefined } : undefined,
      body: strings(raw.body),
      bodyAccent: text(raw.bodyAccent) || undefined,
    };
  },

  steps(raw, why) {
    const steps = list(raw.steps)
      .map((s, i) => {
        const at = `${why} step ${i + 1}`;
        const title = text(s?.title);
        if (!title) return void warn(`${at}: needs a title, so it was left out`);
        const on = strings(s.on).filter((d) => isDay(d) || void warn(`${at}: "${d}" is not an ISO date, so it was left out`));
        const mark = text(s.mark);
        if (mark && !STEP_MARKS.has(mark)) warn(`${at}: no marker "${mark}", so it is marked as plain`);
        return {
          title,
          text: text(s.text),
          on: on.length ? [...new Set(on)].sort() : undefined,
          label: text(s.label) || undefined,
          mark: STEP_MARKS.has(mark) ? mark : undefined,
          backdrop: toBackdrop(s.backdrop, at),
        };
      })
      .filter(Boolean);
    if (!steps.length) return null;
    const days = raw.span?.days;
    const spanOk = isDay(text(raw.span?.start)) && Number.isInteger(days) && days > 0 && days <= MAX_SPAN;
    if (raw.span && !spanOk) warn(`${why}: a span needs an ISO start and 1 to ${MAX_SPAN} days, so it was left out`);
    return {
      intro: toLines(raw.intro) || undefined,
      span: spanOk ? { start: text(raw.span.start), days } : undefined,
      steps,
      cta: toCta(raw.cta),
      note: text(raw.note) || undefined,
    };
  },

  process(raw, why) {
    const steps = list(raw.steps)
      .map((s, i) => {
        const title = text(s?.title);
        if (!title) return void warn(`${why} step ${i + 1}: needs a title, so it was left out`);
        const figure = text(s.figure?.value) ? { value: text(s.figure.value), label: text(s.figure.label) || undefined } : undefined;
        if (s.figure && !figure) warn(`${why} step ${i + 1}: a figure needs a value, so it was left out`);
        return { title, text: text(s.text) || undefined, label: text(s.label) || undefined, icon: text(s.icon) || undefined, figure };
      })
      .filter(Boolean);
    if (!steps.length) return null;
    return {
      intro: toLines(raw.intro) || undefined,
      steps,
      cta: toCta(raw.cta),
      note: text(raw.note) || undefined,
      backdrop: toBackdrop(raw.backdrop, why),
    };
  },

  schedule(raw, why) {
    const batchIds = new Set();
    const batches = list(raw.batches)
      .map((b, i) => {
        const at = `${why} batch ${i + 1}`;
        const label = text(b?.label);
        const sessions = list(b?.sessions)
          .map((s, j) => {
            const name = text(s?.name);
            const on = strings(s?.on);
            const from = text(s?.from);
            // An end is optional (a session that simply begins); one that isn't a time is dropped
            const to = CLOCK.test(text(s?.to)) ? text(s.to) : undefined;
            const ok = name && on.length && on.every(isDay) && CLOCK.test(from);
            return ok ? { name, day: text(s?.day) || undefined, text: text(s?.text) || undefined, on: [...new Set(on)].sort(), from, to } : void warn(`${at} session ${j + 1}: needs a name, ISO dates and an HH:MM time, so it was left out`);
          })
          .filter(Boolean);
        if (!label || !sessions.length) return void warn(`${at}: needs a label and a session, so it was left out`);
        const id = uniqueKey(slug(b.id) || slug(label) || 'batch', (k) => batchIds.has(k));
        batchIds.add(id);
        const lang = text(b.lang);
        return { id, label, lang: LANG.test(lang) ? lang : undefined, localTime: toCta(b.localTime), sessions };
      })
      .filter(Boolean);
    if (!batches.length) return null;
    const localTime = toCta(raw.localTime);
    const offset = text(raw.zone?.offset);
    // Without a usable offset the viewer's own times can't be worked out; the times still read
    if (raw.zone?.offset && !OFFSET.test(offset)) warn(`${why}: the zone's offset "${offset}" is not like "+05:30", so no local times are shown`);
    return {
      summary: text(raw.summary) || undefined,
      zone: { offset: OFFSET.test(offset) ? offset : '', label: text(raw.zone?.label), yours: text(raw.zone?.yours) || YOURS },
      batches,
      batchesLabel: text(raw.batchesLabel) || BATCHES_LABEL,
      localTime,
      cta: toCta(raw.cta),
      note: text(raw.note) || undefined,
      notes: list(raw.notes)
        .map((n) => ({ label: text(n?.label), text: text(n?.text) }))
        .filter((n) => n.label && n.text),
    };
  },

  flow(raw, why) {
    const moments = list(raw.moments)
      .map((m, i) => {
        const name = text(m?.name);
        if (!name) return void warn(`${why} moment ${i + 1}: needs a name, so it was left out`);
        const mark = text(m.mark);
        if (mark && !STEP_MARKS.has(mark)) warn(`${why} moment ${i + 1}: no marker "${mark}", so it is marked as plain`);
        return {
          name,
          text: text(m.text) || undefined,
          time: text(m.time) || undefined,
          mark: STEP_MARKS.has(mark) ? mark : undefined,
          backdrop: toBackdrop(m.backdrop, `${why} moment ${i + 1}`),
          photos: list(m.photos).map(toPhoto).filter(Boolean).slice(0, 3),
        };
      })
      .filter(Boolean);
    if (!moments.length) return null;
    return {
      intro: toLines(raw.intro) || undefined,
      icon: text(raw.icon) || undefined,
      moments,
      coda: text(raw.coda) || undefined,
      backdrop: toBackdrop(raw.backdrop, why),
    };
  },

  verse(raw, why) {
    const lines = strings(raw.lines);
    return lines.length ? { lines, name: text(raw.name) || undefined, backdrop: toBackdrop(raw.backdrop, why) } : null;
  },

  related(raw, why) {
    const title = text(raw.page?.title);
    const href = text(raw.page?.href);
    const label = text(raw.page?.label);
    if (!(title && href && label)) {
      warn(`${why}: its page needs a title, an address and the link's words`);
      return null;
    }
    return {
      lede: toLines(raw.lede) || undefined,
      body: strings(raw.body),
      note: text(raw.note) || undefined,
      page: { title, href, label, text: text(raw.page.text) || undefined, photo: toPhoto(raw.page.photo) },
    };
  },

  contribution(raw, why) {
    const amounts = list(raw.amounts)
      .map((a, i) => {
        const label = text(a?.label);
        const value = text(a?.value);
        return label && value ? { label, value } : void warn(`${why} amount ${i + 1}: needs a label and a value, so it was left out`);
      })
      .filter(Boolean);
    if (!amounts.length) return null;
    return { amounts, lines: strings(raw.lines), cta: toCta(raw.cta), note: text(raw.note) || undefined };
  },

  voices(raw, why) {
    const items = list(raw.items)
      .map((v, i) => {
        const quote = text(v?.text);
        const name = text(v?.name);
        return quote && name ? { text: quote, name, lang: text(v.lang) || undefined } : void warn(`${why} voice ${i + 1}: needs its words and a name, so it was left out`);
      })
      .filter(Boolean);
    return items.length ? { items } : null;
  },

  gallery(raw, why) {
    const photos = list(raw.photos)
      .map((p, i) => {
        const at = `${why} photo ${i + 1}`;
        const src = text(p?.src);
        if (!src) return void warn(`${at}: needs its src, so it was left out`);
        const caption = text(p.caption) || undefined;
        let alt = text(p.alt);
        if (!alt) {
          warn(`${at}: needs its alt, so ${caption ? 'its caption stands in' : 'it says nothing to a screen reader'}`);
          alt = caption ?? '';
        }
        const sized = p.width > 0 && p.height > 0;
        if ((p.width || p.height) && !sized) warn(`${at}: width and height are two positive numbers, so its size was left out`);
        return {
          src,
          alt,
          ...(sized && { width: Number(p.width), height: Number(p.height) }),
          position: text(p.position) || undefined,
          caption,
          label: text(p.label) || undefined,
          text: text(p.text) || undefined,
        };
      })
      .filter(Boolean);
    if (!photos.length) return null;
    return {
      intro: toLines(raw.intro) || undefined,
      photos,
      earlier: text(raw.earlier) || GALLERY_EARLIER,
      later: text(raw.later) || GALLERY_LATER,
      backdrop: toBackdrop(raw.backdrop, why),
    };
  },

  faq(raw, why) {
    const items = list(raw.items)
      .map((it, i) => {
        const q = text(it?.q);
        const a = toRich(it?.a);
        return q && a ? { q, a } : void warn(`${why} question ${i + 1}: needs a question and an answer, so it was left out`);
      })
      .filter(Boolean);
    if (!items.length) return null;
    return { items, showAll: text(raw.showAll) || FAQ_SHOW_ALL, hideAll: text(raw.hideAll) || FAQ_HIDE_ALL };
  },
};

/**
 * Checks and completes a program's content. `designs` is the registry of section designs the
 * page can draw (components/program/sections.js), kind → { name → component }: a section of a
 * kind it lacks is left out, and one whose `design` its kind lacks is drawn in the kind's
 * first. `closings` is the closing call's, name → component, chosen the same way, and `heroes`
 * the hero's (components/hero/heroes.js), when given. Returns the content with `sections` as
 * { kind, design, id, eyebrow?, title, …the kind's fields }, `closing` with its `design` and,
 * with `heroes`, `hero` with its.
 */
export function normalizeProgram(input, designs, closings, heroes) {
  const content = input && typeof input === 'object' ? input : {};
  // A section's heading is `${id}-title`, so neither name may be taken by another section
  const used = new Set(RESERVED);
  const sections = [];
  list(content.sections).forEach((raw, i) => {
    const where = `section ${i + 1}`;
    const kind = text(raw?.kind);
    if (!kind || !Object.hasOwn(designs, kind)) return void warn(`${where}: no kind "${kind}" to draw it, so it was left out`, raw);
    const title = text(raw.title);
    const fields = title && CHECKS[kind]?.(raw, `${where} (${kind})`);
    if (!fields) return void warn(`${where} (${kind}): needs a title and its content, so it was left out`, raw);
    const base = slug(raw.id) || slug(title) || kind;
    const id = uniqueKey(base, (k) => used.has(k) || used.has(`${k}-title`));
    if (id !== raw.id) warn(`${where}: id "${raw.id ?? ''}" is used as "${id}"`);
    used.add(id).add(`${id}-title`);
    sections.push({ kind, design: toDesign(designs[kind], raw.design, `${where} (${kind})`), id, eyebrow: text(raw.eyebrow) || undefined, title, titleEm: text(raw.titleEm) || undefined, titleSize: raw.titleSize === 'small' ? 'small' : undefined, ...fields });
  });
  // The answers' links to sections, now that every section's id is known
  const ids = new Set(sections.map((s) => s.id));
  for (const s of sections) {
    if (s.kind === 'faq') s.items = s.items.map((it) => ({ ...it, a: linkSections(it.a, ids, `faq "${it.q}"`) }));
  }
  return {
    ...content,
    theme: slug(content.theme) || DEFAULT_PAGE_THEME,
    marks: toMarks(content.marks),
    hero: heroes && content.hero ? { ...content.hero, design: toDesign(heroes, content.hero.design, 'hero') } : content.hero,
    sections,
    closing: toClosing(content.closing, closings),
  };
}

/** The page's mark set (components/icons/markSets.js), or the brush's when it names none there is. */
function toMarks(raw) {
  const name = slug(raw);
  if (Object.hasOwn(MARK_SETS, name)) return name;
  if (name) warn(`marks: no set "${name}", so the brush's markers are drawn`);
  return DEFAULT_MARK_SET;
}

/** The name of a design among those `named` (a kind's, the closing's or the hero's), or the first. */
function toDesign(named, raw, why) {
  const asked = text(raw);
  if (Object.hasOwn(named, asked)) return asked;
  if (asked) warn(`${why}: no design "${asked}", so it is drawn in the first`);
  return Object.keys(named)[0];
}

/** The page's last word, in one of `closings`' designs, or undefined without its line. Its
    painting needs its src, and its marker is one of the steps' brush markers; another is left out. */
function toClosing(raw, closings) {
  const line = text(raw?.text);
  if (!line) return void (raw && warn('closing: needs its line, so it was left out'));
  const painting = text(raw.painting?.src) ? raw.painting : undefined;
  if (raw.painting && !painting) warn('closing: a painting needs its src, so it was left out');
  const mark = text(raw.mark);
  if (mark && !STEP_MARKS.has(mark)) warn(`closing: no marker "${mark}", so it was left out`);
  const quoteText = text(raw.quote?.text);
  const quoteName = text(raw.quote?.name);
  if (raw.quote && !(quoteText && quoteName)) warn('closing: a quote needs its words and a name, so it was left out');
  return {
    design: toDesign(closings, raw.design, 'closing'),
    text: line,
    note: toLines(raw.note) || undefined,
    quote: quoteText && quoteName ? { text: quoteText, name: quoteName } : undefined,
    cta: toCta(raw.cta),
    after: text(raw.after) || undefined,
    painting,
    mark: STEP_MARKS.has(mark) ? mark : undefined,
  };
}
