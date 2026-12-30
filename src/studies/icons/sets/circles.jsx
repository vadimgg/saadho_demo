import { OpenCircle } from '#components/talks/OpenCircle.jsx';
import { reedStroke } from './nib.js';

/*
  The theater's play button in the hand of a set: the open circle (components/talks/OpenCircle.jsx) with other strokes, so that it opens, turns, waits and
  tells the time as that does. A square of 100; the bead stands at 78 17.
*/

const markup = (art) => <g dangerouslySetInnerHTML={{ __html: art }} />;
const drawnAs = (drawn) => function Circle(props) {
  return <OpenCircle {...props} drawn={drawn} />;
};

const lined = (width) => (d) => <path d={d} fill="none" stroke="var(--drawn)" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />;
const ringOf = (d, width) => <path d={d} fill="none" stroke="var(--line)" strokeWidth={width} strokeLinecap="round" />;

const pen = lined(3.4);
export const PenCircle = drawnAs({
  strokes: ringOf('M70 11.8C48 1.4 19 10 9.6 33.6C.6 57 12 82.4 35.4 90.8C58.6 99 83 87.6 91 64.6C96 50 93.4 34 84 22.6', 2.4),
  bead: <circle cx="78" cy="17" r="3.4" fill="var(--drawn)" />,
  play: pen('M41 34.4Q54.6 41 65.8 49.8Q54 58.8 40.9 65.8Q39.8 50 41 34.4Z'),
  left: pen('M41.4 34.6Q40.7 50 41.5 65.6'),
  right: pen('M58.8 34.5Q59.4 50 58.7 65.5'),
  stop: pen('M37.6 37.8Q50 36.8 62.4 37.7Q63.2 50 62.4 62.3Q50 63.2 37.7 62.3Q36.8 50 37.6 37.8Z'),
});

const thread = lined(4);
export const BeadCircle = drawnAs({
  strokes: ringOf('M68.4 10.6A43.4 43.4 0 1 0 86.2 26.4', 2.8),
  bead: <circle cx="78" cy="17" r="6" fill="var(--pigment-gold)" />,
  play: thread('M41 34.4V65.6L67 50Z'),
  left: thread('M41.4 34.6V65.4'),
  right: thread('M58.6 34.6V65.4'),
  stop: thread('M37.6 37.6H62.4V62.4H37.6Z'),
});

const reed = (d) => markup(reedStroke(d, { nib: 2.7, least: 2.3, fill: 'var(--drawn)' }));
export const ReedCircle = drawnAs({
  strokes: markup(reedStroke('M68 10.6C46 1.6 19.6 10.6 10 33.4C.8 56.6 12.6 82 35.4 90.4C58.4 98.6 82.6 87.4 90.6 64.6C95.6 50.4 93.6 36.6 86.4 26', { nib: 2.6, least: 1.4, fill: 'var(--line)' })),
  bead: markup(reedStroke('M75.4 14L80.6 20', { nib: 4, least: 1, fill: 'var(--clay-500)' })),
  play: reed('M41 34L67 50L41.4 66Z'),
  left: reed('M41.6 34.4Q41 50 41.8 65.6'),
  right: reed('M58.6 34.4Q59.2 50 58.4 65.6'),
  stop: reed('M37.6 38L62.4 37.6L62.2 62.2L37.8 62.6Z'),
});
