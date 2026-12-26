import { parse } from 'node-html-parser';
import { z } from 'astro/zod';
import { leadsTo } from './leadsTo.js';
import { PART_TAGS, SMALL_TAGS } from './smallTags.js';

/*
  Reading a page's words. In content/pages/*.mdx a section is a tag, and what is inside it is
  plain Markdown:

    ## Title *its last words*        the title; the part in stars in the section's accent colour
    A paragraph.                     before the items: the opening; after them, or without any: the body
    ### Day 1 | Initiation           an item (a step, a question, a moment); what stands before the | is its label
    > His words.                     a quote; its last line, "— Gurudev", is whose
    *words*                          set in the gold
    <Photo name="…" />               a small tag, for what words can't say

  Astro turns that Markdown into HTML; this turns the HTML back into words in order (`blocks`), and
  each section's own file (src/sections/<Kind>/<kind>.js) says which of them is which. So the
  components are given plain data, and never know that it was Markdown.

  No words an editor writes are dropped in silence: a section says what it can show (`holds`), and
  anything else stops the build, saying what and where.
*/

// A line broken on purpose (<br />, or two spaces at a line's end), told apart from where a
// line happens to end in the file, which means nothing
const BREAK = '\u2028';

/** Runs of spaces and line ends as one space; a non-breaking space is kept. */
const tidy = (s) => s.replace(/[ \t\r\n]+/g, ' ').replace(new RegExp(` ?${BREAK} ?`, 'g'), '\n').trim();

/** The words of a list of runs, without their marks. */
const plain = (runs) => tidy(runs.map((r) => r.text).join(''));

/** An element's words as runs, each with what it is marked as: { text, em?, strong?, href? }. */
function runsOf(node, mark = {}) {
  return node.childNodes.flatMap((n) => {
    if (n.nodeType === 3) return [{ text: n.text, ...mark }];
    if (n.nodeType !== 1) return [];
    const tag = n.rawTagName.toLowerCase();
    if (tag === 'br') return [{ text: BREAK, ...mark }];
    if (tag === 'em') return runsOf(n, { ...mark, em: true });
    if (tag === 'strong') return runsOf(n, { ...mark, strong: true });
    if (tag === 'a') return runsOf(n, { ...mark, href: n.getAttribute('href') ?? '' });
    return runsOf(n, mark);
  });
}

/** The runs of a paragraph, one list for each of its lines as they stand in the file. */
function lineRuns(runs) {
  const lines = [[]];
  for (const r of runs) {
    r.text.split(new RegExp(`[\n${BREAK}]`)).forEach((text, i) => {
      if (i) lines.push([]);
      if (text) lines.at(-1).push({ ...r, text });
    });
  }
  return lines.filter((l) => plain(l));
}

/** What a line of words says, and how it is marked. */
function wordsOf(runs) {
  const said = runs.filter((r) => r.text.trim());
  return {
    text: plain(runs),
    // The parts set in stars, in order
    em: said.filter((r) => r.em).map((r) => tidy(r.text)),
    // The words before the first of them
    lead: plain(runs.slice(0, Math.max(0, runs.findIndex((r) => r.em)))),
    allEm: said.length > 0 && said.every((r) => r.em),
    allStrong: said.length > 0 && said.every((r) => r.strong),
  };
}

/** Words that may hold links (RichText): a string, or a list of strings and { text, href } or
    { text, section } (a section of the page, by its id). */
function richOf(runs) {
  if (!runs.some((r) => r.href !== undefined)) return plain(runs);
  const parts = [];
  for (const r of runs) {
    const text = r.text.replace(/[ \t\r\n]+/g, ' ');
    if (r.href !== undefined) parts.push(r.href.startsWith('#') ? { text, section: r.href.slice(1) } : { text, href: r.href });
    else if (typeof parts.at(-1) === 'string') parts[parts.length - 1] += text;
    else if (text) parts.push(text);
  }
  return parts;
}

/** A paragraph's words, in the forms the sections take them. */
const paragraph = (runs) => ({
  ...wordsOf(runs),
  rich: richOf(runs),
  lines: lineRuns(runs).map(wordsOf),
  links: runs.filter((r) => r.href !== undefined).map((r) => r.href ?? ''),
});

// The small tags by the elements they are here
const PART_NAMES = Object.fromEntries(Object.entries(PART_TAGS).map(([name, el]) => [el, name]));

