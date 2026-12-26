/* Does a text hold English speech written in Devanagari? YouTube's own caption language can say
   "hi" for an English talk, and its captions then come out in Hindi letters ("द एंड इज ऑफ टू
   दिस"). The words of the page are Devanagari words: of those, how many are common English words
   written there, and how many are common Hindi ones? */

const ENGLISH = new Set(
  `द एंड इज ऑफ टू दिस यू वी दैट इट आर विद फॉर बट व्हाट कैन योर माय हैव विल इन ए ऑन ऐज एस ही शी देयर वेन
   सो इफ आई हाऊ व्हाई आर्ट नॉट हियर वी आर वेयर दे देम दैन इज़ थिंग लाइफ माइंड ईगो गॉड मेडिटेशन
   एनर्जी कॉन्शियसनेस अवेयरनेस बिकॉज़ बिकॉज एबाउट माइसेल्फ योरसेल्फ विच वुड कुड शुड जस्ट नाउ ओनली
   लाइक एवरी वन टाइम पीपल मोर मच वेरी`.split(/\s+/),
);
const HINDI = new Set(
  `है हैं के का की में और को से नहीं ये वो तो हम आप कि पर भी एक जो कर करना था थी थे हो होता होती यह इस उस जब तब
   लिए कोई क्या कैसे क्यों मैं तुम अपने अपना अपनी हमारे बहुत ही जी हूँ हूं रहा रही रहे`.split(/\s+/),
);
const DEVANAGARI_WORD = /[\u0900-\u097f]+/g;

/** { english, hindi, share }: counts of each kind of common word, and english / (english + hindi),
    or null where too few of either were met to say. */
export function englishInHindiLetters(text) {
  let english = 0;
  let hindi = 0;
  for (const word of text.match(DEVANAGARI_WORD) ?? []) {
    if (ENGLISH.has(word)) english++;
    else if (HINDI.has(word)) hindi++;
  }
  const seen = english + hindi;
  return { english, hindi, share: seen >= 20 ? english / seen : null };
}

/** Above this share, the words are English written in Hindi letters. */
export const ENGLISH_SHARE = 0.5;

const DEVANAGARI_LETTER = /[\u0900-\u097f]/g;

/** How many lines of an English transcript are mostly Devanagari. A few can be a Hindi sentence said
    within the talk; a good many are English speech the machine wrote in Hindi letters. */
export function hindiLettersLines(lines) {
  return lines.filter((line) => (line.match(DEVANAGARI_LETTER) ?? []).length > line.length * 0.3).length;
}

/** English lines in Hindi letters, beyond which an English transcript is not worth showing. */
export const HINDI_LETTERS_LINES = 2;
