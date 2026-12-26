/* A title as YouTube had it, "How to Be Firm | Gurudev Sri Anish | Satsang", split into the title and
   what a reader of this site would miss from the rest (the subtitle). The words themselves are never
   changed: a tail only goes where it says what every talk says. */

// Segments that only say who speaks, where, or in which language: every talk's tail
const BOILERPLATE = new RegExp(
  `^(?:${[
    '(?:ask )?(?:gurudev )?(?:sri|shri) anish(?: ji)?(?: ask)?',
    '(?:गुरुदेव )?श्री अनीश',
    '(?:satsang|talks) with (?:gurudev )?(?:sri )?anish',
    'gurudev',
    'गुरुदेव',
    '(?:live )?satsang(?: online)?',
    'saadho(?: \\| .*)?',
    'साधो',
    '(?:\\(?hindi\\)?|\\(?english\\)?)',
    'hindi satsang',
    'must watch',
    '#\\w+',
  ].join('|')})$`,
  'i',
);
// The same said at the end of a segment, after a sentence's mark, two spaces or a dash:
// "…कैसे करें ? Gurudev Sri Anish", "… - गुरुदेव श्री अनीश सत्संग", "…  Hindi"
const NAME = '(?:Satsang with )?(?:Gurudev )?(?:Sri|Shri) Anish(?: Saadho| Answers)?|(?:गुरुदेव )?श्री अनीश(?: सत्संग)?|Hindi';
const TRAILING = new RegExp(`^(.*?\\S)(?:(?<=[?।!.])\\s*|\\s{2,}|\\s+[-–]\\s+)(?:${NAME})$`, 'iu');
// "… by Gurudev Sri Anish", "… Talks with Gurudev Sri Anish" at the very end, with no mark before it;
// of "… Satsang with Gurudev Sri Anish" only the "with …" goes
const ANISH = '(?:Gurudev )?(?:Sri|Shri) Anish';
const BY_NAME_AT_END = new RegExp(`^(.*\\S)\\s+(?:Talks with|by) ${ANISH}$`, 'i');
const SATSANG_WITH_NAME_AT_END = new RegExp(`^(.*\\bSatsangh?)\\s+with ${ANISH}$`, 'i');
// A series said last, with no bar before it: "…कैसे करें ? Mustard Seeds"
const SERIES_AT_END = /^(.*\S)\s+(Mustard Seeds|मस्टर्ड सीड्स)$/i;
// "Part 2 [Dialogues with Gurudev Sri Anish]": the brackets hold a tail
const BRACKETED = /^(.*\S)\s*\[([^\]]+)\]$/;
// A number that stands before the title: "#87 | Live Sunday Satsang …"
const NUMBER = /^#\d+$/;
// Little pictures, which YouTube titles carry for show and which aren't words
const PICTURES = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f]+/gu;

const tidy = (text) => text.replace(PICTURES, ' ').replace(/\s+/g, ' ').trim();

/** A first segment, and the series or bracket at its end as segments of their own. */
function tailsOf(part) {
  const series = SERIES_AT_END.exec(part);
  if (series) return [series[1], series[2]];
  const bracket = BRACKETED.exec(part);
  return bracket ? [bracket[1], bracket[2]] : [part];
}

/** { title, subtitle? } from a title as the sheet has it. */
export function splitTitle(raw) {
  const segments = raw
    .split(/\s*[|｜]\s*/)
    .map((part) => TRAILING.exec(part)?.[1] ?? part)
    .map((part) => BY_NAME_AT_END.exec(part)?.[1] ?? SATSANG_WITH_NAME_AT_END.exec(part)?.[1] ?? part)
    .flatMap((part, i) => (i === 0 ? tailsOf(part) : [part]))
    .map(tidy)
    .filter(Boolean);
  const numbers = segments.filter((s) => NUMBER.test(s));
  const kept = segments.filter((s) => !NUMBER.test(s) && !BOILERPLATE.test(s));
  if (!kept.length) return { title: segments.find((s) => !BOILERPLATE.test(s)) ?? segments[0] ?? tidy(raw) };
  const [title, ...rest] = kept;
  const subtitle = [...numbers, ...rest].join(' · ');
  return subtitle ? { title, subtitle } : { title };
}
