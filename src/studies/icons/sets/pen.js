import * as brush from '#components/icons/brushDrawings.js';
import { group, hair, laid } from '#components/icons/strokes.js';
import { PenCircle } from './circles.jsx';
import { across, answer, dot, like, line, networksBy, paint, playOf, slide, whenOn } from '#components/icons/stamp/hands.js';
import { profileOf, quotationOf, rowDotOf, shareSignOf, stepsOf } from '#components/icons/stamp/signs.jsx';

/** One thin line, never quite straight. */
const pen = (d, name) => line(d, { width: 2.4, name });
/** For what is drawn large: there the line is as thin as it is beside words. */
const fine = (d, name) => line(d, { width: 1.35, name });

const RING = fine('M16.2 1.2C24.5 1.1 30.9 7.7 30.8 16C30.7 24.3 24.2 30.9 15.9 30.8C7.6 30.6 1.1 24.2 1.2 15.9C1.4 7.7 7.9 1.4 16.2 1.2Z');
const RIBBON = 'M8.8 4.5Q16 3.8 23.4 4.5Q23.8 16 23.2 27.7Q19.4 24.8 16 21.2Q12.8 25 9 27.8Q8.4 16 8.8 4.5Z';
const TRACK = 'M9.2 8.4Q16 8 22.8 8.4C27.6 8.6 30.4 11.8 30.4 16C30.3 20.2 27.5 23.4 22.8 23.6Q16 24 9.2 23.6C4.4 23.3 1.7 20.2 1.6 16C1.6 11.8 4.5 8.6 9.2 8.4Z';

const question = (draw, dotted) =>
  draw('M16.2 3.6C23.8 3.4 28.9 8.4 28.8 14.5C28.6 21.2 23 25.5 16 25.3Q13.3 25.3 11 24.4L4.9 27.7L6.7 21.8C4.3 19.9 3.1 17.6 3.1 14.7C3.2 8.3 8.7 3.9 16.2 3.6Z') +
  draw('M12.4 11.7C12.7 8.2 19.5 8 19.6 11.7C19.7 14.2 16.1 14 16.1 17', 'hook') +
  group('dot', dot(16.1, 20.9, dotted));

