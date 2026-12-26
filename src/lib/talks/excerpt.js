/* A text cut to what was found in it, in pieces to draw: the words found are marked. */

/** How much stands before the first word found, when the text begins earlier. */
const BEFORE = 36;
/** Fewer than this aren't worth leaving out. */
const FEW = 12;

/**
 * marks: where the words found stand, [[from, to], …] (search.js, said.js);  most: letters at the most,
 * about, since a word is never cut
 * Returns [{ text, marked }], with "…" where something was left out.
 */
export function excerpt(text, marks = [], most = Infinity) {
  const inOrder = [...marks].sort((a, b) => a[0] - b[0]);
  const [first, firstEnds] = inOrder[0] ?? [0, 0];
  let from = 0;
  let to = text.length;
  if (to > most + FEW) {
    // Not so near the end that there is room left over
    const early = Math.max(0, Math.min(first - BEFORE, to - most));
    if (early) from = Math.min(first, text.indexOf(' ', early) + 1);
    if (from + most + FEW < to) to = Math.max(firstEnds, text.lastIndexOf(' ', from + most));
  }
  const pieces = [];
  let at = from;
  for (const [start, end] of inOrder) {
    if (start < at || end > to) continue;
    if (start > at) pieces.push({ text: text.slice(at, start), marked: false });
    pieces.push({ text: text.slice(start, end), marked: true });
    at = end;
  }
  if (at < to) pieces.push({ text: text.slice(at, to), marked: false });
  if (from) pieces.unshift({ text: '… ', marked: false });
  if (to < text.length) pieces.push({ text: ' …', marked: false });
  return pieces;
}
