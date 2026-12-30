import { BrushSign } from '#components/articles/ink/BrushSign.jsx';
import { cx } from '#lib/cx.js';
import { BLOCK, ICON_SET } from '#components/icons/iconSet.js';
import { StampYouIcon } from '#components/icons/BrushIcons.jsx';
import { StampQuoteIcon } from '#components/icons/QuoteIcon.jsx';
import { StampDot } from '#components/icons/RowDot.jsx';
import { StampStepBead, StampStepFlame, StampStepThread } from '#components/icons/StepMark.jsx';
import { StampCircle } from '#components/icons/stamp/StampCircle.jsx';
import { shareSignOf } from '#components/icons/stamp/signs.jsx';
import './stamp-rust.css';

/*
  The Stamp, all in the logo's rust: nothing is the ink of the words round it. Every drawing of Stamp is taken as it is and given the rust to wear, so a change to
  Stamp reaches this set; what is written here is only what differs: Share, which is Bead's gold bead, two threads and two nodes, cut as stamps are, and the quotation mark, which is the articles' brush mark.
  A ground that gives its icons another clay (--icon-clay: a dark sky, a night sheet) still does, so rust never lies dark on dark.
*/
const RUST = 'var(--icon-clay, var(--clay-600))';

/** A drawing of strokes, in rust: what has no colour of its own takes the rust, what has keeps it (gold, paper, clay). */
const rusted = (drawing) => {
  const inRust = (art) => `<g style="color:${RUST}">${art}</g>`;
  return { ...drawing, art: typeof drawing.art === 'function' ? (isMoving) => inRust(drawing.art(isMoving)) : inRust(drawing.art) };
};

/** A sign that is a component (quotation marks, the account, a gallery's dots, the steps): it draws in the colour of its place, so it is given the rust to stand in. */
const rustedSign = (Sign) =>
  function RustSign(props) {
    return (
      <span style={{ display: 'contents', color: RUST }}>
        <Sign {...props} />
      </span>
    );
  };

/** The articles' own quotation mark (Saffron's): two touches of a full brush in clay, with a little gold, painted at once. The parent gives it its width. */
function BrushQuotation({ className }) {
  return (
    <span className={cx('rust-quotation', className)} aria-hidden="true">
      <BrushSign drawn isSolid className="rust-quotation__paint" />
    </span>
  );
}

// These have colours of their own: Stamp gives the first two theirs, and the brush mark is clay and gold as it is painted
const OWN_COLOUR = new Set(['playButton', 'shareSign', 'quotation']);


/** Stamp, whole: the site's drawings and its signs. */
const STAMP = {
  ...ICON_SET,
  playButton: Object.assign((props) => <StampCircle {...props} />, { onCard: true }),
  shareSign: shareSignOf(BLOCK, { isFull: true }),
  profile: StampYouIcon,
  stepBead: StampStepBead,
  stepFlame: StampStepFlame,
  stepThread: StampStepThread,
  rowDot: StampDot,
  quotation: StampQuoteIcon,
};

const drawings = Object.fromEntries(
  Object.entries({ ...STAMP, quotation: BrushQuotation }).map(([name, drawing]) => [name, OWN_COLOUR.has(name) ? drawing : typeof drawing === 'function' ? rustedSign(drawing) : rusted(drawing)]),
);

export default {
  name: 'stamp-rust',
  title: 'Stamp in rust',
  about: 'Stamp with every icon in the logo’s rust, Share as Bead draws it (a gold bead, two threads and two nodes, cut as stamps are), and the articles’ brush quotation mark. Look for any icon that is still dark.',
  drawings,
};
