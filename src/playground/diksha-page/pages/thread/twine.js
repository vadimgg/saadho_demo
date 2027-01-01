import picture from './twine.webp?url';

/*
  The thread as it is drawn: a flat length of it (twine.webp, painted by paint/twine.py) is laid along a way in small pieces, so that it bends with it.
  A canvas, for it is laid once, a few pieces at a time, and then lies there.

  way(i): its pieces one after another, { x, y, a, u, step, long, thick, dim, lift, rim, shows }: where; which way it goes; how far along the thread, and how much
  of it this piece is; how long it is drawn (shorter where it turns away from us); how thick (1); how much it is in the shade (0-1); how high it stands over the
  bark (px); how much it faces us (0 at the tree's edge); whether one sees it at all.
*/

// Of the picture: px of it to one breadth of the thread, how many breadths long it is and how high a row of it stands
const BREADTH = 52;
const LENGTH = 64;
const ROW = 78;

let loading = null;

/** The picture of it, fetched once for the page. */
const fetchTwine = () => {
  loading ??= new Promise((done, failed) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = failed;
    img.src = picture;
  });
  return loading;
};

// How many shades of it are kept ready, from the light into the shade
const SHADES = 16;
// Pieces that are drawn as one: their shadow first, all of it, and then they themselves
const TOGETHER = 36;
// Its shadow: how broad, in breadths of the thread, and how dark, one over another, so that it has no edge
const SHADOW = [[1.75, 0.04], [1.55, 0.05], [1.36, 0.06], [1.18, 0.07], [1.02, 0.08], [0.88, 0.1]];

/** The thread in so many shades, one row under another: the picture has the first and the last. */
function makeShades(img) {
  const sheet = document.createElement('canvas');
  sheet.width = img.width;
  sheet.height = ROW * SHADES;
  const ctx = sheet.getContext('2d');
  for (let i = 0; i < SHADES; i++) {
    ctx.globalAlpha = 1;
    ctx.drawImage(img, 0, 0, img.width, ROW, 0, i * ROW, img.width, ROW);
    ctx.globalAlpha = i / (SHADES - 1);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.drawImage(img, 0, ROW, img.width, ROW, 0, i * ROW, img.width, ROW);
    ctx.globalCompositeOperation = 'source-over';
  }
  return sheet;
}

/** A thread of the given breadth, in px: `lay(ctx, way, from, to)` draws the pieces from one to the other, so many together (all of
    them, where it doesn't come to lie over itself), `fray` its loose end. */
export async function makeTwine(breadth) {
  const shades = makeShades(await fetchTwine());
  const high = (breadth * ROW) / BREADTH;

  /** The light comes from the right, a little from above: the higher it stands, the further off its shadow falls, and the softer. */
  function shade(ctx, pieces) {
    const lines = [];
    let line = null;
    pieces.forEach((p) => {
      if (!p.shows || p.rim < 1) {
        line = null;
        return;
      }
      const far = breadth * 0.14 + p.lift * 0.75;
      const at = [p.x - far * 0.45, p.y + far];
      if (line) line.push(at);
      else lines.push((line = [at]));
    });
    if (!lines.length) return;
    const lift = pieces.at(-1).lift;
    ctx.lineJoin = 'round';
    SHADOW.forEach(([wide, dark]) => {
      ctx.lineWidth = breadth * wide + lift * 0.5;
      ctx.strokeStyle = `rgb(62 30 16 / ${dark / (1 + lift * 0.1)})`;
      lines.forEach((points) => {
        ctx.beginPath();
        points.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.stroke();
      });
    });
  }

  function put(ctx, back, { x, y, a, u, long, dim, shows, step, thick }) {
    if (!shows) return;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    ctx.setTransform(back.a * cos, back.a * sin, -back.a * sin, back.a * cos, back.a * x + back.e, back.a * y + back.f);
    const px = ((((u / breadth) % LENGTH) + LENGTH) % LENGTH) * BREADTH;
    const wide = Math.min((step / breadth) * BREADTH * 1.3, LENGTH * BREADTH - px);
    const h = high * thick;
    ctx.drawImage(shades, px, Math.round(dim * (SHADES - 1)) * ROW + 1, wide, ROW - 2, -0.2, -h / 2, long * 1.3 + 0.2, h);
  }

  function lay(ctx, way, from, to, together = TOGETHER) {
    const back = ctx.getTransform();
    for (let i = Math.max(0, from); i < to; i += together) {
      const end = Math.min(to, i + together);
      const pieces = [];
      for (let n = i; n <= end; n++) pieces.push(way(n));
      shade(ctx, pieces);
      pieces.pop();
      // A few of those before once more: the shadow fell on their ends
      for (let n = Math.max(0, i - 5); n < i; n++) put(ctx, back, way(n));
      pieces.forEach((p) => put(ctx, back, p));
      ctx.setTransform(back);
    }
  }

  /** Its loose end: the strands come apart. At the tree's edge one sees it from its end, and so nearly nothing of it. */
  function fray(ctx, { x, y, a, dim, shows, thick }) {
    if (!shows || thick < 0.5) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.scale(0.72 * thick, 0.9 * thick);
    ctx.lineCap = 'round';
    STRANDS.forEach(([at, long, bend, colour]) => {
      ctx.lineWidth = breadth * 0.13;
      ctx.strokeStyle = `color-mix(in srgb, ${colour}, rgb(76 15 16) ${Math.round(dim * 70)}%)`;
      ctx.beginPath();
      ctx.moveTo(-breadth * 0.25, at * breadth);
      ctx.quadraticCurveTo(long * breadth * 0.5, at * breadth, long * breadth, (at + bend) * breadth);
      ctx.stroke();
    });
    ctx.restore();
  }

  return { breadth, lay, fray };
}

// Each strand of the loose end: where across it, how long, how far it bends out, and its dye, as the picture has it
const RED = 'rgb(206 38 27)';
const DEEP = 'rgb(160 26 21)';
const GOLD = 'rgb(238 184 52)';
const STRANDS = [
  [-0.36, 0.7, -0.34, DEEP], [0.34, 0.62, 0.3, DEEP], [-0.24, 1.05, -0.2, RED], [0.22, 0.95, 0.24, RED],
  [-0.1, 0.8, 0.02, GOLD], [0.1, 1.15, 0.1, RED], [0, 0.9, -0.08, RED],
];
