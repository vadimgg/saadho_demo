import { z } from 'astro/zod';
import { day } from './day.js';
import { strictObject } from './strictObject.js';

/* What is said in a talk: content/transcripts/<slug>.yaml, the same name as the talk's file.
   Lines of about 15 seconds, each "m:ss words" ("1:02:33 words" past the hour), ending where a
   sentence ends. state: raw is a machine's, as it came; refined, one a person has read through;
   off, one that isn't shown (the captions were nonsense, or there are none). */

const LINE = /^(\d+):(\d{2})(?::(\d{2}))? (\S.*)$/;

/** "1:02:12 what is said" → [3732, "what is said"]; null if the line isn't "m:ss words". */
export function readLine(line) {
  const m = LINE.exec(line);
  if (!m) return null;
  return [m[3] === undefined ? +m[1] * 60 + +m[2] : +m[1] * 3600 + +m[2] * 60 + +m[3], m[4]];
}

/** The second a line begins at, or null. */
export const lineStart = (line) => readLine(line)?.[0] ?? null;

/** The words of a line, without its time. */
export const lineWords = (line) => readLine(line)?.[1] ?? '';

export const transcript = strictObject('A transcript', {
  state: z.enum(['raw', 'refined', 'off'], { error: 'is raw (as a machine wrote it), refined (read through by a person) or off' }),
  language: z.enum(['hi', 'en'], { error: 'is hi (Hindi) or en (English)' }),
  source: z.enum(['uploaded', 'youtube-auto', 'hand'], { error: 'is uploaded (captions put up with the film), youtube-auto or hand (written by a person)' }),
  fetched: day,
  // Why a transcript is off
  note: z.string().trim().min(1, 'is empty').optional(),
  lines: z.array(z.string()).default([]),
}).superRefine((data, ctx) => {
  let before = -1;
  data.lines.forEach((line, i) => {
    const at = lineStart(line);
    const fail = (message) => ctx.addIssue({ code: 'custom', path: ['lines', i], message: `line ${i + 1}: ${message}` });
    if (at === null) return fail(`"${line.slice(0, 40)}" starts with no time. A line is "m:ss words", like "0:12 Welcome"`);
    if (at < before) return fail(`"${line.slice(0, 40)}" is at a time before the line above it. Times go forward`);
    before = at;
  });
  if (data.state !== 'off' && !data.lines.length) {
    ctx.addIssue({ code: 'custom', path: ['lines'], message: 'is empty. A transcript without words is state: off' });
  }
});