/** Fine lines in the colour of the words, and no other. */
export default {
  name: 'pen',
  title: 'Pen',
  about: 'One thin, even line in the colour of the words. The quietest: look whether the smallest are still easy to see.',
  drawings: {
    forward: like(brush.arrow, pen('M2.4 16.5Q14 15.5 28.6 16', 'shaft') + pen('M20.6 8.7Q24 12.8 29.2 16Q24.3 18.9 20.9 23.5', 'head')),
    step: like(brush.steps, pen('M12.4 6.9Q16.4 12.1 21.6 16.1Q16.6 20 12.6 25.3', 'front')),
    down: like(brush.chevron, group('fold', pen('M4.8 11Q10.6 16.2 16 21.6Q21.2 16 27.4 10.6'))),
    exit: like(brush.door, pen('M14.2 4.5Q8.6 4 4.6 4.5Q4 16 4.5 27.5Q8.8 28 14.4 27.6', 'door') + group('leave', pen('M11.6 16.2Q19.6 15.6 28.4 16M21.6 9.5Q24.6 13.2 28.9 16Q24.8 18.9 21.9 22.6'))),

    search: like(brush.lens, group('glass', pen('M13.9 4.2C19.6 3.9 23.9 8.3 23.8 13.9C23.7 19.5 19.2 23.7 13.8 23.5C8.3 23.3 4.1 19.2 4.3 13.6C4.5 8.3 8.5 4.5 13.9 4.2ZM21.2 21Q25.2 24.6 28.4 28.6'))),
    narrow: like(
      brush.lines,
      pen('M3.6 10.4Q7 9.9 11 10.2M19.8 10.4Q24 9.9 28.4 10.4M3.6 21.8Q8 21.3 12.4 21.6M21.2 21.8Q24.6 21.3 28.4 21.8') +
        pen('M15.3 6.3C17.8 6.1 19.6 7.9 19.4 10.4C19.2 12.8 17.4 14.4 15.1 14.2C12.7 14 11.1 12.2 11.2 9.9C11.4 7.8 13 6.4 15.3 6.3Z', 'near') +
        pen('M16.9 17.7C19.3 17.5 21.2 19.4 21 21.8C20.8 24.2 19 25.8 16.7 25.6C14.3 25.4 12.7 23.6 12.8 21.3C13 19.2 14.6 17.8 16.9 17.7Z', 'far'),
      slide(1.6),
    ),
    close: like(brush.cross, pen('M5.2 6Q14.6 13.8 26.6 26.4', 'left') + pen('M27 5.6Q16.8 14.8 5.4 26.8', 'right')),

    play: like(brush.sail, playOf(pen('M9.2 4.6Q19.2 9.4 27.4 15.9Q18.8 22.6 9.1 27.5Q8.2 16 9.2 4.6Z'), pen('M10.8 5.6Q10.3 16 10.9 26.4', 'first'), pen('M21.3 5.5Q21.8 16 21.2 26.3', 'last'))),
    again: like(brush.round, group('turn', pen('M26.4 11.8C24 6.6 19 4 13.8 5.2C7.8 6.6 4.2 12 5.2 17.9C6.3 23.8 11.8 27.6 17.6 26.5C22.2 25.6 25.6 22.2 26.7 17.8M27.2 4.9Q26.9 8.5 26.5 12.2Q22.9 11.9 19.4 12.2'))),
    theater: like(brush.wideScreen, pen('M3.2 7.5Q16 6.4 28.8 7.4Q29.6 16 28.9 24.7Q16 25.7 3.3 24.8Q2.4 16 3.2 7.5Z', 'frame') + pen('M13.5 12Q17.2 13.8 20.2 16.1Q17.1 18.6 13.5 20.4Q13.1 16 13.5 12Z', 'triangle')),

    save: like(brush.ribbon, paint(RIBBON) + pen(RIBBON)),
    share: like(brush.bowl, group('lift', pen('M16.2 19.7Q15.7 12 16 4.5M10.6 9.8Q13.6 7.4 16 4.3Q18.6 7.4 21.6 9.5')) + pen('M10.2 14.7Q8.2 14.5 6.4 15Q6 21.2 6.5 27.4Q16 28.2 25.5 27.4Q26 21.2 25.6 15Q23.8 14.5 21.9 14.7', 'cup')),
    link: like(brush.chain, pen('M18.6 13C16.6 11 13.4 11 11.4 13L6.9 17.6C5 19.7 5 22.9 7 24.8C9 26.7 12.2 26.7 14.1 24.8L16 22.9', 'lower') + pen('M13.4 19C15.4 20.9 18.6 20.9 20.6 19L25.1 14.4C27 12.3 27 9.1 25 7.2C23 5.3 19.8 5.3 17.9 7.2L16 9.1', 'upper')),
    tick: like(brush.check, pen('M5.6 17.2Q9.8 20.4 12.6 24.8Q18.2 14.6 26.6 7.4')),

    switch: like(brush.beadAcross, whenOn(`<path d="${TRACK}" opacity=".2"/>`) + pen(TRACK) + across(dot(9.4, 16, 4.1), 13.2)),

    question: like(brush.dialogue, question((d, name) => line(d, { width: 2.1, name }), 1.5)),
    invitation: like(brush.dialogue, question(fine, 1.05)),
    time: like(brush.clock, pen('M16.2 3.9C23 3.8 28.3 9.2 28.1 16C28 22.8 22.7 28.2 15.9 28.1C9.1 27.9 3.8 22.6 3.9 15.9C4.1 9.2 9.4 4.1 16.2 3.9Z') + pen('M16 8.8Q15.7 12.6 16 16.4', 'long') + pen('M16 16.4Q18.4 18 21.2 18.9', 'short')),
    picture: like(brush.picture, pen('M4.6 6.6Q16 5.7 27.4 6.5Q28 16 27.4 25.5Q16 26.3 4.7 25.5Q4 16 4.6 6.6ZM5.2 22.9Q9.4 17.8 12.6 14.9Q17.6 18.6 21.6 23.7') + pen('M20.8 10.6C22.1 10.5 23 11.5 22.9 12.6C22.8 13.7 21.8 14.4 20.7 14.2C19.6 14 19 13.2 19.1 12.2C19.2 11.3 19.8 10.7 20.8 10.6Z', 'sun')),

    ...networksBy(
      { path: pen, full: pen, point: (x, y, name) => group(name, dot(x, y, 1.7)) },
      (sign) => RING + `<g transform="translate(7.2 7.2) scale(.55)">${sign}</g>`,
    ),

    choice: answer(line('M9.4 4.6Q16 4 23 4.4C26.4 4.6 27.6 5.8 27.7 9.2Q28.1 16 27.6 23C27.4 26.4 26.2 27.6 22.8 27.7Q16 28.1 9 27.6C5.6 27.4 4.5 26.2 4.4 22.8Q4 16 4.4 9C4.6 5.8 5.8 4.8 9.4 4.6Z', { width: 1.6 }), laid(`<path fill="currentColor" opacity=".16" d="M9.4 4.6Q16 4 23 4.4C26.4 4.6 27.6 5.8 27.7 9.2Q28.1 16 27.6 23C27.4 26.4 26.2 27.6 22.8 27.7Q16 28.1 9 27.6C5.6 27.4 4.5 26.2 4.4 22.8Q4 16 4.4 9C4.6 5.8 5.8 4.8 9.4 4.6Z"/>`) + hair('M9.4 16.6Q12.8 19 14.6 23Q19.4 12.6 29 4.6', { width: 2.9, color: 'var(--clay-600)' })),
    either: answer(line('M16.3 3.4C23.6 3.2 28.8 8.6 28.6 16C28.4 23.4 23.2 28.8 15.8 28.6C8.4 28.4 3.2 23.2 3.4 15.8C3.6 8.6 8.8 3.6 16.3 3.4Z', { width: 1.6 }), laid(dot(16, 16, 6.2, 'var(--clay-600)'), 1.3)),

    playButton: PenCircle,
    quotation: quotationOf(line('M12.8 2.4Q3 6 2.7 15.4C2.6 19.6 5 21.8 8 21.7C11.1 21.6 13.3 19.4 13.1 16.5C12.9 13.7 10.8 11.8 8.1 12Q8.5 6.6 12.8 2.4Z', { width: 1.5 })),
    profile: profileOf({
      head: line('M14.1 4.3C17.2 4.2 19.2 6.5 19.1 9.3C19 12.2 16.8 14.2 13.9 14.1C11 14 8.9 11.9 9 9.1C9.1 6.4 11.2 4.4 14.1 4.3Z', { width: 1.5 }),
      body: line('M5 23.6C5.4 19.2 9.2 17.3 14 17.3C18.9 17.3 22.6 19.3 23 23.6', { width: 1.5 }),
      face: 'M14 5.4C16.5 5.4 18 7.2 18 9.3C18 11.5 16.3 13 14 13C11.6 13 10.1 11.4 10.1 9.2C10.1 7 11.7 5.4 14 5.4Z',
      chest: 'M6.2 23.6C6.8 20 10 18.4 14 18.4C18 18.4 21.2 20 21.8 23.6Z',
    }),
    shareSign: shareSignOf(RING),
    ...stepsOf('pen', {
      bead: line('M4.1 1.5C5.6 1.4 6.6 2.6 6.5 4C6.4 5.5 5.4 6.6 3.9 6.5C2.4 6.4 1.4 5.3 1.5 3.9C1.6 2.5 2.6 1.6 4.1 1.5Z', { width: 1.1 }),
      flame: line('M5.4 1.2C5.6 4.6 8.5 6.2 8.4 9.4C8.3 11.7 6.9 13 4.9 12.9C2.9 12.8 1.6 11.4 1.7 9.3C1.8 6.2 4.8 5 5.4 1.2Z', { width: 1.1 }),
      thread: '<path d="M1 4.6Q30 4 60 4.5Q92 5 119 4.4L119 5.3Q92 5.9 60 5.4Q30 5 1 5.5Z"/>',
    }),
    rowDot: rowDotOf({
      ring: line('M16.3 4C23.2 3.8 28.2 9 28 16C27.8 23.1 22.8 28.2 15.8 28C8.8 27.8 3.9 22.8 4 15.8C4.1 8.9 9.2 4.2 16.3 4Z', { width: 3.8 }),
      stroke: line('M3.4 8.4Q18 7.2 32.6 8', { width: 4.8 }),
    }),
  },
};