/** What Markdown can write and no section shows, as an editor knows it. */
const CANT_HOLD = {
  h4: 'a heading of ####',
  h5: 'a heading of #####',
  h6: 'a heading of ######',
  ul: 'a list of points',
  ol: 'a numbered list',
  table: 'a table',
  hr: 'a line of dashes',
  code: 'words between `backticks`',
  pre: 'a block of code',
  del: 'words crossed out with ~~',
};

/** An element's children as blocks, in order. */
function blocksOf(node) {
  const blocks = [];
  // Words not in a paragraph of their own (<Voice name="…">Her words.</Voice>)
  let loose = [];
  const settle = () => {
    if (plain(loose)) blocks.push({ is: 'p', ...paragraph(loose) });
    loose = [];
  };
  for (const n of node.childNodes) {
    const tag = n.nodeType === 1 ? n.rawTagName.toLowerCase() : null;
    if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
      settle();
      blocks.push({ is: tag, ...paragraph(runsOf(n)) });
    } else if (tag === 'p') {
      settle();
      blocks.push({ is: 'p', ...paragraph(runsOf(n)) });
    } else if (tag === 'blockquote') {
      settle();
      blocks.push({ is: 'quote', paragraphs: blocksOf(n) });
    } else if (PART_NAMES[tag]) {
      settle();
      const is = PART_NAMES[tag];
      const inside = bodyOf(blocksOf(n));
      const attrs = given(SMALL_TAGS[is].attrs, { ...n.attributes }, `<${is}>`);
      onlyHolds(inside, { ...SMALL_TAGS[is].holds, title: false }, `<${is}>`);
      blocks.push({ is, attrs, ...inside });
    } else if (tag && !['a', 'em', 'strong', 'br', 'span'].includes(tag)) {
      throw new Error(`can't hold ${CANT_HOLD[tag] ?? `a <${tag}>`}. Inside a section, use headings (##, ###), paragraphs, quotes, links and its small tags`);
    } else if (n.nodeType === 3) {
      loose.push({ text: n.text });
    } else if (tag) {
      loose.push(...runsOf({ childNodes: [n] }));
    }
  }
  settle();
  return blocks;
}

/** Blocks sorted: the titles and quotes, the words before any item, the items (each from its ###), and
    the small tags. */
function bodyOf(blocks) {
  const titles = blocks.filter((b) => b.is === 'h2' || b.is === 'h1');
  const quotes = blocks.filter((b) => b.is === 'quote').map((b) => quoteOf(b.paragraphs));
  const opening = [];
  const items = [];
  const parts = [];
  let into = { paragraphs: opening, parts };
  // Whether a small tag that stands for an item (a syllable, a photo) has come: words after it are the body
  let passed = false;
  const body = [];
  for (const b of blocks) {
    if (b.is === 'h3') {
      const [, label, text] = b.text.match(/^(.*?)\s*\|\s*(.*)$/s) ?? [, undefined, b.text];
      if (!b.text) throw new Error('has a ### with no words after it. Write its words, or take it out');
      if (!text || label === '') throw new Error(`has "### ${b.text}", with nothing on one side of its |`);
      into = { ...b, text, label, paragraphs: [], parts: [] };
      items.push(into);
    } else if (b.is === 'p') {
      (passed && into.paragraphs === opening ? body : into.paragraphs).push(b);
    } else if (b.is === 'Note' || b.is === 'Outro' || b.is === 'Cta') {
      // About the section, wherever they stand
      parts.push(b);
    } else if (b.is !== 'h1' && b.is !== 'h2' && b.is !== 'quote') {
      into.parts.push(b);
      passed = true;
    }
  }
  return { titles, quotes, opening, body, items, parts };
}

/** What a section's HTML says: { title, titleEm, quote, opening, body, items, parts }. */
export function readWords(html, holds = {}) {
  const { titles, quotes, ...words } = bodyOf(blocksOf(parse(html, { comment: false })));
  onlyHolds({ titles, quotes, ...words }, holds, 'it');
  return { ...titleOf(titles[0]), quote: quotes[0], ...words };
}

/** A title and its accent: the part in stars at its end. A title all in stars, or with stars before
    its last words, is only a title. */
function titleOf(heading) {
  if (!heading) return {};
  const { text, em, lead } = heading;
  const accent = em.join(' ');
  return lead && accent && tidy(`${lead} ${accent}`) === tidy(text) ? { title: lead, titleEm: accent } : { title: text };
}

