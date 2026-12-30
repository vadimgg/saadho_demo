import * as brush from '#components/icons/brushDrawings.js';
import { GOLD, group, hair, laid } from '#components/icons/strokes.js';
import { BeadCircle } from './circles.jsx';
import { across, answer, bead, dot, like, line, networksBy, paint, playOf, slide, whenOn } from '#components/icons/stamp/hands.js';
import { profileOf, quotationOf, rowDotOf, shareSignOf, stepsOf } from '#components/icons/stamp/signs.jsx';

/** A smooth, round thread. */
const thread = (d, name) => line(d, { width: 2.8, name });
const fine = (d, name) => line(d, { width: 1.5, name });

const RING = fine('M22.8 2.4A15.2 15.2 0 1 0 28.4 7.2') + bead(26, 4.6, 2);
const RIBBON = 'M11 4.5H7.8V28L16 21.8L24.2 28V4.5H21';

const question = (draw, size) =>
  draw('M15.8 3.6C23.4 3.4 28.8 8.4 28.8 14.6C28.8 21 23.2 25.4 16 25.4C14.2 25.4 12.6 25.1 11.2 24.6L5 27.8L6.6 22C4.4 20.2 3.2 17.6 3.2 14.6C3.2 8.4 8.4 3.8 15.8 3.6Z') +
  draw('M12.2 11.6C12.4 8 19.7 7.8 19.7 11.7C19.7 13.8 16.8 13.9 16.1 16', 'hook') +
  group('dot', bead(16.1, 20.6, size));

