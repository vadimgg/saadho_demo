import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { Document, parse } from 'yaml';
import { readCaptions } from './captions.js';
import { linesOf } from './lines.js';
import { readTalkFiles } from './talkFile.js';
import { confidenceOf, whyNot } from './worth.js';

/* The transcripts, from the captions YouTube has: content/transcripts/<slug>.yaml, in the language the
   talk is spoken in, and <slug>.en.yaml or <slug>.hi.yaml for a second language, if there is one.

   A language has a transcript only if YouTube really has captions in it: the ones put up with the
   film first (English as en, en-IN or en-US; Hindi as hi), else YouTube's own in the language the
   talk is spoken in. Nothing is translated. Where the captions are nonsense, the file is there
   but `state: off`, with a note that says why, so that nobody looks again.

   A file that is there is never overwritten (an editor may have read it through). Raw ones (no more than a machine's
   words) are made again with --again, for the slugs named or for all. Run it again whenever more captions have come.
     node scripts/talks/transcripts.js --auto <folder> --uploaded <folder> [slug …] [--again] [--dry]
   --auto: <id>.<lang>-orig.json3, YouTube's own.  --uploaded: <id>.<lang>.json3, put up with the film. */

const FOLDER = 'content/transcripts';
const HELP = 'node scripts/talks/transcripts.js --auto <folder> --uploaded <folder> [slug …] [--again] [--dry]';
const LANGUAGE_CODES = { en: ['en', 'en-IN', 'en-US', 'en-GB'], hi: ['hi'] };

function readArguments(argv) {
  const args = { slugs: [], flags: new Set(), values: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (['--again', '--dry'].includes(a)) args.flags.add(a.slice(2));
    else if (['--auto', '--uploaded'].includes(a)) args.values[a.slice(2)] = argv[++i];
    else if (a.startsWith('--')) throw new Error(`Doesn't know ${a}. ${HELP}`);
    else args.slugs.push(a);
  }
  if (!args.values.auto || !args.values.uploaded) throw new Error(`Needs the two folders of captions. ${HELP}`);
  return args;
}

/** The captions in a folder, by film: Map of id → { <code>: path }, for "<id>.<code>.json3". */
function captionsIn(folder) {
  const films = new Map();
  for (const name of existsSync(folder) ? readdirSync(folder) : []) {
    const m = /^(.+?)\.([A-Za-z-]+)\.json3$/.exec(name);
    if (m) films.set(m[1], { ...films.get(m[1]), [m[2]]: `${folder}/${name}` });
  }
  return films;
}

/** The day a file was fetched, as the file's own date says. */
function dayOf(path) {
  const d = statSync(path).mtime;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** What the transcripts of one talk should be, from the captions there are:
    [{ name: "slug" or "slug.en", language, source, path }] */
function wanted(talk, uploaded, auto) {
  const found = [];
  for (const language of ['en', 'hi']) {
    const code = LANGUAGE_CODES[language].find((c) => uploaded?.[c]);
    const name = language === talk.language ? talk.slug : `${talk.slug}.${language}`;
    if (code) found.push({ name, language, source: 'uploaded', path: uploaded[code] });
    else if (language === talk.language) {
      // YouTube's own, in whichever script it wrote them: "-orig" is what it heard
      const own = Object.keys(auto ?? {}).find((c) => c.endsWith('-orig'));
      if (own) found.push({ name, language, source: 'youtube-auto', path: auto[own] });
    }
  }
  return found;
}

export async function run(argv) {
  const args = readArguments(argv);
  const auto = captionsIn(args.values.auto);
  const uploaded = captionsIn(args.values.uploaded);
  const talks = [...readTalkFiles().values()].filter((t) => !args.slugs.length || args.slugs.includes(t.slug)).map((t) => ({ slug: t.slug, ...t.data }));
  mkdirSync(FOLDER, { recursive: true });

  const report = { made: [], off: [], same: 0, better: [], without: [] };
  for (const talk of talks) {
    const todo = wanted(talk, uploaded.get(talk.youtube), auto.get(talk.youtube));
    if (!todo.length) report.without.push(talk.slug);
    for (const want of todo) {
      const path = `${FOLDER}/${want.name}.yaml`;
      const there = existsSync(path) ? parse(readFileSync(path, 'utf8')) : null;
      if (there && !(args.flags.has('again') && there.state === 'raw')) {
        report.same++;
        if (there.source !== want.source) report.better.push(`${want.name} (has ${there.source}, ${want.source} captions are there now)`);
        continue;
      }
      const cues = readCaptions(want.path);
      const lines = linesOf(cues);
      const reason = lines.length
        ? whyNot({ lines, language: want.language, confidence: want.source === 'youtube-auto' ? confidenceOf(want.path) : null })
        : 'There are no words in these captions.';
      const data = { state: reason ? 'off' : 'raw', language: want.language, source: want.source, fetched: dayOf(want.path), ...(reason ? { note: reason } : { lines }) };
      if (!args.flags.has('dry')) writeFileSync(path, new Document(data).toString({ lineWidth: 0, indentSeq: true }));
      (reason ? report.off : report.made).push(reason ? `${want.name}: ${reason}` : want.name);
    }
  }

  const out = (text) => console.log(text);
  out(`${talks.length} talks. Made ${report.made.length} transcripts and ${report.off.length} that are state: off. ${report.same} files were there already and are as they are. ${report.without.length} talks have no captions.`);
  if (report.off.length) out(`\nTurned off:\n${report.off.map((l) => `  ${l}`).join('\n')}`);
  if (report.better.length) out(`\nA better source is there now (--again makes raw ones anew):\n${report.better.map((l) => `  ${l}`).join('\n')}`);
  if (report.without.length) out(`\nWithout captions (YouTube had none to download yet, or none in a language the talk has): ${report.without.join(' ')}`);
  if (args.flags.has('dry')) out('\n--dry: nothing was written.');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
