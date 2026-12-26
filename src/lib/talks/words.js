/* The words of a text, each in one plain spelling, so that the ways Hindi is written come to the
   same thing: ग़ुस्सा and गुस्सा, हिन्दी and हिंदी, माँ and मां, दुःख and दुख, उद्देश्य and उदेश्य. */

// The invisible joiners (200b–200d) stand inside Hindi words
const WORD = /[\p{L}\p{M}\p{N}'’\u200b-\u200d]+/gu;

export const isHindi = (word) => /[\u0900-\u097f]/.test(word);

/** A nasal written as a half letter before its own kind of consonant: शान्ति for शांति. */
const HALF_NASAL = /ङ्(?=[क-घ])|ञ्(?=[च-झ])|ण्(?=[ट-ढ])|न्(?=[त-ध])|म्(?=[प-भ])/g;

export function plain(word) {
  const bare = word.normalize('NFD').replace(/[\u0300-\u036f\u200b-\u200d]/g, '').toLowerCase();
  if (!isHindi(bare)) return bare.replace(/['’]s$|['’]/g, '');
  return bare
    .replace(/ॐ/g, 'ओम')
    .replace(/[\u093cः'’]/g, '')
    .replace(/ँ/g, 'ं')
    .replace(HALF_NASAL, 'ं')
    .replace(/([तद])्\1/g, '$1')
    .replace(/्$/, '')
    .replace(/[०-९]/g, (digit) => digit.charCodeAt(0) - 0x966);
}

/** Each word of a text, plain, and where it stands: [{ word, from, to }]. */
export function wordsOf(text) {
  const found = [];
  for (const { 0: written, index } of text.matchAll(WORD)) {
    const word = plain(written);
    if (word) found.push({ word, from: index, to: index + written.length });
  }
  return found;
}

/* Endings, and how much must be left for one to be an ending. Hindi: रिश्ता, रिश्तों; मिलता, मिले.
   English: attachments, attached; spiritual, spirituality; relation, relationships. */
const HINDI_ENDING = /(?<=..[^्])(ता|ते|ती)$|(?<=...)(ाओं|ाएं|ियों|ियां|ुओं|ों|ें|ो|े|ा)$/;
const ENGLISH_ENDING = /(?<=.{4})(ations?|ati(ng|ve)|ates?|ity|ly|y)$|(?<=.{3})(ships?|ings?|ness|ies|ed|es|(?<!s)s|e)$/;

/** A word (plain) without its ending, so that one form finds another. */
export const stem = (word) => word.replace(isHindi(word) ? HINDI_ENDING : ENGLISH_ENDING, '');

/* Words that say nothing of what is asked. They needn't be found, but a title that has them too
   comes first ("who am i"). */
const SMALL = `a an the of to in is are was do does did i im my me we our us you your he she they it its and or but for on
  with by as how what why when where which who be am can could should will would at from about have has had not no so if
  this that these there then than being get up out into
  deal handle stop overcome control manage rid help need want tell explain cant dont doesnt isnt wont im ive
  का की के को है हैं हूं हो था थे थी में से पर पे और या क्या कैसे कैसी कैसा क्यों क्यूं कब कहां कौन कि जो जब तो ही भी ने मैं हम तुम आप मेरा मेरी
  मेरे अपना अपनी अपने मुझे हमें यह ये वह वो इस उस एक ना न नहीं कर करें करे करना करूं होता होती मत हुआ हुई हुए रोकें रोके पाएं पायें
  ka ki ke ko hai hain hoon hun hu ho tha the thi mein se par pe aur ya kya kaise kaisi kyon kyun kyu kab kahan kaun jo
  jab to hi bhi ne main mai hum tum aap mera meri mere apna apni apne mujhe yeh ye woh wo is us ek na nahi nahin kar
  roken roke paye payen karen kare karna karu karun hota hoti hua hui hue`;
const small = new Set(SMALL.split(/\s+/).map(plain));
export const isSmall = (word) => small.has(word);

/** The words of a query that say what is asked for, plain, each once. */
export const askedIn = (query) => [...new Set(wordsOf(query).map(({ word }) => word))].filter((word) => !isSmall(word) && (word.length > 1 || isHindi(word)));
