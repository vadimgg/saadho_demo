import { cx } from '#lib/cx.js';
import { BrandIcon } from '#components/icons/BrandIcon.jsx';
import { addDrawings, Ornament } from '#components/icons/Ornament.jsx';
import { DrawnDot } from '#components/icons/RowDot.jsx';
import './share-ground.css';

/*
  The signs that are components on the site (components/icons/iconSet.js, SIGNS), in the hand of a set: each takes strokes as SVG, and does with
  them what the site's own does with its.
*/

const Art = ({ art, ...rest }) => <svg aria-hidden="true" focusable="false" {...rest} dangerouslySetInnerHTML={{ __html: art }} />;

/** art: one of the two marks, in the left of a box of 32 × 24. */
export const quotationOf = (art) =>
  function Quotation({ className }) {
    return <Art className={className} viewBox="0 0 32 24" fill="currentColor" art={`<g>${art}</g><g transform="translate(17.4 0)">${art}</g>`} />;
  };

/**
 * On a square of 28. head, body: their strokes; face, chest: what is within them, which the ink soaks into (avatar.css);  ink: its colour.
 */
export const profileOf = ({ head, body, face, chest, ink = 'currentColor' }) => {
  const part = (name, within, strokes) => `<g class="i-${name}">${strokes}<path class="i-fill" fill="${ink}" d="${within}"/><path class="i-soak" fill="${ink}" d="${within}"/></g>`;
  const art = part('head', face, head) + part('body', chest, body);
  return function Profile({ className }) {
    return <Art className={cx('icon-you', className)} viewBox="0 0 28 28" art={art} />;
  };
};

/** The ground a brand's own mark lies on, which keeps its true shape and moves as ever.  ground: on a square of 32;  isFull: it is dark, and the mark light */
export const shareSignOf = (ground, { isFull } = {}) =>
  function ShareSign({ name }) {
    return (
      <span className={cx('share-ground', isFull && 'share-ground--full')}>
        <Art viewBox="0 0 32 32" fill="currentColor" className="share-ground__paint" art={ground} />
        <BrandIcon name={name} />
      </span>
    );
  };

/** bead: on a square of 8;  flame: 10 × 14;  thread: 120 × 10, drawn out as long as its way is, so it is a filled shape and no line. */
export const stepsOf = (set, { bead, flame, thread }) => {
  const [beadName, flameName, threadName] = ['bead', 'flame', 'thread'].map((name) => `${set}-${name}`);
  addDrawings({
    [beadName]: `<svg viewBox="0 0 8 8" data-draw="dab">${bead}</svg>`,
    [flameName]: `<svg viewBox="0 0 10 14" data-draw="dab">${flame}</svg>`,
    [threadName]: `<svg viewBox="0 0 120 10" data-draw="start">${thread}</svg>`,
  });
  const as = (name) => function StepMark(props) {
    return <Ornament {...props} name={name} />;
  };
  return { stepBead: as(beadName), stepFlame: as(flameName), stepThread: as(threadName) };
};

/** ring: on a square of 32, seen at 10px;  stroke: 36 × 16, seen at 18 × 8. */
export const rowDotOf = ({ ring, stroke }) => {
  const markup = (art) => <g dangerouslySetInnerHTML={{ __html: art }} />;
  const drawn = { ring: { box: '0 0 32 32', width: 10, height: 10, art: markup(ring) }, stroke: { box: '0 0 36 16', width: 18, height: 8, art: markup(stroke) } };
  return function Dot(props) {
    return <DrawnDot {...props} drawn={drawn} />;
  };
};
