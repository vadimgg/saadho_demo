/* A description as the sheet has it:

     One or two sentences, the summary.

     Questions in this video:
     1. A question, which may run
     over several lines.
     2. Another.

   Split into the summary and the questions. The words are the sheet's own. */

const MARKER = /\n*[ \t]*Questions in this video:[ \t]*\n?/;
const NUMBERED = /^\d+[.)]\s+/;
// *Words*: Markdown's emphasis, which a question has no use for
const EMPHASIS = /\*([^*]+)\*/g;

/** { summary?, questions? } from a description; whatever isn't there is left out. */
export function splitDescription(text) {
  const [before, after] = String(text ?? '').split(MARKER, 2);
  const summary = before.replace(/\s+/g, ' ').trim();
  const questions = [];
  for (const raw of (after ?? '').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (NUMBERED.test(line) || !questions.length) questions.push(line.replace(NUMBERED, '').replace(EMPHASIS, '$1'));
    else questions[questions.length - 1] += ` ${line.replace(EMPHASIS, '$1')}`;
  }
  return { ...(summary && { summary }), ...(questions.length && { questions }) };
}
