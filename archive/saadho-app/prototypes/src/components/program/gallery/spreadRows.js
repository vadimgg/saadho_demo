/*
  How the spread gallery (GallerySpread.jsx) lays its photos: into spreads, as a magazine's
  photo essay does, on a grid of twelve columns, decided from each photo's shape alone. Pure: it
  reads the photos and returns where each goes; gallery-spread.css draws it.

  The rules, few on purpose, taken in the editor's order:
    the opening   the first photo, on the right beside the head (which holds the first five
                  columns, gallery-spread.css), so the section opens as a magazine's spread does
    wide + upright (either order)
                  a pair: the wide one across seven columns, the upright one across four, a
                  column of paper between them, the upright one set a step lower, so the two
                  read as a spread rather than a row of a grid
    two uprights  a pair, five columns each, two columns apart, one a step lower: the higher
                  on the side away from where the spread before it leans
    two wides     the first stands alone across ten columns, on the side away from where the
                  spread before it leans; the second starts the next spread
  A spread leans to its wide photo, or to its higher upright one, and the next is set against
  it, so the page sways gently from side to side.
    a last one alone
                  a wide one stands alone as above; an upright one across five columns, its
                  caption beside it in the columns to its right, level with its foot
  On a phone the spreads give way to one column (`side`, below).
*/

/** A photo without a size is taken as a 3:2 landscape (the GalleryPhoto typedef) */
const UNSIZED = 3 / 2;

/** Narrower than this, a photo is a portrait; wider than WIDE, a landscape; between, nearly
    square, which the rules treat as upright, as a portrait */
const PORTRAIT = 0.9;
const WIDE = 1.2;

/** Where the opening photo stands, by its shape: on the right, from a column of paper after
    the head's five */
const OPENING = {
  landscape: { col: 6, span: 7 },
  upright: { col: 8, span: 5 },
};

/**
 * @typedef {object} SpreadItem  one photo's place
 * @property {number} index    its place in the photos
 * @property {number} ratio    its shape, width over height (aspect-ratio)
 * @property {'portrait' | 'square' | 'landscape'} shape
 * @property {number} col      the column it starts in, from 1
 * @property {number} span     how many columns it covers
 * @property {boolean} lower   set a step lower than the other of its pair
 * @property {number} [beside] its caption beside it, across this many columns to its right
 *   (a last upright photo alone, when it has a caption); otherwise its caption is under it
 * @property {'full' | 'start' | 'end'} side  on a phone: a wide one across the column, an
 *   upright one a little narrower, set against its left and right edges in turn, so the one
 *   column keeps a gentle rhythm
 *
 * @typedef {object} SpreadRow
 * @property {'opening' | 'pair' | 'wide' | 'alone'} kind
 * @property {SpreadItem[]} items  in the photos' order
 */

/** A photo's shape: its ratio and what the rules call it. */
export function shapeOf(photo) {
  const ratio = photo.width > 0 && photo.height > 0 ? photo.width / photo.height : UNSIZED;
  const shape = ratio < PORTRAIT ? 'portrait' : ratio > WIDE ? 'landscape' : 'square';
  return { ratio, shape };
}

/**
 * The photos laid into spreads, one row per spread, in order (see the rules above).
 * @param {{ width?: number, height?: number, caption?: string }[]} photos
 * @returns {SpreadRow[]}
 */
export function spreadRows(photos) {
  const wide = (it) => it.shape === 'landscape';
  let uprights = 0;
  const items = photos.map((photo, index) => {
    const item = { index, ...shapeOf(photo), captioned: Boolean(photo.caption) };
    return { ...item, side: wide(item) ? 'full' : uprights++ % 2 ? 'end' : 'start' };
  });
  const place = ({ captioned, ...item }, { col, span }, lower = false, beside) => ({
    ...item,
    col,
    span,
    lower,
    ...(beside && captioned && { beside }),
  });
  // A wide one alone, on the side away from where the spread before it leans
  const alone = (it, lean) => place(it, lean === 'right' ? { col: 1, span: 10 } : { col: 3, span: 10 });

  if (!items.length) return [];
  const [first] = items;
  const rows = [{ kind: 'opening', items: [place(first, OPENING[wide(first) ? 'landscape' : 'upright'])] }];
  // Where the last spread's weight lies: the opening photo's, on the right
  let lean = 'right';
  for (let i = 1; i < items.length; ) {
    const a = items[i];
    const b = items[i + 1];
    if (wide(a) && (!b || wide(b))) {
      rows.push({ kind: 'wide', items: [alone(a, lean)] });
      lean = lean === 'right' ? 'left' : 'right';
      i += 1;
    } else if (!b) {
      rows.push({ kind: 'alone', items: [place(a, { col: 3, span: 5 }, false, 3)] });
      i += 1;
    } else if (wide(a) || wide(b)) {
      // The upright one a step lower, whichever comes first; the pair leans to its wide one
      rows.push({
        kind: 'pair',
        items: wide(a)
          ? [place(a, { col: 1, span: 7 }), place(b, { col: 9, span: 4 }, true)]
          : [place(a, { col: 1, span: 4 }, true), place(b, { col: 6, span: 7 })],
      });
      lean = wide(a) ? 'left' : 'right';
      i += 2;
    } else {
      // Two uprights lean to the higher of them, set away from where the spread before leans,
      // so a run of them weaves down the page rather than standing in two columns
      const firstHigher = lean === 'right';
      rows.push({ kind: 'pair', items: [place(a, { col: 1, span: 5 }, !firstHigher), place(b, { col: 8, span: 5 }, firstHigher)] });
      lean = firstHigher ? 'left' : 'right';
      i += 2;
    }
  }
  return rows;
}