/** A quote: its paragraphs, whose words they are ("— Gurudev", its last line), and what is in the gold. */
function quoteOf(paragraphs) {
  const name = paragraphs.at(-1)?.text.match(/^[—–-]\s*(.+)$/)?.[1];
  const words = paragraphs.slice(0, -1);
  if (!name || !words.length) throw new Error('has a quote that needs its words and whose they are: a last line of its own, like "> — Gurudev"');
  const accent = words.flatMap((p) => p.em);
  return { text: words.map((p) => p.text).join('\n'), name, accent: accent.length ? accent : undefined, links: words.flatMap((p) => p.links) };
}

const start = (text) => `"${text.length > 48 ? `${text.slice(0, 48)}…` : text}"`;
const paragraphs = (n) => (n === 1 ? 'one paragraph' : `${n} paragraphs`);

/**
 * Checks that a section, or a small tag, holds only what it can show; else throws, saying what.
 *   opening    how many paragraphs may come first (0: none)
 *   items      how many paragraphs each ### may have; left out, it has no ###
 *   itemParts  the small tags a ### may have, each with how many: { Photo: 3 }
 *   parts      the small tags of the section itself, the same way
 *   body       paragraphs after its small tags
 *   quote      a quote (>)
 *   links      links in its words
 *   title      false when it takes no ##
 */
function onlyHolds({ titles, quotes, opening, body, items, parts }, holds, what) {
  const { opening: most = 0, items: each, itemParts = {}, parts: own = {} } = holds;
  const no = (problem) => {
    throw new Error(what === 'it' ? problem : `has a ${what} that ${problem}`);
  };
  if (titles.length && holds.title === false) no(`has a title, ${start(titles[0].text)}, which it can't show`);
  if (titles.some((t) => !t.text)) no('has a ## with no words after it');
  if (titles.length > 1) no(`has two titles, ${start(titles[0].text)} and ${start(titles[1].text)}. It has one line that starts with ##; what is inside it starts with ###`);
  if (quotes.length > (holds.quote ? 1 : 0)) no(holds.quote ? 'has two quotes, and can show one' : `has a quote, ${start(quotes[0].text)}, which it can't show`);
  if (opening.length > most) {
    if (most) no(`has ${opening.length} paragraphs, and can show ${paragraphs(most)}${each ? ' before its first ###' : ''}. ${start(opening[most].text)} is one too many`);
    no(`has words it can't show${each || Object.keys(own).length ? ' there' : ''}: ${start(opening[0].text)}${each ? '. They go under a ###' : ''}`);
  }
  if (body.length && !holds.body) no(`has words after its small tags, ${start(body[0].text)}, which it can't show there. Move them before`);
  if (items.length && !each) no(`has a ###, ${start(items[0].text)}, which it can't show`);
  countParts(parts, own, no, itemParts);
  for (const it of items) {
    const at = (problem) => no(`has ${start(it.text)}, which ${problem}`);
    if (it.paragraphs.length > each) at(`has ${it.paragraphs.length} paragraphs, and can show ${paragraphs(each)}. Put them together`);
    countParts(it.parts, itemParts, at);
  }
  if (!holds.links) {
    const linked = [...opening, ...body, ...items, ...items.flatMap((it) => it.paragraphs), ...titles, ...quotes].find((p) => p.links.length);
    if (linked) no(`has a link in ${start(linked.text)}, where it can't show one`);
  }
}

/** Checks the small tags of a section or of one of its items against how many it may have of each. */
function countParts(parts, may, no, below = {}) {
  for (const name of new Set(parts.map((p) => p.is))) {
    const n = parts.filter((p) => p.is === name).length;
    if (!(name in may)) no(`has a <${name}>${name in below ? ' before its first ###. It goes under the ### it belongs to' : ", which it can't show"}`);
    if (n > may[name]) no(`has ${n} <${name}> tags, and can show ${may[name]}`);
  }
}

/** Every link in what was read, inside its small tags too. */
const linksIn = ({ opening, body, items, parts }) => [
  ...[...opening, ...body, ...items.flatMap((it) => it.paragraphs)].flatMap((p) => p.links),
  ...[...parts, ...items.flatMap((it) => it.parts)].flatMap(linksIn),
];

