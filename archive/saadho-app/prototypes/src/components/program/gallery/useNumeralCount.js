import { useEffect, useState } from 'react';
import { afterTransitions } from '../../../lib/motion.js';

/** A number as `places` digits ('03'), so the count keeps its width as it changes. */
const digitsOf = (n, places) => String(n).padStart(places, '0').split('');

/** Every digit standing still: one glyph to a place. */
const standing = (value, places) => ({ value, places, key: 0, cells: digitsOf(value, places).map((d) => [{ key: 0, d }]) });

/**
 * The numeral count's motion (NumeralCount): its digits rolling, and its brush rule painted
 * anew, as the number changes.
 *
 * Digits: each place is a cell of glyphs. When a place's digit changes, the glyph there rolls
 * out and the new one rolls in, the way the reader went (`dir`: on, they roll up; back,
 * down); a place whose digit stays (the tens between 03 and 04) keeps still. Glyphs rolled
 * out are dropped once every roll in the figure has ended, so quick presses roll through.
 * The rule: as the number changes it fades away, and once it has gone is painted on again
 * under the new one; first painted once `ready` (the gallery has arrived).
 *
 * digitsRef: the digits' element; ruleRef: the rule's (whose motion is waited for)
 * value:     the number shown (from 1); places: how many digits it is set in
 * dir:       which way the last move went (1 on, -1 back)
 * Returns {
 *   cells: one per place, its glyphs [{ key, d, fresh, leaving, roll }], the live one last:
 *          `fresh` glyphs came after the first drawing (they roll in), `leaving` ones roll out,
 *          `roll` the way they go (1 up, -1 down)
 *   drawn: whether the rule is painted on (Ornament's `drawn`)
 * }
 */
export function useNumeralCount(digitsRef, ruleRef, { value, places, dir, ready }) {
  const [figure, setFigure] = useState(() => standing(value, places));
  // Moved to a new number: the places that change roll, the way the reader went (set while
  // drawing, so the roll starts with the change)
  if (figure.places !== places) setFigure(standing(value, places));
  else if (figure.value !== value) {
    const next = digitsOf(value, places);
    let key = figure.key;
    const roll = dir || 1;
    const cells = figure.cells.map((glyphs, p) => {
      if (glyphs[glyphs.length - 1].d === next[p]) return glyphs;
      key += 1;
      return [...glyphs.map((g) => (g.leaving ? g : { ...g, leaving: true, roll })), { key, d: next[p], fresh: true, roll }];
    });
    setFigure({ value, places, key, cells });
  }

  // Rolled: the glyphs that rolled out are dropped, once every roll has ended
  const rolling = figure.cells.some((glyphs) => glyphs.length > 1);
  useEffect(() => {
    if (!rolling) return;
    let live = true;
    afterTransitions(digitsRef.current).then(() => {
      if (live) setFigure((had) => ({ ...had, cells: had.cells.map((glyphs) => glyphs.filter((g) => !g.leaving)) }));
    });
    return () => {
      live = false;
    };
  }, [figure, rolling, digitsRef]);

  // The rule is painted for one number: when it changes, it fades away, and once it has gone
  // (however many changes came meanwhile) it is painted again for the number now shown
  const [paintedFor, setPaintedFor] = useState(value);
  useEffect(() => {
    if (!ready || paintedFor === value) return;
    let live = true;
    afterTransitions(ruleRef.current).then(() => live && setPaintedFor(value));
    return () => {
      live = false;
    };
  }, [ready, value, paintedFor, ruleRef]);

  return { cells: figure.cells, drawn: ready && paintedFor === value };
}
