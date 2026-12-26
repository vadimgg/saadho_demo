import { readdirSync, readFileSync } from 'node:fs';
import { glob } from 'astro/loaders';
import { parse } from 'yaml';
import { checkTalks, checkTaxonomy, checkTranscripts, stopFor } from './check.js';
import { taxonomy } from './taxonomy.js';

/* The talks' files, checked against each other as they are read (the way pageFiles() does the
   pages': each file against its schema by Astro, the rest here). */

const entries = (context) => [...context.store.values()].map(({ id, data }) => ({ id, data }));

// The id is the file's name as it is: "slug.en" would lose its dot to the default
const files = (folder) => glob({ base: `./content/${folder}`, pattern: '*.yaml', generateId: ({ entry }) => entry.replace(/\.yaml$/, '') });

/** The taxonomy as its file says it, once it is known to be whole. */
function readTaxonomy() {
  const read = taxonomy.safeParse(parse(readFileSync('./content/site/taxonomy.yaml', 'utf8')));
  if (!read.success) {
    throw new Error(`content/site/taxonomy.yaml:\n${read.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('\n')}`);
  }
  stopFor(checkTaxonomy(read.data));
  return read.data;
}

/** content/talks/*.yaml */
export function talkFiles() {
  const loader = files('talks');
  return {
    ...loader,
    async load(context) {
      await loader.load(context);
      stopFor(checkTalks({ talks: entries(context), taxonomy: readTaxonomy() }));
    },
  };
}

/** content/transcripts/*.yaml */
export function transcriptFiles() {
  const loader = files('transcripts');
  return {
    ...loader,
    async load(context) {
      await loader.load(context);
      // A transcript is judged against its talk's language, so the talks are read too
      const talks = readdirSync('./content/talks')
        .filter((f) => f.endsWith('.yaml'))
        .map((f) => ({ id: f.slice(0, -5), data: parse(readFileSync(`./content/talks/${f}`, 'utf8')) }));
      stopFor(checkTranscripts({ transcripts: entries(context), talks }));
    },
  };
}
