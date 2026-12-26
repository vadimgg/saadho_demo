import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';

/* astro:content, for the tests: the site's own pages, images, forms and talks, read from their files. */

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const filesIn = (folder, ending) =>
  readdirSync(new URL(folder, root), { recursive: true })
    .filter((f) => f.endsWith(ending))
    .map((f) => ({ id: f.slice(0, -ending.length), filePath: `${folder}/${f}` }));

const FRONT = /^---\n([\s\S]*?)\n---/;

const COLLECTIONS = {
  pages: filesIn('content/pages', '.mdx').map((page) => {
    const file = read(page.filePath);
    return { ...page, data: { facts: [], marks: 'brush', ...parse(file.match(FRONT)[1]) }, body: file.replace(FRONT, '') };
  }),
  images: Object.entries(parse(read('assets/images.yaml'))).map(([id, data]) => ({ id, data })),
  forms: filesIn('content/forms', '.yaml').map((form) => ({ ...form, data: parse(read(form.filePath)) })),
  talks: filesIn('content/talks', '.yaml').map((talk) => ({ ...talk, data: parse(read(talk.filePath)) })),
  transcripts: filesIn('content/transcripts', '.yaml').map((file) => ({ ...file, data: parse(read(file.filePath)) })),
  taxonomy: [{ id: 'taxonomy', data: parse(read('content/site/taxonomy.yaml')) }],
  talksPage: [{ id: 'talks', data: parse(read('content/site/talks.yaml')) }],
};

export const getCollection = async (name) => COLLECTIONS[name];
export const getEntry = async (name, id) => COLLECTIONS[name].find((entry) => entry.id === id);
