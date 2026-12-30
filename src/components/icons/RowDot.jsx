import { cx } from '#lib/cx.js';
import { withIconDesign } from './iconDesign.jsx';
import './row-dot.css';

/** The site's own strokes: each { box, width, height, art }, the size in px. */
const BRUSHED = {
  ring: {
    box: '0 0 32 32',
    width: 10,
    height: 10,
    art: (
      <>
        <path d="M16 2C-2 2 -2 30 16 30C35 30 35 3 17 3L22 6ZM15 8C26 6 27 24 16 24C6 25 5 9 15 8Z" />
        <path d="M3 19Q6 28 17 28Q5 32 3 19Z" fill="var(--ochre)" />
      </>
    ),
  },
  stroke: {
    box: '0 0 36 16',
    width: 18,
    height: 8,
    art: (
      <>
        <path d="M9 1Q16 0 30 1L27 2C39 0 38 15 28 15L9 16L13 15C-3 17 -3 1 9 1Z" />
        <path d="M2 7Q2 1 16 2L10 3Q5 3 2 7ZM21 14Q32 14 34 9Q33 15 21 14Z" fill="var(--ochre)" opacity=".7" />
      </>
    ),
  },
};

const Drawing = ({ of: { box, width, height, art }, className }) => (
  <svg className={className} viewBox={box} width={width} height={height} fill="currentColor">{art}</svg>
);

/** drawn: the two drawings, where another hand draws them (studies/icons/sets/): as BRUSHED has them. */
export const DrawnDot = ({ active, drawn = BRUSHED }) => (
  <span className={cx('row-dot', active && 'is-active')} aria-hidden="true">
    <Drawing of={drawn.ring} className="row-dot__ring" />
    <Drawing of={drawn.stroke} className="row-dot__stroke" />
  </span>
);

const STAMPED = {
  ring: {
    ...BRUSHED.ring,
    art: <path opacity=".5" d="M16.2 5C23 4.8 27.2 9.6 27 16.2C26.8 23 22.4 27.2 15.8 27C9 26.8 4.8 22.4 5 15.8C5.2 9.2 9.4 5.2 16.2 5Z" />,
  },
  stroke: {
    ...BRUSHED.stroke,
    art: (
      <>
        <path d="M6.4 1.6Q18 .8 29.6 1.6C34 2 35.6 4.6 35.4 8C35.2 11.6 33.8 14 29.6 14.4Q18 15.2 6.4 14.4C2 14 .4 11.4 .6 8C.8 4.4 2.2 2 6.4 1.6Z" />
        <path fill="var(--pigment-gold)" opacity=".85" d="M2.6 7.4Q3.2 3.4 8 3Q16 2.4 24 3Q12 3.6 7 4.4Q4 5 2.6 7.4Z" />
      </>
    ),
  },
};

export const StampDot = (props) => <DrawnDot {...props} drawn={STAMPED} />;

/**
 * One of a row that is leafed through, in the middle of whatever holds it: a ring of the brush, and while it is on show (`active`) a short stroke.
 * Those of neighbours on show stay apart.
 */
export const RowDot = withIconDesign(StampDot, 'rowDot');
