/* Where a line may break. The words are words.js's; only the spaces between them are chosen here. */

/** Words that stay on one line. */
export const together = (text) => text.replaceAll(' ', '\u00a0');

/**
 * A sentence in the phrases one says it in, each a line. `at` has a list for every phrase: the words it holds, by the pieces it may be broken into on a
 * narrow screen ([3, 4, 2]: after its third word and after its seventh, nowhere else). A phrase that says 'free' breaks as it likes, and is
 * the words up to and with the next comma; the last holds what is left.
 */
export function phrasesOf(text, at) {
  const words = text.split(' ');
  return at.map((pieces, i) => {
    if (i === at.length - 1 && pieces === 'free') return words.splice(0).join(' ');
    if (pieces === 'free') return words.splice(0, words.findIndex((word) => word.endsWith(',')) + 1).join(' ');
    return pieces.map((many) => words.splice(0, many).join('\u00a0')).join(' ');
  });
}
