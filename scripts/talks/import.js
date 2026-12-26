import { talk } from '../../src/lib/talks/talk.js';
import { splitDescription } from './description.js';
import { captionShare, languageOf } from './language.js';
import { readRows } from './sheet.js';
import { freeSlug, slugOf } from './slug.js';
import { differences, readTalkFiles, renderTalk, SHEET_FIELDS, writeTalkFile } from './talkFile.js';
import { readTaxonomy } from './taxonomy.js';
import { splitTitle } from './title.js';
import { askYouTube, CACHE, readFacts } from './youtube.js';

/* Reads the owner's spreadsheet of videos and makes the talks' files from it.

     node scripts/talks/import.js "archive/docs/Video posts import.xlsx"

   A talk is matched by its YouTube id. A new one gets a new file; one that has a file is never
   written over: what differs between the sheet and the file is printed. A row gone from the sheet
   is only reported. At the end, the slugs and dates to paste into the sheet's Slug and Imported on
   columns.

     --update <slug> --fields tags,summary   take just those fields from the sheet into that file
     --captions <folder>   YouTube's captions (<id>.hi-orig.json3) to judge the language by
     --facts <file>        what YouTube said of each film (jsonl: id, language, duration), to start from
     --ask-youtube         ask YouTube (yt-dlp, one film at a time) for films it has no facts of
     --dry                 write nothing */

const HELP = 'node scripts/talks/import.js <the spreadsheet> [--update <slug> --fields a,b] [--captions <folder>] [--facts <file>] [--ask-youtube] [--dry]';

function readArguments(argv) {
  const args = { flags: new Set(), values: {}, sheet: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (['--ask-youtube', '--dry'].includes(a)) args.flags.add(a.slice(2));
    else if (['--update', '--fields', '--captions', '--facts'].includes(a)) args.values[a.slice(2)] = argv[++i];
    else if (a.startsWith('--') || args.sheet) throw new Error(`Doesn't know "${a}".\n${HELP}`);
    else args.sheet = a;
  }
  return { ...args, sheet: args.sheet ?? 'archive/docs/Video posts import.xlsx' };
}

/** What a row says, as a talk's fields; or the problems with it. */
function talkOfRow(row, taxonomy, facts, captions) {
  const problems = [];
  const keys = (names, find, what) => names.map((name) => find(name) ?? (problems.push(`${what} "${name}" is not one the site has (content/site/taxonomy.yaml)`), null));
  const topics = keys(row.topics, taxonomy.topic, 'the topic');
  const tags = keys(row.tags, taxonomy.tag, 'the tag');
  const { title, subtitle } = splitTitle(row.title);
  const language = languageOf({ title: row.title, youtube: facts.get(row.youtube)?.language, share: captionShare(row.youtube, captions) });
  const data = { youtube: row.youtube, title, subtitle, published: row.published, length: row.length, language: language.language, topics, tags, ...splitDescription(row.description) };
  return { data, language, problems };
}

