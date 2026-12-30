import * as brush from '#components/icons/brushDrawings.js';
import { CLAY, group, laid } from '#components/icons/strokes.js';
import { ReedCircle } from './circles.jsx';
import { across, answer, like, networksBy, paint, playOf, slide, whenOn } from '#components/icons/stamp/hands.js';
import { reedHairs, reedStroke } from './nib.js';
import { profileOf, quotationOf, rowDotOf, shareSignOf, stepsOf } from '#components/icons/stamp/signs.jsx';

const reed = (d, name) => reedStroke(d, { name });
const fine = (d, name) => reedStroke(d, { name, nib: 0.95, least: 0.8 });
/** A sign that lies in a ring: drawn smaller there, so that its line is as strong as the ring's. */
const small = (d, name) => reedStroke(d, { name, nib: 1.25, least: 1.7 });
/** The dot a reed leaves where it is set down. */
const point = (x, y, name, size = 1, fill) => reedStroke(`M${x - 0.9 * size} ${y - size}L${x + 0.9 * size} ${y + size}`, { name, nib: 1.5 * size, least: 0.8, fill });

const RING = fine('M16.2 1.6C24.6 1.4 30.6 7.8 30.4 16C30.2 24.4 24 30.6 15.8 30.4C7.4 30.2 1.4 24 1.6 15.8C1.8 7.6 8 1.8 16.2 1.6Z');
const RIBBON = 'M8.2 4.6Q16 3.6 23.8 4.4L23.6 27.8L16 21.6L8.4 28Z';
const TRACK = 'M9.4 8.6L22.6 8.6C32.2 8.8 32.2 23.4 22.6 23.6L9.4 23.6C-.2 23.4 -.2 8.8 9.4 8.6Z';

const question = (draw, size) =>
  draw('M16 3.8C24 3.6 28.8 8.4 28.6 14.6C28.4 21.4 22.6 25.4 15.6 25L11.4 24.4L4.8 28L6.8 21.8C-.2 15 5.4 4 16 3.8Z') +
  draw('M12.2 11.4C12.8 7.8 19.8 7.8 19.6 11.6C19.5 14 16 14 16.2 17', 'hook') +
  point(16.2, 20.8, 'dot', size, CLAY);

