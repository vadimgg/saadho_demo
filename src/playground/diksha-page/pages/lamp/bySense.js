/*
  Where this page's lines may not break: inside these phrases, so that a line ends where the sense does. Nothing of the words is changed, only the kind of space in them
  (and after a hyphen or a dash inside a word a sign that is not seen and keeps it whole).
*/
const WHOLE = [
  'और आनंद',
  'की ओर बढ़ता हूँ।',
  'अब मैं गुरु चरणों से जुड़ता हूँ,',
  'गुरु वाणी को धारण करता हूँ',
  'और अंतर्मुखी होने का',
  'संकल्प लेता हूँ।',
  'I walk toward Truth,',
  'at the feet of the Guru,',
  'embrace the Guru’s teachings,',
  'and commit myself',
  'to the journey within.”',
  'it trusts',
  'at Saadho Ashram',
];
const PARTED = /(\d[-–]|non-|Guru–)(?=\p{L})/gu;

const held = (text) => WHOLE.reduce((said, phrase) => said.replace(phrase, phrase.replaceAll(' ', '\u00a0')), text).replace(PARTED, '$1\u2060');

/** The page's words with these phrases held together. Addresses stay as they are. */
export function bySense(words) {
  if (typeof words === 'string') return held(words);
  if (Array.isArray(words)) return words.map(bySense);
  return Object.fromEntries(Object.entries(words).map(([name, said]) => [name, ['href', 'to', 'mail'].includes(name) && typeof said === 'string' ? said : bySense(said)]));
}
