import { join } from 'node:path';
import { now } from './form.js';
import { Refused, textOf, writingIn } from './writing.js';

/*
  What the owner pressed on the versions of a whole page (src/playground/tools/ratings.js), in one file, tasks/ratings.json:
    { "diksha-page/ridge-remains": { "is": "good", "when": "2027-01-02 14:40", "isHeard": true } }
  is: good, not or archive; '' is one that was taken back after an agent had heard of it.  isHeard: an agent has taken it up (board/card-file.js, heard).
  Only the page sets one: it is the owner's word.
*/

const FILE = 'ratings.json';
const ALL = ['good', 'not', 'archive'];
const VERSION = /^[\p{L}\p{N}_-]+\/[^/\p{Cc}\p{Zl}\p{Zp}]{1,120}$/u;

/** { ratings, wrong? } */
function read(text) {
  if (!text.trim()) return { ratings: {} };
  try {
    const ratings = JSON.parse(text);
    if (ratings && typeof ratings === 'object' && Object.values(ratings).every((one) => [...ALL, ''].includes(one?.is))) return { ratings };
  } catch {
    // Said below
  }
  return { ratings: {}, wrong: `The file of your ratings, tasks/${FILE}, has a mistake in it. Nothing can be kept until that is put right.` };
}

export function ratingsIn(folder) {
  const path = join(folder, FILE);
  const { alone, rewrite } = writingIn(folder);

  const change = (how) => alone(() => rewrite(path, (text) => {
    const { ratings, wrong } = read(text);
    if (wrong) throw new Refused(wrong, 409);
    return `${JSON.stringify(how(ratings), null, 2)}\n`;
  }));

  return {
    /** For the page: { ratings: { 'piece/version': 'good' }, wrong? } */
    all() {
      const { ratings, wrong } = read(textOf(path));
      return { ratings: Object.fromEntries(Object.entries(ratings).filter(([, { is }]) => is).map(([id, { is }]) => [id, is])), ...(wrong && { wrong }) };
    },
    /** { on: 'piece/version', is }; is null: taken back */
    rate({ on, is }) {
      if (typeof on !== 'string' || !VERSION.test(on)) throw new Refused('There is no such version.');
      if (is !== null && !ALL.includes(is)) throw new Refused('It can be good, not, or archive.');
      change((ratings) => {
        const { [on]: was, ...others } = ratings;
        if ((was?.is ?? '') === (is ?? '')) return ratings;
        if (is) return { ...others, [on]: { is, when: now() } };
        return was.isHeard ? { ...others, [on]: { is: '', when: now() } } : others;
      });
    },
    /** For the command: those no agent has taken up yet, [{ id, is, when }]. */
    news: () => Object.entries(read(textOf(path)).ratings).filter(([, { isHeard }]) => !isHeard).map(([id, one]) => ({ id, ...one })),
    /** They are taken up. What was taken back is gone then. */
    hear: () => change((ratings) => Object.fromEntries(Object.entries(ratings).filter(([, { is }]) => is).map(([id, one]) => [id, { ...one, isHeard: true }]))),
  };
}
