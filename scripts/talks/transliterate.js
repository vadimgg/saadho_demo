/* Hindi in Latin letters the way people type it: dhyan, shiv, krodh, not dhyaana. A rough one, for
   addresses; words that come out odd are set right in WORDS. */

const VOWELS = { 'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u', 'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o', 'ॲ': 'e' };
const MATRAS = { 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e' };
const CONSONANTS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh',
  'ष': 'sh', 'स': 's', 'ह': 'h', 'क़': 'k', 'ख़': 'kh', 'ग़': 'g', 'ज़': 'z', 'ड़': 'd', 'ढ़': 'dh', 'फ़': 'f',
};
const HALANT = '्';
const NUKTA = '़';
const SIGNS = { 'ं': 'n', 'ँ': 'n', 'ः': '' };
const DIGITS = '०१२३४५६७८९';

/** Words that the rules alone get wrong or that people spell another way, by their Devanagari. */
const WORDS = {
  'में': 'mein', 'है': 'hai', 'हैं': 'hain', 'हूँ': 'hoon', 'क्या': 'kya', 'क्यों': 'kyon', 'क्यूँ': 'kyon', 'कैसे': 'kaise',
  'कौन': 'kaun', 'कहाँ': 'kahan', 'नहीं': 'nahin', 'मैं': 'main', 'वह': 'woh', 'वो': 'woh', 'यह': 'yeh', 'ये': 'ye',
  'साधना': 'sadhana', 'साधो': 'saadho', 'जीवन': 'jeevan', 'ज्ञान': 'gyan', 'गुरु': 'guru', 'गुरुदेव': 'gurudev',
  'दुख': 'dukh', 'दुःख': 'dukh', 'दुखों': 'dukhon', 'आध्यात्म': 'adhyatm', 'अध्यात्म': 'adhyatm', 'कृष्ण': 'krishna',
  'ध्यान': 'dhyan', 'श्री': 'shri', 'ॐ': 'om', 'ओशो': 'osho', 'राम': 'ram', 'शिव': 'shiv', 'आत्मा': 'atma',
  'अनीश': 'anish', 'माँ': 'maa', 'मां': 'maa', 'माता': 'mata', 'मन्त्र': 'mantra', 'मंत्र': 'mantra', 'सत्संग': 'satsang',
};

const isConsonant = (c) => c in CONSONANTS;
// A word's last consonant after a conjunct keeps its a when it is one of these: mitra, satya, tattva, krishna
const KEEPS_A = /(?:y|r|w|v|n|gy)$/;

/** One word of Devanagari, split into syllables: { c: consonants, v: vowel, explicit, conjunct, sign }.
    A consonant without a vowel mark has the inherent a (explicit: false), which may not be said. */
function syllablesOf(text) {
  const syllables = [];
  let at = 0;
  while (at < text.length) {
    const c = text[at];
    if (c in VOWELS) {
      syllables.push({ c: '', v: VOWELS[c], explicit: true });
      at++;
    } else if (isConsonant(c)) {
      // A cluster: consonants joined by the halant, ending in one with its vowel
      let cluster = '';
      let conjunct = false;
      for (;;) {
        const letter = text[at + 1] === NUKTA && isConsonant(text.slice(at, at + 2)) ? text.slice(at, at + 2) : text[at];
        if (!isConsonant(letter)) break;
        cluster += letter === 'व' && conjunct ? 'w' : CONSONANTS[letter];
        at += letter.length;
        if (text[at] !== HALANT) break;
        at++;
        conjunct = true;
      }
      const sound = cluster.replace('jn', 'gy');
      if (text[at] in MATRAS) syllables.push({ c: sound, v: MATRAS[text[at++]], explicit: true, conjunct });
      else syllables.push({ c: sound, v: 'a', explicit: false, conjunct });
    } else {
      at++;
      continue;
    }
    // A sign after the vowel: the anusvara is an n
    while (text[at] in SIGNS) syllables.at(-1).sign = (syllables.at(-1).sign ?? '') + SIGNS[text[at++]];
  }
  return syllables;
}

/** One word of Devanagari, in Latin letters. */
function wordOf(word) {
  if (WORDS[word]) return WORDS[word];
  const syllables = syllablesOf(word.normalize('NFD').normalize('NFC').replace(/([क-ह])़/g, (m, c) => (isConsonant(m) ? m : c)));
  // The a that nobody says, from the end: at the end of a word, and before a syllable that has a vowel
  // when one before it does too, and no conjunct follows (karna, kamjor, asatya, but kamal and samajhna)
  const said = (s) => s.v !== '';
  for (let i = syllables.length - 1; i >= 0; i--) {
    const s = syllables[i];
    // A syllable with a sign (an n) after it keeps its a: ahankar, kampani
    if (s.explicit !== false || s.sign) continue;
    if (i === syllables.length - 1) {
      if (!(s.conjunct && KEEPS_A.test(s.c))) s.v = '';
    } else if (i > 0 && said(syllables[i + 1]) && said(syllables[i - 1]) && !syllables[i + 1].conjunct) {
      s.v = '';
    }
  }
  return syllables.map((s) => s.c + s.v + (s.sign ?? '')).join('');
}

/** A text with Devanagari in it, the Devanagari written in Latin letters. */
export function transliterate(text) {
  return text.replace(/[\u0900-\u097f]+/g, (word) => {
    const number = word.replace(/[०-९]/g, (d) => DIGITS.indexOf(d));
    return ` ${/^\d+$/.test(number) ? number : wordOf(word.replace(/[।॥]/g, ''))} `;
  });
}
