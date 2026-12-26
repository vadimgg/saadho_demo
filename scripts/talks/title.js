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
// A number that stands before the title: "#87 | Live Sunday Satsang …"
const NUMBER = /^#\d+$/;
// Little pictures, which YouTube titles carry for show and which aren't words
const PICTURES = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f]+/gu;

const tidy = (text) => text.replace(PICTURES, ' ').replace(/\s+/g, ' ').trim();

/** { title, subtitle? } from a title as the sheet has it. */
export function splitTitle(raw) {
  const segments = raw
    .split(/\s*[|｜]\s*/)
    .map((part) => TRAILING.exec(part)?.[1] ?? part)
    .map(tidy)
    .filter(Boolean);
  const numbers = segments.filter((s) => NUMBER.test(s));
  const kept = segments.filter((s) => !NUMBER.test(s) && !BOILERPLATE.test(s));
  if (!kept.length) return { title: segments.find((s) => !BOILERPLATE.test(s)) ?? segments[0] ?? tidy(raw) };
  const [title, ...rest] = kept;
  const subtitle = [...numbers, ...rest].join(' · ');
  return subtitle ? { title, subtitle } : { title };
}
