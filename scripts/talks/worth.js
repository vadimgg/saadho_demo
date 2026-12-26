import { readFileSync } from 'node:fs';
import { lineWords } from '#lib/talks/transcript.js';
import { ENGLISH_SHARE, HINDI_LETTERS_LINES, englishInHindiLetters, hindiLettersLines } from '#lib/talks/scriptShare.js';

/* Whether a machine's captions are worth showing. YouTube writes captions for every film, and for
   some they are nonsense: English speech in Hindi letters ("द एंड इज ऑफ टू दिस"), or Hindi it did
   not understand. Two measures, found by reading the captions each flags and those it doesn't
   (the numbers are in scripts/talks/README.md):

   1. English written in Hindi letters: the Devanagari words that are common English ones
      outnumber the common Hindi ones (scriptShare.js), or an English transcript has more than a
      couple of lines that are mostly Devanagari.
   2. YouTube's own confidence in its words, which it gives for some films: the mean is under 0.66.
      Of 109 films that have it, the means fall into two groups with nothing between 0.65 and 0.68.

   For a film with no confidence there is no measure that tells nonsense Hindi from Hindi with
   many rare words (tried: how many words no other film's captions have; it flagged two that read
   well). Those stay raw, whatever they are like. */

export const LOWEST_CONFIDENCE = 0.66;

/** The mean of YouTube's confidence (0 to 1) in the words of a json3 file, or null where it gives none. */
export function confidenceOf(path) {
  const marks = (JSON.parse(readFileSync(path, 'utf8')).events ?? [])
    .flatMap((e) => (e.segs ?? []).filter((s) => s.utf8?.trim() && s.acAsrConf !== undefined).map((s) => s.acAsrConf))
    .filter((c) => c !== undefined);
  const mean = marks.reduce((a, b) => a + b, 0) / (marks.length || 1);
  // 0 for every word is YouTube saying nothing
  return mean > 0 ? mean / 255 : null;
}

/**
 * Why captions are not worth showing, in words for the file's `note`, or null if they are.
 * lines: ["m:ss words"] already made; language: the file's; confidence: from confidenceOf (or null).
 */
export function whyNot({ lines, language, confidence }) {
  const words = lines.map(lineWords);
  const nobody = (share) => `YouTube wrote this English speech in Hindi letters (${Math.round(share * 100)}% of the Hindi-letter words are common English ones). Nobody can read it.`;
  const { share } = englishInHindiLetters(words.join(' '));
  if (language === 'en') {
    const wrong = hindiLettersLines(words);
    if (wrong > HINDI_LETTERS_LINES) return wrong >= lines.length * 0.8 && share !== null ? nobody(share) : `${wrong} of its ${lines.length} lines are English written in Hindi letters.`;
  }
  if (share !== null && share > ENGLISH_SHARE) return nobody(share);
  if (confidence !== null && confidence < LOWEST_CONFIDENCE) {
    return `YouTube is unsure of its own words (${Math.round(confidence * 100)}% sure on average), and they come out as nonsense.`;
  }
  return null;
}
