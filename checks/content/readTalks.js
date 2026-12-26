import { checkTalks, checkTaxonomy, checkTranscripts } from '#lib/talks/check.js';
import { talk } from '#lib/talks/talk.js';
import { taxonomy } from '#lib/talks/taxonomy.js';
import { transcript } from '#lib/talks/transcript.js';

/* The talks' files as the site reads them, from what a test writes: each against its schema, then
   against each other. Returns the mistakes found, as an editor would be told them. */

const issues = (file, error) => error.issues.map((i) => `${file}, ${i.path.join('.')} ${i.message}`.replace(' , ', ', '));

/**
 * talks, transcripts: { name: the file's data }; the taxonomy's data.
 */
export function readTalks({ talks = {}, transcripts = {}, taxonomy: tax }) {
  const problems = [];
  const read = (schema, folder, files) =>
    Object.entries(files).flatMap(([id, data]) => {
      const parsed = schema.safeParse(data);
      if (parsed.success) return [{ id, data: parsed.data }];
      problems.push(...issues(`content/${folder}/${id}.yaml`, parsed.error));
      return [];
    });

  const taxParsed = taxonomy.safeParse(tax);
  if (!taxParsed.success) return issues('content/site/taxonomy.yaml', taxParsed.error);
  problems.push(...checkTaxonomy(taxParsed.data));
  const readTalksFiles = read(talk, 'talks', talks);
  problems.push(...checkTalks({ talks: readTalksFiles, taxonomy: taxParsed.data }));
  problems.push(...checkTranscripts({ transcripts: read(transcript, 'transcripts', transcripts), talks: readTalksFiles }));
  return problems;
}
