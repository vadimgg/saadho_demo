import { englishInHindiLetters, ENGLISH_SHARE } from '../../src/lib/talks/scriptShare.js';
import { readCaptions, firstThere } from './captions.js';

/* The language spoken in a talk. YouTube's own word for it is wrong for English talks that its
   captions wrote in Hindi letters, so it comes last: what the title says, then what the words
   of the captions say, then YouTube, then the letters of the title. */

const DEVANAGARI = /[\u0900-\u097f]/;

/** 'hi' or 'en' from YouTube's code ("en-US", "hi"), or null. */
export const fromCode = (code) => (/^hi/i.test(code ?? '') ? 'hi' : /^en/i.test(code ?? '') ? 'en' : null);

/** What a title says outright: "(Hindi)", "| English", "Meditation in Hindi". */
export function fromTitle(title) {
  const hindi = /\bhindi\b/i.test(title);
  const english = /\benglish\b/i.test(title);
  return hindi === english ? null : hindi ? 'hi' : 'en';
}

/** How English the captions are, in Hindi letters (src/lib/talks/scriptShare.js): a share, or null. */
export function captionShare(id, captionsDir) {
  if (!captionsDir) return null;
  const file = firstThere([`${captionsDir}/${id}.hi-orig.json3`, `${captionsDir}/${id}.hi.json3`]);
  return file ? englishInHindiLetters(readCaptions(file).map((l) => l.text).join(' ')).share : null;
}

/**
 * { language, how, note? } for a talk: `how` says what decided it ("title", "captions", "youtube",
 * "guess"), and `note` what disagreed with what.
 */
export function languageOf({ title, youtube, share }) {
  const said = fromTitle(title);
  const code = fromCode(youtube);
  const guess = DEVANAGARI.test(title) ? 'hi' : 'en';
  const notes = [];
  if (share !== null && share > ENGLISH_SHARE) {
    if (code === 'hi') notes.push('YouTube says Hindi, the words of its captions are English written in Hindi letters');
    return { language: 'en', how: said === 'en' ? 'title' : 'captions', note: notes[0] };
  }
  if (said) {
    if (code && code !== said) notes.push(`the title says ${said === 'hi' ? 'Hindi' : 'English'}, YouTube says ${code === 'hi' ? 'Hindi' : 'English'}`);
    return { language: said, how: 'title', note: notes[0] };
  }
  if (code) {
    if (code !== guess) notes.push(`the title is written ${guess === 'hi' ? 'in Hindi letters' : 'in English letters'}, YouTube says ${code === 'hi' ? 'Hindi' : 'English'}`);
    return { language: code, how: 'youtube', note: notes[0] };
  }
  return { language: guess, how: 'guess' };
}
