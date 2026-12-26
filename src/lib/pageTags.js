import { readFile } from 'node:fs/promises';
import { SMALL_TAGS } from './smallTags.js';

/*
  A page's file, before anything is made of it: which sections it has, and the mistakes in its tags
  that would otherwise stop the build in the words of a compiler, or not at all (a <Photo> between
  two sections, two sections of one id). What stands inside a section is readSection.js's to judge.
*/

/** The names of the sections there are: src/sections/<Kind>/<Kind>.astro. */
export const SECTIONS = Object.keys(import.meta.glob('../sections/*/*.astro')).map((path) => path.match(/(\w+)\.astro$/)[1]);

/** Checks a page's tags: an entry of the collection "pages", as Astro keeps it. */
export const checkTags = async ({ id, filePath }) => sectionsOf(id, await readFile(filePath, 'utf8'));

const ATTRIBUTE = /\s+([\w-]+)(?:=("[^"]*"|'[^']*'|\{[^{}]*\}))?/y;
const TAG = /<(\/?)([A-Za-z]\w*)/y;
const END = /\s*(\/?)>/y;

/** Reads on from `at` with a sticky pattern: its match, or null. */
const next = (pattern, text, at) => {
  pattern.lastIndex = at;
  return pattern.exec(text);
};

const idOf = (attrs) => (attrs.id ? ` id="${attrs.id}"` : '');
const short = (words) => (words.length > 48 ? `${words.slice(0, 48)}…` : words);

/**
 * The sections of a page, in order: [{ tag, id? }]. Throws at the first mistake, naming the page,
 * the section and the line.
 * page:  the page's name, its file in content/pages without .mdx
 * file:  what the file says
 */
export function sectionsOf(page, file) {
  const words = file.replace(/^---\r?\n[\s\S]*?\r?\n---(?=\r?\n|$)/, (front) => front.replace(/[^\n]/g, ' '));
  const sections = [];
  // The tags open around where the reading is: a section, then perhaps a small tag in it
  const open = [];
  const fail = (what, at) => {
    const within = open[0] ? `, <${open[0].tag}${idOf(open[0].attrs)}>` : '';
    throw new Error(`content/pages/${page}.mdx${within}, line ${words.slice(0, at).split('\n').length}: ${what}`);
  };

  let at = 0;
  while (at < words.length) {
    const c = words[at];
    if (c === '\\') {
      at += 2;
    } else if (words.startsWith('{/*', at)) {
      const end = words.indexOf('*/}', at);
      if (end < 0) fail('a comment is never closed: it ends with */}', at);
      at = end + 3;
    } else if (c === '{') {
      fail('a curly bracket would be read as code. Write \\{ for the bracket itself', at);
    } else if (c === '<') {
      const [start, closing, tag] = next(TAG, words, at) ?? fail('a < would be read as a tag. Write \\< for the sign itself, and a link as [its words](its address)', at);
      const from = at;
      at += start.length;
      const attrs = {};
      for (let a; (a = next(ATTRIBUTE, words, at)); at += a[0].length) attrs[a[1]] = a[2]?.slice(1, -1) ?? true;
      const end = next(END, words, at);
      if (!end) {
        const line = words.slice(from).split('\n', 1)[0];
        if (/[“”„‘’]/.test(line)) fail(`<${tag}> has curly quotes. In a tag they are straight: "…"`, from);
        fail(`<${tag}> isn't written as a tag is: <${tag} name="words"> or <${tag} name="words" />`, from);
      }
      at += end[0].length;
      const alone = end[1] === '/';

      if (closing) {
        const last = open.pop();
        if (!last) fail(`</${tag}> closes nothing: there is no <${tag}> open before it`, from);
        if (last.tag !== tag) {
          open.push(last);
          fail(`<${last.tag}> is closed by </${tag}>. It needs </${last.tag}>`, from);
        }
        continue;
      }
      const small = tag in SMALL_TAGS;
      if (/^[A-Z]/.test(tag) && !small && !SECTIONS.includes(tag)) fail(`there is no <${tag}>. The sections are ${SECTIONS.join(', ')}, and the small tags in them ${Object.keys(SMALL_TAGS).join(', ')}`, from);
      if (SECTIONS.includes(tag)) {
        if (open.length) fail(`<${tag}> starts before <${open.at(-1).tag}> has ended. Put </${open.at(-1).tag}> before it`, from);
        if (attrs.id && sections.some((s) => s.id === attrs.id)) fail(`<${tag}> has id="${attrs.id}", and so does another section. Each id is used once`, from);
        sections.push({ tag, id: attrs.id });
      } else if (!open.length) {
        fail(`<${tag}> stands outside any section. Move it inside the one it belongs to`, from);
      }
      if (!alone) open.push({ tag, attrs, at: from });
    } else {
      const text = words.slice(at).match(/^[^\\{<]+/)[0];
      if (text.includes('![')) fail('an image written as ![…](…) can\'t be shown. Give it a name in assets/images.yaml, and use it in a section that takes one: <Photo name="…" />', at + text.indexOf('!['));
      if (!open.length && text.trim()) {
        const lead = text.length - text.trimStart().length;
        fail(`"${short(text.trim().split('\n')[0])}" stands outside any section. Move it inside the one it belongs to`, at + lead);
      }
      at += text.length;
    }
  }
  const last = open.at(-1);
  if (last) fail(`<${last.tag}> is never closed. It needs </${last.tag}> after its last line${last.tag in SMALL_TAGS ? `, or, with nothing in it, to be <${last.tag} … />` : ''}`, last.at);
  return sections;
}
