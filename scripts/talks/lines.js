import { secondsToLength } from '#lib/talks/length.js';

/* From captions' cues to a transcript's lines: about 15 seconds each, ending where a sentence ends
   if the captions have full stops (a person's do, YouTube's own don't, and then a line ends where a
   cue does). */

const SENTENCE_END = /[.?!।]["')”’]*$/;
const AIM = 12; // seconds a line should have run before a sentence end closes it
const LONGEST_PUNCTUATED = 30; // and with no sentence end by then, the next cue closes it
const AIM_UNPUNCTUATED = 15;

/** A word said four times or more in a row is a machine stuck: it stays once. */
function unstick(words) {
  const out = [];
  let run = 0;
  for (const word of words) {
    run = out.at(-1)?.w === word.w ? run + 1 : 1;
    if (run <= 3) out.push(word);
  }
  return out;
}

/** The time a line starts at: "m:ss", or "h:mm:ss" past the hour. */
export function stamp(seconds) {
  const whole = Math.floor(seconds);
  const hours = Math.floor(whole / 3600);
  return hours ? `${hours}:${secondsToLength(whole % 3600).padStart(5, '0')}` : secondsToLength(whole);
}

/** ["m:ss words", …] from cues [{ at, end, text }]. */
export function linesOf(cues) {
  const words = cues.flatMap((cue, c) => {
    const these = cue.text.split(' ');
    const span = Math.max(cue.end - cue.at, 0);
    return these.map((w, i) => ({ w, at: cue.at + (span * i) / these.length, first: i === 0 && c > 0 }));
  });
  const kept = unstick(words);
  const punctuated = kept.filter((x) => SENTENCE_END.test(x.w)).length > kept.length / 60;
  const lines = [];
  let line = [];
  const close = () => {
    // A cue that begins with its sentence's full stop leaves " ." behind
    if (line.length) lines.push(`${stamp(line[0].at)} ${line.map((x) => x.w).join(' ').replace(/ ([.,?!।])/g, '$1')}`);
    line = [];
  };
  for (const word of kept) {
    const ran = line.length ? word.at - line[0].at : 0;
    // A line closes before the word that begins a new cue, or after a sentence's last word
    if (line.length && word.first && ran >= (punctuated ? LONGEST_PUNCTUATED : AIM_UNPUNCTUATED)) close();
    line.push(word);
    if (punctuated && SENTENCE_END.test(word.w) && word.at - line[0].at >= AIM) close();
  }
  close();
  return lines;
}
