/*
  The pages of a gallery's index (GalleryIndex), and the loose cluster each page's photos lie in:
  where each photo lies, from the photos' shapes alone, so it is worked out once and the browser
  only scales it.

  Pages: the photos are large, so only a few share the night at once: pages of three or four,
  as even as they can be (six are two of three, seven four and three, twenty five of four; five,
  which can't be, three and two), the fuller ones first, so the last page is never one photo
  left over. Four or fewer are one page.

  A page's cluster: two columns, the one nearer the index starting at the top and the other a
  step lower, so the cluster's top steps up toward the index beside it, as prints laid down
  loosely on a table do. Each photo goes into whichever column is shortest so far, so whatever
  the shapes, the columns end near one another and the cluster stays one gathered shape. Every
  photo is about the same size (the same area): a landscape as wide as a column can be (or,
  laid loose, a little narrower), a portrait narrower and taller, so no shape outweighs another
  and none is cropped. Each column is as wide as its widest photo and the two are gathered in
  the middle of the cluster; a photo narrower than its column leans toward the other, so the
  cluster's outer edges are the loose ones. One photo alone stands across the middle, held to a
  height a laptop's screen shows whole.
*/

// The most photos on a page: four large ones beside their four names
const MOST_ON_A_PAGE = 4;
// Between two photos, across and down, as a share of the cluster's width: a gap of night wide
// enough for the chosen photo's lamplight to show round it (geometry, by eye)
const GAP = 0.035;
// Where each column starts, below the cluster's top, as a share of a column's width, by how
// many columns there are: stepping up to the right, toward the index
const STEPS = { 1: [0], 2: [0.34, 0] };
const MOST_COLUMNS = 2;
// One photo alone is as tall as this at most, as a share of the cluster's width: across the
// cluster, a landscape stays a photo, not a poster, and a portrait stands within a laptop's
// screen, both beside their name
const ALONE_TALL = 0.6;

/**
 * How a page's photos are laid, by the shape that fills its column's width at the common size:
 * anything wider fills it too and stands lower; anything narrower is narrower by the square root
 * of the difference, so it is as large as a landscape, not a sliver.
 *   CLOSE: under the index (phones, tablets), every photo as large as the column allows: a
 *          landscape fills it (between 3:2 and 4:5, so neither looks the lesser)
 *   LOOSE: beside the index (laptops), every photo a little narrower than its column (a 3:2
 *          at seven eighths of it), so the cluster lies loose across its wider share of the
 *          width, each photo about twice the size of one in a cluster of a whole night's six
 */
export const CLOSE = 1.25;
export const LOOSE = 2;

/**
 * The pages: [{ from, to }] for each, the photos from `from` up to (not including) `to`.
 * count: how many photos (at least one)
 */
export function pagesOf(count) {
  const pages = Math.max(1, Math.ceil(count / MOST_ON_A_PAGE));
  const size = Math.floor(count / pages);
  const fuller = count % pages;
  let from = 0;
  return Array.from({ length: pages }, (_, p) => {
    const to = from + size + (p < fuller ? 1 : 0);
    const page = { from, to };
    from = to;
    return page;
  });
}

/**
 * Where each photo of a page's cluster lies.
 * shapes: each photo's width over its height, in order
 * full:   CLOSE or LOOSE (above)
 * Returns { height, places }: places[i] = { x, y, w } for photo i, its left edge and width as
 * shares of the cluster's width and its top as a multiple of it; `height` is the cluster's
 * height as a multiple of its width. A photo's height is its width over its shape.
 */
export function layCluster(shapes, full) {
  const columns = Math.max(1, Math.min(MOST_COLUMNS, shapes.length));
  const alone = columns === 1;
  const column = (1 - GAP * (columns - 1)) / columns;
  const ends = STEPS[columns].map((step) => step * column);
  const widths = Array(columns).fill(0);
  const laid = shapes.map((shape) => {
    // The shortest column so far; of two as short, the one nearer the index
    let c = 0;
    for (let j = 1; j < columns; j++) if (ends[j] <= ends[c]) c = j;
    const w = Math.min(column * Math.min(1, Math.sqrt(shape / full)), alone ? ALONE_TALL * shape : 1);
    const place = { c, y: ends[c], w };
    ends[c] += w / shape + GAP;
    widths[c] = Math.max(widths[c], w);
    return place;
  });
  // Each column as wide as its widest photo, the two a gap apart and gathered in the middle of
  // the cluster, so a column of portraits leaves no hole of night beside it; a photo narrower
  // than its column leans toward the other, so the cluster's outer edges are the loose ones
  const starts = [(1 - widths.reduce((sum, w) => sum + w, 0) - GAP * (columns - 1)) / 2];
  for (let c = 1; c < columns; c++) starts[c] = starts[c - 1] + widths[c - 1] + GAP;
  const places = laid.map(({ c, y, w }) => ({ x: starts[c] + (c < columns - 1 ? widths[c] - w : 0), y, w }));
  return { height: Math.max(...ends) - GAP, places };
}