function update(args, rows, taxonomy, facts, files) {
  const slug = args.values.update;
  const fields = (args.values.fields ?? '').split(',').map((f) => f.trim()).filter(Boolean);
  const bad = fields.filter((f) => !SHEET_FIELDS.includes(f));
  if (!fields.length || bad.length) throw new Error(`--fields names which of ${SHEET_FIELDS.join(', ')} to take from the sheet${bad.length ? `; doesn't know ${bad.join(', ')}` : ''}.\n${HELP}`);
  const file = [...files.values()].find((f) => f.slug === slug);
  if (!file) throw new Error(`There is no content/talks/${slug}.yaml.`);
  const row = rows.find((r) => r.youtube === file.data.youtube);
  if (!row) throw new Error(`The sheet has no row for ${slug} (${file.data.youtube}).`);
  const { data, problems } = talkOfRow(row, taxonomy, facts, args.values.captions);
  if (problems.length) throw new Error(`${slug}: ${problems.join('; ')}`);
  const next = { ...file.data };
  for (const f of fields) {
    if (data[f] === undefined) delete next[f];
    else next[f] = data[f];
  }
  const checked = talk.safeParse(next);
  if (!checked.success) throw new Error(`${slug} would not be a whole talk: ${checked.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
  if (!args.flags.has('dry')) writeTalkFile(slug, next);
  console.log(`${args.flags.has('dry') ? 'Would update' : 'Updated'} content/talks/${slug}.yaml: ${fields.join(', ')}`);
}

export async function run(argv) {
  const args = readArguments(argv);
  const { talks: rows, problems: sheetProblems } = await readRows(args.sheet);
  const taxonomy = readTaxonomy();
  const facts = readFacts(CACHE, args.values.facts);
  const files = readTalkFiles();
  const dry = args.flags.has('dry');
  if (args.values.update) return update(args, rows, taxonomy, facts, files);

  const problems = [...sheetProblems];
  let asked = null;
  if (args.flags.has('ask-youtube')) {
    asked = await askYouTube(rows.map((r) => r.youtube).filter((id) => !facts.has(id)), facts);
    if (asked.stoppedAt) problems.push(`YouTube was asked no more at ${asked.stoppedAt}: ${asked.why}`);
  }

  // Old to new, so that a talk added later never changes an older one's slug
  const taken = new Set([...files.values()].map((f) => f.slug));
  const given = new Set(rows.map((r) => r.slug).filter(Boolean));
  const seen = new Set();
  const report = { made: [], same: 0, different: [], notes: [], guessed: [], paste: new Map() };
  const today = new Date().toISOString().slice(0, 10);

  for (const row of [...rows].sort((a, b) => (a.published ?? '').localeCompare(b.published ?? '') || a.row - b.row)) {
    if (seen.has(row.youtube)) { problems.push(`row ${row.row}: the film ${row.youtube} is in the sheet twice`); continue; }
    seen.add(row.youtube);
    const { data, language, problems: own } = talkOfRow(row, taxonomy, facts, args.values.captions);
    if (own.length) { problems.push(...own.map((p) => `row ${row.row}: ${p}`)); continue; }
    if (language.note) report.notes.push({ row, language, title: data.title });
    if (language.how === 'guess') report.guessed.push({ row, language: language.language, title: data.title });

    const existing = files.get(row.youtube);
    if (existing) {
      report.paste.set(row.row, { slug: existing.slug, on: '' });
      // A language that was only guessed is not YouTube's word, so it can't disagree with the file
      const diff = differences(existing.data, data, SHEET_FIELDS.filter((f) => f !== 'language' || language.how !== 'guess'));
      if (diff.length) report.different.push({ slug: existing.slug, diff });
      else report.same++;
      if (row.slug && row.slug !== existing.slug) problems.push(`row ${row.row}: the sheet says the slug is "${row.slug}", the file is ${existing.slug}.yaml. A slug is not changed once made`);
      continue;
    }
    const slug = row.slug ?? freeSlug(slugOf(data.title, data.subtitle), new Set([...taken, ...given].filter((s) => s !== row.slug)));
    if (taken.has(slug)) { problems.push(`row ${row.row}: ${slug}.yaml is another talk's`); continue; }
    const checked = talk.safeParse(data);
    if (!checked.success) { problems.push(`row ${row.row}: ${checked.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`); continue; }
    taken.add(slug);
    report.made.push({ slug, row: row.row, language: language.language });
    report.paste.set(row.row, { slug, on: today });
    if (!dry) writeTalkFile(slug, data);
  }

  const gone = [...files.entries()].filter(([id]) => !seen.has(id) && !rows.some((r) => r.youtube === id)).map(([, f]) => f.slug);
  print(report, problems, gone, { dry, rows: rows.length, sheet: args.sheet });
}

function print({ made, same, different, notes, guessed, paste }, problems, gone, { dry, rows, sheet }) {
  const out = (line = '') => console.log(line);
  out(`${sheet}: ${rows} rows. ${dry ? 'Would make' : 'Made'} ${made.length} new talks; ${same} files the same as the sheet; ${different.length} differ; ${gone.length} gone from the sheet; ${problems.length} problems.`);
  if (guessed.length) out(`YouTube's own language is not known for ${guessed.length} talks: the letters of the title decide (run again, with --ask-youtube or --facts <file>, to have YouTube's say). They are: ${guessed.map((g) => `${g.row.youtube}=${g.language}`).join(' ')}`);
  if (problems.length) { out('\nProblems:'); problems.forEach((p) => out(`  ${p}`)); }
  if (different.length) {
    out('\nWhere a file differs from the sheet (the file is kept; --update <slug> --fields … takes the sheet\'s, or the language as now judged):');
    for (const { slug, diff } of different) for (const d of diff) out(`  ${slug}: ${d.field}\n    file:  ${JSON.stringify(d.file)}\n    sheet: ${JSON.stringify(d.sheet)}`);
  }
  if (gone.length) { out('\nIn files, but not in the sheet (left as they are):'); gone.forEach((s) => out(`  ${s}`)); }
  if (notes.length) {
    out('\nWhere the language and the title disagree:');
    for (const { row, language, title } of notes) out(`  row ${row.row} ${row.youtube} ${language.language} (${language.how}): ${language.note}: ${title}`);
  }
  if (paste.size) {
    out('\nFor the sheet: Slug and Imported on, in the order of its rows (paste into H and I, from row 2):');
    const last = Math.max(...paste.keys());
    for (let r = 2; r <= last; r++) out(`${paste.get(r)?.slug ?? ''}\t${paste.get(r)?.on ?? ''}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