/** Written, with the broad nib of a reed. */
export default {
  name: 'reed',
  title: 'Reed',
  about: 'Written with a broad reed pen, like Devanagari: thick one way and thin the other. Look at the arrows and the cross, where a line changes.',
  drawings: {
    forward: like(brush.arrow, reed('M2 17.6C8 14.4 17 15.4 28.4 15.8', 'shaft') + group('head', reed('M19.4 7.6Q23.4 13.2 29.2 16Q23.6 18.8 20 24.6'))),
    step: like(brush.steps, group('front', reed('M11 6.4Q15.4 12.4 22 16.1Q15.6 19.6 11.4 25.8'))),
    down: like(brush.chevron, group('fold', reed('M4.4 10.6Q11 14.8 16 22Q20.6 14.6 27.6 10.2'))),
    exit: like(brush.door, group('door', reed('M15.4 4.4L4.8 4.8L5 27.4L15.6 27')) + group('leave', reed('M11 16.8Q19 15 28 16') + reed('M20.8 8.8Q24 13.6 28.8 16Q24.4 18.4 21.2 23.2'))),

    search: like(brush.lens, group('glass', reed('M13.4 4C19.6 3.8 23.4 8.2 23.2 13.6C23 19.2 18.6 23 13.2 22.8C7.6 22.6 3.8 18.6 4 13.2C4.2 7.8 8.2 4.2 13.4 4Z') + reed('M20.4 20.4Q25 23.6 28.4 28.8'))),
    narrow: like(brush.lines, reed('M3 11Q16 8.8 29 10.2') + reed('M3 22.6Q16 20.4 29 21.8') + point(20.6, 10.2, 'near', 2.2) + point(11.2, 21.8, 'far', 2.2), slide(4)),
    close: like(brush.cross, reed('M5.6 6Q15.2 14 26.6 26.6', 'left') + reed('M26.8 5.2Q17 14.4 5.2 27', 'right')),

    play: like(brush.sail, playOf(reed('M9 4.4L27.6 16L9.2 27.6Z'), reed('M10.6 5.4Q10.2 16 10.8 26.6', 'first'), reed('M21.4 5.4Q21.8 16 21.2 26.6', 'last'))),
    again: like(brush.round, group('turn', reed('M26.6 18.4C25.2 24.6 19.8 28 14 26.8C7.8 25.4 4 19.6 5.2 13.6C6.6 7.4 12.4 3.8 18.4 5.2C22 6 24.8 8.2 26.4 11.6') + reed('M27.4 4.6L26.6 12.2L19 12'))),
    theater: like(brush.wideScreen, group('frame', reed('M3.4 7.4L28.8 7L28.6 24.8L3.2 25.2Z')) + group('triangle', reedStroke('M13.4 12.4L19.4 16L13.6 19.8Z', { nib: 0.9, least: 1.4 }))),

    save: like(brush.ribbon, paint(RIBBON) + reed(RIBBON)),
    share: like(brush.bowl, group('cup', reed('M3.4 15.4C5 28.6 27.2 28.8 28.8 15')) + group('lift', reed('M16.2 20.4Q15.7 12.6 16 5.4') + reed('M9 11.2L16 4L22.8 10.8'))),
    link: like(brush.chain, reed('M17.8 13.8C16 11.8 13.2 11.8 11.2 13.8L6 19C.8 24.8 8 31 13.4 25.8L16 23.2', 'lower') + reed('M14.2 18.2C16 20.2 18.8 20.2 20.8 18.2L26 13C31.2 7.2 24 1 18.6 6.2L16 8.8', 'upper')),
    tick: like(brush.check, reed('M4.4 16.4Q9.6 19.6 12.6 25.4Q18 14 27.8 6.6')),

    switch: like(brush.beadAcross, whenOn(`<path d="${TRACK}" fill="currentColor" opacity=".2"/>`) + reedStroke(TRACK, { nib: 1.1, least: 1.2 }) + across(point(9.6, 16, undefined, 2.7), 12.8)),

    question: like(brush.dialogue, question((d, name) => reedStroke(d, { name, nib: 1.05, least: 1.35 }), 1.15)),
    invitation: like(brush.dialogue, question(fine, 1)),
    time: like(brush.clock, reed('M16.2 4C23.2 3.8 28.2 9.2 28 16C27.8 22.8 22.6 28.2 15.8 28C9 27.8 3.8 22.8 4 15.8C4.2 9 9.4 4.2 16.2 4Z') + reed('M16 9Q15.8 12.6 16 16.6', 'long') + reed('M16 16.6L21.6 19', 'short')),
    picture: like(brush.picture, reed('M4 6.6L28 6.2L28 25.4L4 25.8Z') + reed('M5 23Q9.4 18.6 12.2 14.4Q17 18.6 21.4 24.6') + point(21, 12.2, 'sun', 1.5)),

    ...networksBy(
      { path: small, full: small, point: (x, y, name) => point(x, y, name, 1.3) },
      (sign) => RING + `<g transform="translate(7.2 7.2) scale(.55)">${sign}</g>`,
    ),

    choice: answer(
      reedStroke('M5 5.2L27.2 4.8L27 27L4.8 27.2Z', { nib: 0.8, least: 1.1 }),
      reedHairs('M9 15.4Q12.6 18.4 14.8 23.4Q19.6 12.4 28.4 4.6', { color: 'var(--clay-600)' }),
    ),
    either: answer(reedStroke('M16.3 3.4C23.6 3.2 28.8 8.6 28.6 16C28.4 23.4 23.2 28.8 15.8 28.6C8.4 28.4 3.2 23.2 3.4 15.8C3.6 8.6 8.8 3.6 16.3 3.4Z', { nib: 0.95, least: 1.1 }), laid('<path fill="var(--clay-600)" d="M16.6 7.4Q19.8 12.4 24.8 15.6Q19.4 19.4 15.6 24.8Q12.6 19.8 7.4 16.6Q12.8 12.6 16.6 7.4Z"/>', 1.3)),

    playButton: ReedCircle,
    // One movement of the pen: down along its edge, and set down broad
    quotation: quotationOf(reedStroke('M12.8 2.6Q5.2 6.4 6.2 17.6', { nib: 1.9, least: 1.1 }) + reedStroke('M5.8 14.6L9 18.6', { nib: 3.1, least: 1 })),
    profile: profileOf({
      head: reedStroke('M14.2 4.4C17.2 4.4 19 6.6 18.9 9.3C18.8 12.1 16.7 14 13.8 13.9C11 13.8 9 11.8 9.1 9.1C9.2 6.4 11.4 4.4 14.2 4.4Z', { nib: 0.95, least: 1.05 }),
      body: reedStroke('M4.8 23.8C5.6 19 9.4 17.2 14 17.3C18.8 17.4 22.4 19.2 23.2 23.6', { nib: 0.95, least: 1.05 }),
      face: 'M14 5.6C16.4 5.6 17.8 7.3 17.8 9.3C17.8 11.4 16.2 12.8 14 12.8C11.7 12.8 10.3 11.3 10.3 9.2C10.3 7.1 11.8 5.6 14 5.6Z',
      chest: 'M6.4 23.6C7.2 20.2 10.2 18.6 14 18.6C17.8 18.6 20.8 20.2 21.6 23.6Z',
    }),
    shareSign: shareSignOf(RING),
    ...stepsOf('reed', {
      bead: '<path d="M4.2 .7Q5.6 2.5 7.4 3.8Q5.5 5.3 3.9 7.4Q2.6 5.5 .7 4.1Q2.7 2.7 4.2 .7Z"/>',
      flame: reedStroke('M5.5 1.2C5.6 4.6 8.4 6.2 8.3 9.3C8.2 11.6 6.8 12.9 4.8 12.8C2.9 12.7 1.7 11.3 1.8 9.2C1.9 6.2 5 5 5.5 1.2Z', { nib: 0.6, least: 0.6, fill: CLAY }),
      thread: '<path d="M0 6.8L2.6 3.4Q28 3.7 60 4.4Q94 5.1 120 3.2L117.6 5Q94 6.3 60 5.8Q28 5.3 0 6.8Z"/>',
    }),
    rowDot: rowDotOf({
      ring: reedStroke('M16.4 5L27 16.2L15.8 27L5 15.8Z', { nib: 1.7, least: 2.2 }),
      stroke: '<path d="M.6 12.4Q3.4 9 5.4 4.2Q20 5.6 35.4 3.4Q32.8 7.4 30.8 11.8Q16 10.6 .6 12.4Z"/>',
    }),
  },
};
