import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Document, isScalar, parse } from 'yaml';

/* A talk's file, content/talks/<slug>.yaml: read, written, and compared with what the sheet says. */

export const FOLDER = 'content/talks';
/** The fields in the order a file has them. */
export const FIELDS = ['youtube', 'title', 'subtitle', 'published', 'length', 'language', 'topics', 'tags', 'summary', 'questions', 'still', 'draft'];
/** The ones the import works out afresh, and so the ones --update may take from it. */
export const SHEET_FIELDS = ['title', 'subtitle', 'published', 'length', 'language', 'topics', 'tags', 'summary', 'questions'];

/** The text of a talk's file. Short lists in a line, a long text in one line (an editor's own
    program wraps it), and the length in quotes so that "12:12" is never read as a time. */
export function renderTalk(data) {
  const doc = new Document({});
  doc.contents = doc.createNode(Object.fromEntries(FIELDS.filter((f) => data[f] !== undefined).map((f) => [f, data[f]])));
  for (const pair of doc.contents.items) {
    if (['topics', 'tags'].includes(pair.key.value)) pair.value.flow = true;
    if (pair.key.value === 'length' && isScalar(pair.value)) pair.value.type = 'QUOTE_DOUBLE';
  }
  return doc.toString({ lineWidth: 0, indentSeq: true, flowCollectionPadding: false });
}

/** Every talk there is, by its film: Map of youtube → { slug, path, data }. */
export function readTalkFiles(folder = FOLDER) {
  const files = new Map();
  if (!existsSync(folder)) return files;
  for (const name of readdirSync(folder).filter((f) => f.endsWith('.yaml'))) {
    const path = `${folder}/${name}`;
    const data = parse(readFileSync(path, 'utf8'));
    if (data?.youtube) files.set(data.youtube, { slug: name.slice(0, -5), path, data });
  }
  return files;
}

export function writeTalkFile(slug, data, folder = FOLDER) {
  mkdirSync(folder, { recursive: true });
  writeFileSync(`${folder}/${slug}.yaml`, renderTalk(data));
}

const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** [{ field, file, sheet }]: where a file differs from what the sheet would make of it, for the
    fields given. */
export const differences = (file, sheet, fields = SHEET_FIELDS) =>
  fields.filter((f) => !same(file[f], sheet[f])).map((field) => ({ field, file: file[field], sheet: sheet[field] }));