/** A round thread with one gold bead on it, always one. */
export default {
  name: 'bead',
  title: 'Bead',
  about: 'A smooth thread with a single gold bead on each, as on a mala. Look for the bead: it is always where something happens.',
  drawings: {
    forward: like(brush.arrow, bead(4, 16, 2.7) + thread('M10.4 16H28', 'shaft') + thread('M20.4 8.4Q24 13 29.6 16Q24 19 20.4 23.6', 'head')),
    step: like(brush.steps, group('back', bead(9, 16)) + thread('M14 6.9Q19.6 12.9 24.8 16Q19.6 19.1 14 25.1', 'front')),
    down: like(brush.chevron, group('fold', thread('M4.4 11.8Q10.4 16.2 16 22.6Q21.6 16.2 27.6 11.8') + bead(16, 11))),
    exit: like(brush.door, thread('M20 5.2C.8 -.6 .2 32.6 20 26.8', 'door') + group('leave', thread('M15.6 16H29M23 9.8L29.2 16L23 22.2')) + bead(9.8, 16, 2.7)),

    search: like(brush.lens, group('glass', thread('M14 3.6C.6 3 .6 23 14 22.4C19.2 22.2 23.2 18 22.8 12.4M20.4 20L28.4 28') + bead(20.2, 6, 2.7))),
    narrow: like(brush.lines, thread('M3.4 10.4H15M25.6 10.4H28.6M3.4 21.6H6.4M17 21.6H28.6') + group('near', bead(20.3, 10.4, 3.4)) + group('far', dot(11.7, 21.6, 3.4)), slide(3)),
    close: like(brush.cross, group('left', thread('M6 6L12 12M20 20L26 26')) + group('right', thread('M6 26L12 20M20 12L26 6')) + bead(16, 16, 2.7)),

    play: like(brush.sail, playOf(thread('M21.4 12.4L8.4 4.8V27.2L21.4 19.6') + bead(26, 16, 3), thread('M10.6 5.6V26.4', 'first'), thread('M21.4 5.6V26.4', 'last'))),
    again: like(brush.round, group('turn', thread('M26.4 21.2C21 32.4 4.2 28.4 4.2 16C4.2 4 20.2 .4 26.2 10.8M27 4.2V11.9H19.4')) + bead(15.8, 16.2, 3)),
    theater: like(brush.wideScreen, thread('M10.4 25H3.4V7H28.6V25H21.6', 'frame') + `<g data-stroke="triangle">${thread('M14 12.4L19.4 15.6L14 18.8Z')}</g>` + bead(16, 25, 2.9)),

    save: like(brush.ribbon, paint('M7.8 4.5V28L16 21.8L24.2 28V4.5Z') + thread(RIBBON) + bead(16, 5, 2.7)),
    share: like(brush.bowl, group('lift', thread('M7.6 16L23.4 6.8M7.6 16L23.4 25.2') + dot(24, 6.4, 3.7) + dot(24, 25.6, 3.7)) + bead(7.2, 16, 4)),
    link: like(brush.chain, thread('M11.2 16.2L6.2 21.2C.8 26.6 8.8 31.8 13 27.2L18.9 21.3', 'lower') + thread('M20.8 15.8L26 10.6C31 5.6 24.2 .4 19.4 4.8L13.1 10.7', 'upper') + group('catch', bead(16, 16))),
    tick: like(brush.check, thread('M4.8 15.6L12.6 24.6Q17.6 16 23.6 10') + bead(27.4, 5.8, 2.7)),

    switch: like(brush.beadAcross, line('M9.4 8.4H22.6C32.8 8.4 32.8 23.6 22.6 23.6H9.4C-.8 23.6 -.8 8.4 9.4 8.4Z', { width: 2.2 }) + across(dot(9.6, 16, 3.9) + whenOn(dot(9.6, 16, 4.6, GOLD)), 12.8)),

    question: like(brush.dialogue, question((d, name) => line(d, { width: 2.3, name }), 2.1)),
    invitation: like(brush.dialogue, question(fine, 1.8)),
    time: like(brush.clock, thread('M19.6 4.4C-2.6 -1.6 -.2 28.2 16 28.2C26.4 28.2 30.6 18.4 27 11.2') + thread('M16 9.4V16.4', 'long') + thread('M16 16.4L20.6 19', 'short') + bead(24.2, 6.9, 2.7)),
    picture: like(brush.picture, thread('M4 6.4H28V25.6H4ZM4.6 22.6L11.8 15L20.4 25') + group('sun', bead(21.2, 13, 2.8))),

    ...networksBy(
      { path: thread, full: thread, point: (x, y, name) => group(name, dot(x, y, 2)) },
      (sign) => RING + `<g transform="translate(7.4 7.4) scale(.54)">${sign}</g>`,
    ),

    choice: answer(
      line('M21 4.6H9.6Q4.6 4.6 4.6 9.6V22.4Q4.6 27.4 9.6 27.4H22.4Q27.4 27.4 27.4 22.4V13', { width: 1.7 }),
      hair('M9.8 16.4L14.8 21.8L24.4 9.6', { width: 2.8, color: 'var(--clay-600)' }) + laid(bead(26.4, 6.4, 3.9), 1.3),
    ),
    either: answer(line('M16 3.6A12.4 12.4 0 1 1 16 28.4A12.4 12.4 0 1 1 16 3.6Z', { width: 1.7 }), laid(bead(16, 16, 7), 1.3)),

    playButton: BeadCircle,
    quotation: quotationOf(line('M3 12.4Q4 5.4 12.2 2.4', { width: 2 }) + bead(7.6, 16.6, 5)),
    profile: profileOf({
      head: line('M15.5 4.6A4.9 4.9 0 1 0 18.7 8', { width: 1.7 }) + bead(17.9, 5.4, 1.9),
      body: line('M5 23.8C5.2 19.4 9 17.4 14 17.4C19 17.4 22.8 19.4 23 23.8', { width: 1.7 }),
      face: 'M14 5.7A3.6 3.6 0 1 1 14 12.9A3.6 3.6 0 1 1 14 5.7Z',
      chest: 'M6.4 23.8C6.8 20.2 10 18.7 14 18.7C18 18.7 21.2 20.2 21.6 23.8Z',
    }),
    shareSign: shareSignOf(RING),
    ...stepsOf('bead', {
      bead: bead(4, 4, 3.1),
      flame: line('M5.2 1.2C5.4 4.8 8.5 6.4 8.5 9.4C8.5 11.6 7 13 5 13C3 13 1.5 11.6 1.5 9.4C1.5 6.4 4.8 5 5.2 1.2Z', { width: 1.15 }) + bead(5, 9.5, 1.7),
      thread: '<path d="M1 4.4H119V5.6H1Z"/>',
    }),
    // On show, it is the bead on its thread
    rowDot: rowDotOf({
      ring: line('M16 4.4A11.6 11.6 0 1 1 16 27.6A11.6 11.6 0 1 1 16 4.4Z', { width: 3.8 }),
      stroke: line('M2 8H9M27 8H34', { width: 2.8 }) + bead(18, 8, 6.4),
    }),
  },
};