/** What a tag was given, checked against its shape (zod); else throws, in an editor's words. */
function given(shape, attrs, what) {
  const read = z.strictObject(shape).safeParse(attrs);
  if (read.success) return read.data;
  const wrong = read.error.issues.map(({ code, path: [name], keys, values, message }) => {
    if (code === 'unrecognized_keys') return `doesn't know ${keys.map((k) => `${k}="…"`).join(', ')}. It may be given ${Object.keys(shape).join(', ') || 'nothing'}`;
    if (attrs[name] === undefined) return `needs ${name}="…"`;
    if (code === 'invalid_value') return `has ${name}="${attrs[name]}", which is one of ${values.join(', ')}`;
    if (code === 'invalid_type') return `has ${name} written with words. It is ${name} alone, or left out`;
    return `has ${name}="${attrs[name]}": it ${message}`;
  });
  throw new Error(`${what ? `has a ${what} that ` : ''}${wrong.join('; it ')}`);
}

/** Lines as the components take them (Lines): a string, or a list of strings, { text, accent } (all
    in stars) and { text, strong } (all in double stars). Nothing for no words. */
export function toLines(paragraphs) {
  const lines = paragraphs.flatMap((p) => p.lines).map((l) => {
    if (l.allEm) return { text: l.text, accent: true };
    if (l.allStrong) return { text: l.text, strong: true };
    return l.text;
  });
  if (!lines.length) return undefined;
  return lines.length === 1 && typeof lines[0] === 'string' ? lines[0] : lines;
}

/** Each paragraph's words, as strings. */
export const texts = (paragraphs) => paragraphs.map((p) => p.text);

/** An id safe in HTML and in an address. */
const id = z.string().regex(/^[a-z][a-z0-9-]*$/, 'is small letters, digits and dashes, like "the-night"');

/**
 * Reads the section an .astro wrapper stands for, checks it, and returns its component's props.
 *
 * Astro: the wrapper's own
 * kind:  the section's definition: { name, designs, attrs, holds, read }
 *   designs  its looks by name, each the props that make it; a page picks one with design="…",
 *            and the first is what it is without
 *   parts    in place of designs, for a section of several parts that each have their looks: designs by
 *            part. A page picks one of each by the part's name (<Talks card="details" find="sentence" />)
 *   attrs    what its tag may be given, as a zod shape (id, eyebrow and design are always there)
 *   holds    what may stand inside it (onlyHolds); left out, paragraphs alone
 *   read     (words, attrs, page) → its component's props; may be async, and throws with what is wrong
 *   titled   false when it names itself in another way than a ## (the hero, the closing)
 * Returns { design, props, content }: design is the look's name, or with parts, each part's by its name;
 * props is everything the page's own design takes; content, the
 * same without what makes its look, for the studies, which try other looks on it. Anything wrong
 * stops the build, naming the page and the section.
 */
export async function readSection(Astro, kind) {
  const page = Astro.locals.page;
  const titled = kind.titled !== false;
  const looks = kind.parts ?? { design: kind.designs };
  const named = Object.fromEntries(Object.entries(looks).map(([part, designs]) => [part, z.enum(Object.keys(designs)).default(Object.keys(designs)[0])]));
  const shape = { ...named, ...(titled && { id, eyebrow: z.string().optional() }), ...kind.attrs };
  const holds = kind.holds ?? { opening: Infinity, title: titled };
  try {
    const attrs = given(shape, Astro.props);
    const picked = Object.fromEntries(Object.keys(looks).map((part) => [part, attrs[part]]));
    const look = Object.assign({}, ...Object.entries(picked).map(([part, name]) => looks[part][name]));
    const words = readWords((await Astro.slots.render('default')) ?? '', holds);
    if (titled && !words.title) throw new Error('needs a title: a line that starts with ##');
    for (const href of linksIn(words)) await leadsTo(href, page);
    const own = await kind.read(words, attrs, page);
    const head = titled && { id: attrs.id, eyebrow: attrs.eyebrow, title: words.title, titleEm: words.titleEm };
    const content = { ...head, ...own };
    return { design: kind.parts ? picked : picked.design, content, props: { ...content, ...look, marks: page.marks } };
  } catch (e) {
    throw new Error(`content/pages/${page.id}.mdx, <${kind.name}${Astro.props.id ? ` id="${Astro.props.id}"` : ''}>: ${e.message}`, { cause: e });
  }
}
