import { satteri } from '@astrojs/markdown-satteri';
import { SECTIONS, sectionsOf } from '#lib/pageTags.js';
import { readSection } from '#lib/readSection.js';
import { PART_TAGS } from '#lib/smallTags.js';

/* Reads a page's MDX as the site does, without building it: its tags checked, the MDX compiled by
   Astro's own compiler, and each section given to readSection. */

const compiler = await satteri({ features: { smartPunctuation: false } }).createMdxRenderer(
  { syntaxHighlight: false, gfm: true, smartypants: false },
  { optimize: false, srcDir: new URL('../../src/', import.meta.url) },
);

/** Every kind of section, by its tag: src/sections/<Kind>/<kind>.js. */
const files = import.meta.glob('../../src/sections/*/*.js');
const KINDS = Object.fromEntries(
  await Promise.all(
    SECTIONS.map(async (name) => {
      const own = name.replace(/\B[A-Z]/g, '-$&').toLowerCase();
      return [name, Object.values(await files[`../../src/sections/${name}/${own}.js`]())[0]];
    }),
  ),
);

const escaped = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const htmlOf = (node) => {
  if (Array.isArray(node)) return node.map(htmlOf).join('');
  if (node == null || typeof node === 'boolean') return '';
  return node.html ?? escaped(node);
};

/** The sections of a page's file, in order, each { kind, design, content, props }. */
export async function readPage(file, page = { id: 'test', title: 'A test', facts: [], marks: 'brush' }) {
  sectionsOf(page.id, file);
  const mdx = file.replace(/^---\n[\s\S]*?\n---/, '');
  const { code } = await compiler.process(mdx, `/content/pages/${page.id}.mdx`, {}, {});

  const sections = [];
  const Fragment = ({ children }) => ({ html: htmlOf(children) });
  const jsx = (tag, { children, ...props }) => {
    if (typeof tag === 'function') return tag({ children, ...props });
    const attrs = Object.entries(props).map(([name, value]) => (value === true ? ` ${name}` : ` ${name}="${escaped(value)}"`));
    return { html: `<${tag}${attrs.join('')}>${['br', 'hr', 'img'].includes(tag) ? '' : `${htmlOf(children)}</${tag}>`}` };
  };
  const components = { ...PART_TAGS };
  for (const kind of Object.values(KINDS)) {
    components[kind.name] = ({ children, ...props }) => {
      sections.push({ kind, props, html: htmlOf(children) });
      return { html: '' };
    };
  }

  const script = code.replace(/^import .*$/gm, '').replace(/^export default /gm, '').replace(/^export /gm, '');
  new Function('_jsx', '_jsxs', '_Fragment', 'components', `${script}\nreturn MDXContent({ components });`)(jsx, jsx, Fragment, components);

  const read = [];
  for (const { kind, props, html } of sections) {
    read.push({ kind: kind.name, ...(await readSection({ props, locals: { page }, slots: { render: async () => html } }, kind)) });
  }
  return read;
}
