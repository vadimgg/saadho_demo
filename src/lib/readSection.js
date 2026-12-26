import { parse } from 'node-html-parser';
import { z } from 'astro/zod';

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
    if (tag === 'a') return runsOf(n, { ...mark, href: n.getAttribute('href') });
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
  if (!runs.some((r) => r.href)) return plain(runs);
  const parts = [];
  for (const r of runs) {
    const text = r.text.replace(/[ \t\r\n]+/g, ' ');
    if (r.href) parts.push(r.href.startsWith('#') ? { text, section: r.href.slice(1) } : { text, href: r.href });
    else if (typeof parts.at(-1) === 'string') parts[parts.length - 1] += text;
    else if (text) parts.push(text);
  }
  return parts;
}

/** A paragraph's words, in the forms the sections take them. */
const paragraph = (runs) => ({ ...wordsOf(runs), rich: richOf(runs), lines: lineRuns(runs).map(wordsOf) });

/** The small tags a section may hold. In the page's MDX they are <Photo>, <Voice>…; on the way
    here, elements of these names (src/sections/tags.js). */
export const PART_TAGS = {
  Batch: 'x-batch',
  Cta: 'x-cta',
  Figure: 'x-figure',
  Icon: 'x-icon',
  Note: 'x-note',
  Outro: 'x-outro',
  Painting: 'x-painting',
  Photo: 'x-photo',
  Session: 'x-session',
  Syllable: 'x-syllable',
  Voice: 'x-voice',
};
const PART_NAMES = Object.fromEntries(Object.entries(PART_TAGS).map(([name, el]) => [el, name]));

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
      blocks.push({ is: PART_NAMES[tag], attrs: { ...n.attributes }, ...bodyOf(blocksOf(n)) });
    } else if (tag && !['a', 'em', 'strong', 'br', 'span'].includes(tag)) {
      throw new Error(`can't hold a <${tag}>. Inside a section, use headings, paragraphs, quotes, links and its small tags`);
    } else if (n.nodeType === 3) {
      loose.push({ text: n.text });
    } else if (tag) {
      loose.push(...runsOf({ childNodes: [n] }));
    }
  }
  settle();
  return blocks;
}

/** Blocks sorted into the words before any item, the items (each from its ###), and the small tags. */
function bodyOf(blocks) {
  const opening = [];
  const items = [];
  const parts = [];
  let into = { paragraphs: opening, parts };
  // Whether a small tag that stands for an item (a syllable, a photo) has come: words after it are the body
  let passed = false;
  const body = [];
  for (const b of blocks) {
    if (b.is === 'h3') {
      const [label, ...rest] = b.text.split(' | ');
      into = { ...b, text: rest.length ? rest.join(' | ') : b.text, label: rest.length ? label : undefined, paragraphs: [], parts: [] };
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
  return { opening, body, items, parts };
}

/** What a section's HTML says: { title, titleEm, quote, opening, body, items, parts }. */
export function readWords(html) {
  const blocks = blocksOf(parse(html, { comment: false }));
  const heading = blocks.find((b) => b.is === 'h2' || b.is === 'h1');
  const said = blocks.find((b) => b.is === 'quote');
  return {
    // The part in stars at a title's end is its accent; a title all in stars is only a title
    title: heading && (heading.em.length && !heading.allEm ? heading.lead : heading.text),
    titleEm: heading && heading.em.length && !heading.allEm ? heading.em.join(' ') : undefined,
    quote: said && quoteOf(said.paragraphs),
    ...bodyOf(blocks),
  };
}

/** A quote: its paragraphs, whose words they are ("— Gurudev", its last line), and what is in the gold. */
function quoteOf(paragraphs) {
  const name = paragraphs.at(-1)?.text.match(/^[—–-]\s*(.+)$/)?.[1];
  const words = name ? paragraphs.slice(0, -1) : paragraphs;
  const accent = words.flatMap((p) => p.em);
  return { text: words.map((p) => p.text).join('\n'), name, accent: accent.length ? accent : undefined };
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
 * kind:  the section's definition: { name, designs, attrs, read }
 *   designs  its looks by name, each the props that make it; a page picks one with design="…",
 *            and the first is what it is without
 *   attrs    what its tag may be given, as a zod shape (id, eyebrow and design are always there)
 *   read     (words, attrs, page) → its component's props; may be async, and throws with what is wrong
 *   titled   false when it names itself in another way than a ## (the hero, the closing)
 * Returns { design, props, content }: props is everything the page's own design takes; content, the
 * same without what makes its look, for the studies, which try other looks on it. Anything wrong
 * stops the build, naming the page and the section.
 */
export async function readSection(Astro, kind) {
  const page = Astro.locals.page;
  const fail = (what) => {
    throw new Error(`content/pages/${page.id}.mdx, <${kind.name}${Astro.props.id ? ` id="${Astro.props.id}"` : ''}>: ${what}`);
  };
  const titled = kind.titled !== false;
  const shape = z.strictObject({
    design: z.enum(Object.keys(kind.designs)).default(Object.keys(kind.designs)[0]),
    ...(titled && { id, eyebrow: z.string().optional() }),
    ...kind.attrs,
  });
  const asked = shape.safeParse(Astro.props);
  if (!asked.success) fail(z.prettifyError(asked.error));
  const { design, ...attrs } = asked.data;
  try {
    const words = readWords((await Astro.slots.render('default')) ?? '');
    if (titled && !words.title) fail('needs a title: a line that starts with ##');
    const own = await kind.read(words, attrs, page);
    const head = titled && { id: attrs.id, eyebrow: attrs.eyebrow, title: words.title, titleEm: words.titleEm };
    const content = { ...head, ...own };
    return { design, content, props: { ...content, ...kind.designs[design], marks: page.marks } };
  } catch (e) {
    if (e.message.startsWith('content/pages/')) throw e;
    fail(e.message);
  }
}
