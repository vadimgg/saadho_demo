/*
  Where a line of the page may break (for the four pages of the fourth round: ridge, dawn, gold, lamp). No letter of the words is changed: a space in a phrase
  becomes an unbroken one, and after a hyphen inside a word (or a dash after a figure) comes a sign that is not seen and keeps it whole. Addresses stay as they are.

    const words = useMemo(() => laidOut(given), [given]);
*/
const NBSP = '\u00a0';
const JOINER = '\u2060';

/** A phrase that stays on one line. */
export const whole = (phrase) => phrase.replaceAll(' ', NBSP);

/** The last words (two, or as many as said) stay together, so that none of them stands alone on the last line. A text that ends in a phrase held whole (PHRASES) is as it is. */
export const tied = (text, last = 2) => {
  const words = text.split(' ');
  if (words.at(-1).includes(NBSP)) return text;
  return [...words.slice(0, -last), words.slice(-last).join(NBSP)].join(' ');
};

/** A phrase held whole may break after all, before this word: where its letters are larger than a phone is wide. */
export const loosened = (text, before) => text.replaceAll(NBSP + before, ` ${before}`);

/** What follows a semicolon doesn't leave its first word behind on the line before. */
export const afterPause = (text) => text.replace(/; (\S+) /g, `; $1${NBSP}`);

/** The declaration is parted where it pauses, and a line ends where its sense does: each of these is one piece (the longer ones first, for they hold the shorter). */
const PHRASES = [
  // Hindi
  'कि अब मैं सत्य, प्रेम,',
  'शांति और आनंद की ओर बढ़ता हूँ।',
  'अब मैं गुरु चरणों से जुड़ता हूँ,',
  'गुरु वाणी को धारण करता हूँ',
  'और अंतर्मुखी होने का संकल्प लेता हूँ।',
  // the vow in English
  '“From this moment onward,',
  'I walk toward Truth,',
  'Love, Peace, and Bliss.',
  'at the feet of the Guru,',
  'embrace the Guru’s teachings,',
  'and commit myself',
  'to the journey within.”',
  // the path, the seed's sentence, the remembrances
  'before requesting Diksha.',
  'its season;',
  'it trusts the one who tends it.',
  'it trusts',
  'with boundless love.',
  'commitment to the path.',
  'at Saadho Ashram',
];
/** The first line of the last words, in the four pieces where its sense breaks (DkClosing `bySense` sets each as one, where there is room). */
export const CLOSING_PHRASES = ['A sacred bond that carries you', 'from illusion to truth,', 'from ignorance to knowing,', 'from bondage to eternal liberation.'];

const HYPHEN = /((\p{L}|\d)-|\d–)(?=\p{L})/gu;

const held = (text) => PHRASES.reduce((said, phrase) => said.replaceAll(phrase, whole), text).replace(HYPHEN, (mark) => mark + JOINER);

/** Every string of the words with these phrases held together; the addresses are left alone. */
function hold(words) {
  if (typeof words === 'string') return held(words);
  if (Array.isArray(words)) return words.map(hold);
  return Object.fromEntries(Object.entries(words).map(([name, said]) => [name, ['href', 'to', 'mail'].includes(name) && typeof said === 'string' ? said : hold(said)]));
}

/** The page's words with the places where their lines may break. */
export function laidOut(given) {
  const words = hold(given);
  const { path, guru, know, remember, initiation } = words;
  return {
    ...words,
    // No line ends in the “A” of the next sentence
    path: { ...path, intro: path.intro.replaceAll('. A ', `. A${NBSP}`), steps: path.steps.map((step) => ({ ...step, text: tied(step.text) })) },
    guru: { ...guru, lead: afterPause(guru.lead) },
    know: { ...know, items: know.items.map((item) => ({ ...item, text: tied(item.text) })) },
    remember: { ...remember, items: remember.items.map(({ first, rest }) => ({ first, rest: tied(rest, 3) })) },
    initiation: { ...initiation, paragraphs: initiation.paragraphs.map((text) => tied(text)) },
  };
}
