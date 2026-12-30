import { CLAY, GOLD, HOME, PAPER, group, hair, laid, pose, stroke, trace, written } from './strokes.js';

/*
  The site's icons, drawn with the dry brush of the logo, a touch of gold where the brush went twice. What each is used for:
  iconSet.js. How one is written down: strokes.js. Other sets that are being tried: src/studies/icons/sets.js.
*/

/** The brush's second pass, which catches the light. */
const glint = (d, light = 0.62) => stroke(d, { fill: GOLD, name: 'texture', light });

/** On along a line. It lies in the middle of its square. */
export const arrow = {
  art:
    stroke('M1 15.9L6 14.8 3 14.5Q7 13 17 14.7L14 14.7 27 15 26 17.3Q20 19.2 9 17.9L14 17.6 3 17.2 6 16.6Z', { name: 'shaft' }) +
    stroke('M16.2 6.9L21 8.5 19.8 7.2 30.7 15 31.3 16.7 28 19.6 29.3 17.9Q24 22.7 16 25.5L17 23.8 14.9 24.4Q18 20 25.4 16Q16 9.5 16.2 6.9Z', { name: 'head' }) +
    glint('M1 18.4L13 19 8 19.6ZM20 24.4L30 18.7Q26 23 20 24.4ZM6 14.5Q13 13 20 15.2Z'),
  move(hand) {
    hand.move('shaft', ['scaleX(1)', 'scaleX(1.14)', 'scaleX(1)'], 0.99, { about: 'left' });
    hand.pulse('head', pose(3.2, 0, 1.02), 0.99);
    hand.fade('texture', [0.62, 0.19, 0.62], 1);
  },
};

/** One further: two heads, the first in clay. */
export const steps = {
  art:
    stroke('M5 7.8L7.8 6 14 14.9 14 17 5 25.3 5.5 23.4 3.5 24.1 10.3 16.1Z', { fill: CLAY, name: 'back' }) +
    stroke('M15.6 5.8L20.3 7.9 19 6.2 28.5 14.2 29.3 17.1 23 21.6 26 18.5 17.1 25.8 17.4 24.4 14.2 25.4 23 16 17.3 9.8 19 10.7Z', { name: 'front' }) +
    glint('M3 22L9.4 16 6 20ZM19 26L27 20 24 23ZM20 10L28 16 23 13Z'),
  move(hand) {
    hand.pulse('back', pose(3.4), 0.85);
    hand.pulse('front', pose(3.4), 0.85, 0.1);
    hand.fade('texture', [0.62, 0.09, 0.62], 1.04);
  },
};

export const chevron = {
  art: group(
    'fold',
    stroke('M2.3 8.8L7 10 5.5 8.8 16.1 17.4 25.9 9.5 24 12 29.9 8.9 29 12 23 18.4 25 15 16.2 24.4 11 19 12.5 19.6 3.6 12.8Z') +
      stroke('M2 13L12 21 8 19ZM21 21L30 12 28.5 15.2Z', { fill: GOLD, light: 0.78 }),
  ),
  move(hand) {
    // Beside a word that opens, which way it points says whether that is open: there it only leans on, the way it points
    if (hand.opens) hand.pulse('fold', pose(0, 3.2), 0.6);
    else hand.move('fold', ['rotate(0deg)', 'rotate(180deg)', 'rotate(180deg)', 'rotate(0deg)'], 1.52, { curve: hand.tone, about: 'middle' });
  },
};

export const lens = {
  art: (isMoving) =>
    group(
      'glass',
      stroke('M15 2C3 0 -3 16.4 7.2 22L5.1 20.2Q13 26.8 20 20.7L18.8 22.9C28 17 24 2.6 14 2L17 3.7ZM12.6 6C23 5.5 22.2 20.3 12 20L14 19.5Q6.3 19.5 6.3 13L5.8 15C4.8 10 9 5.9 12.6 6Z') +
        stroke('M18 21L21.2 18.1 27.9 25.7 26.2 25 30 29 26.5 28.5 27 30 22.6 26 24.6 27Z') +
        stroke('M2 12Q1.5 19 10 24Q2 22 2 12ZM11 4Q18 2 22 11Q17.3 5 11 4ZM21 23L29 30 26.8 29.4Z', { fill: GOLD, light: 0.78 }) +
        (isMoving ? trace('M8.2 13Q8 8.1 13.3 8.1', { width: 1.85 }) : ''),
    ),
  move(hand) {
    hand.move('glass', [HOME, pose(-1, 1, 1.04, -9), pose(2, -1, 1.03, 4), HOME], 1.32);
    hand.trace('trace', 0.83, 0.1);
  },
};

/** Three strokes, each shorter: what narrows a list. */
export const lines = {
  art:
    stroke('M1 7L6 6 4 5.4 26 4.7 22 5.7 31 6 28 8.6 11 9.4 16 8.6 2 9Z', { name: 'line0' }) +
    stroke('M5 15L8 13.3 26 13.3 24 14.4 28 15.6 22 17.1 6 17.6 10 16Z', { name: 'line1' }) +
    stroke('M10 23L19 21.4 23 22.6 20 26.2 9 25.4 13 24Z', { name: 'line2' }) +
    glint('M6 10.8L27 9 15 10.7ZM7.3 14.7L20 13.5 13 15ZM9 27.2L19 26.4 14 27.4Z', 0.8),
  move(hand) {
    [0.64, 1.12, 0.73].forEach((long, n) => hand.move(`line${n}`, ['scaleX(1)', `scaleX(${long})`, 'scaleX(1)'], 1.11, { at: 0.11 * n, about: 'left' }));
    hand.fade('texture', [0.8, 0.15, 0.8], 1.32);
  },
};

export const cross = {
  art:
    stroke('M3 6.5L6 4 14 12 11 10 27 25 25 28.1 20 23 21.5 26Z', { name: 'left' }) +
    stroke('M5 24L15 13 13 16 25 3.6 29.1 6.4 23 12 24.3 10 6.8 28.8 7 26 4 27Z', { name: 'right' }) +
    glint('M4 22L13 13 11 16ZM7 4L16 12 14 12ZM16 21L26 29 22 27Z'),
  move(hand) {
    hand.pulse('left', pose(0, 0, 0.87, 45), 1.18);
    hand.pulse('right', pose(0, 0, 0.87, -45), 1.18);
    hand.fade('texture', [0.62, 0, 0.62], 1.13);
  },
};

/** What is kept is painted full: whoever has it says so (--icon-filled: 1). */
export const ribbon = {
  art:
    `<path data-stroke="paint" fill="${GOLD}" style="opacity:var(--icon-filled,0)" d="M5.6 3.9L9 2.8 7.6 4 25.7 2.4 24.6 23 26 18 25.3 29 16 22.7 6 29.4 6.6 16 5.9 21Z"/>` +
    stroke('M5.6 3.9L9 2.8 7.6 4 25.7 2.4 24.6 23 26 18 25.3 29 16 22.7 6 29.4 6.6 16 5.9 21ZM9 7.1L9.4 23 16.2 17.7 22.3 22.8 21.7 6.3Z') +
    stroke('M4.7 7.9L5 23 4 27ZM8 5L25 3 18 5.1ZM16 23L24 30 19 27Z', { fill: GOLD, light: 0.78 }),
  move(hand) {
    hand.move('drawing', [HOME, pose(0, 2.6, 0.96), pose(0, -0.6, 1.04), HOME], 1.23);
    hand.move('paint', ['scaleY(.01)', 'scaleY(1)', 'scaleY(1)', 'scaleY(.01)'], 1.32, { at: 0.03, about: 'bottom' });
    if (!hand.isPressed) hand.fade('paint', [0, 0.85, 0.85, 0], 1.32, 0.03);
  },
};

const HALF = stroke('M11.3 10.7L17.7 3.8 17 5.5Q25 -2 29 7L28 6Q31 11 23 17L25 14 21 17 19 15 26 9Q26 3.6 21 5.4L14 13Z');
export const chain = {
  art:
    group('upper', HALF) +
    group('lower', `<g transform="rotate(180 16 16)">${HALF}</g>`) +
    stroke('M9 21L19.8 9.3 23 10.7 16 18 18 15 11.8 23Z', { fill: CLAY, name: 'catch' }) +
    glint('M2 22L8 15 5 20ZM19 5Q25 0 28 7Q23 3 19 5Z', 0.8),
  move(hand) {
    hand.pulse('upper', pose(2.2, -2.2), 1.07);
    hand.pulse('lower', pose(-2.2, 2.2), 1.07);
    hand.pulse('catch', pose(0, 0, 0.82, 15), 1.05);
    hand.fade('texture', [0.8, 0.1, 0.8], 1.08);
  },
};

export const check = {
  art: (isMoving) =>
    stroke('M2.4 16L6.2 13.7 12.4 20.2 21 10.5 20 13 28.7 4.8 28 8.5 29.9 7.2 19 20 22 15 12.2 27 8 21 9 24Z') +
    stroke('M3 19.1L10 26.5 6 23.5ZM15 15L24 7 20 12ZM15 25L28 10 20 21Z', { fill: GOLD, light: 0.78 }) +
    (isMoving ? trace('M4 16L12.2 23.5Q20 14 28.2 6.4', { width: 3 }) : ''),
  move(hand) {
    hand.trace('trace', 1, 0.03);
    hand.move('drawing', [HOME, pose(0, 1, 0.84), pose(0, -1, 1.09), HOME], 1.18);
  },
};

export const round = {
  art: group(
    'turn',
    stroke('M28.7 17C28.5 28.4 15.2 34 6.3 25.4L9.2 27C-5 17 6 -.9 19.6 3.7L16.1 3.8 24.7 7 26.6 2.4 29.3 13.2 19 13 21.9 9.7C15 3.4 4.8 9 7.1 18L7 15C9 28 24.5 27.6 28.7 17Z') +
      stroke('M3 22Q0 10 11 4Q2 12 3 22ZM12 29Q22 30 28 21Q24 30 12 29ZM23 10L27 5.5 27 8Z', { fill: GOLD, light: 0.78 }),
  ),
  move(hand) {
    hand.move('turn', ['rotate(0deg)', 'rotate(360deg)'], 1.24, { curve: hand.tone, about: 'middle' });
  },
};

export const door = {
  art:
    stroke('M2.8 4.2L18.5 2.6 15 3.9 20 4 18.4 6.2 7 7 6 19 5.7 14 6.4 25.7 19 25.4 17.6 29 3 28 2.4 20 3 22Z', { name: 'door' }) +
    stroke('M9.3 15L24.5 14.3 20.9 9.2 23.1 10.7 22 8 30.5 15.7 27.5 19 29 16.5 21 24.1 21.2 21.5 20 22.2 24.7 17.3 11 18.3Z', { name: 'leave' }) +
    glint('M2 8L1.4 23 1 13ZM6 5L18 4 12 5.8ZM19 19L26 17.5 24 18.8Z'),
  move(hand) {
    hand.pulse('leave', pose(4.6), 1.11);
    hand.pulse('door', pose(-1.3), 1.1);
  },
};

/** Play. As it is come near it is for a moment what it will be, the two bars of a pause. */
export const sail = {
  art: (isMoving) =>
    group(
      'triangle',
      stroke('M7.2 2.7Q17.1 7 29 16Q19 23.9 7.8 29.3L6.9 21 7.8 23.9 6.3 7.5 7.4 10Z') +
        stroke('M6.6 4.3L7.3 21 5.3 15ZM9.5 25.5L25 17.5 16.3 23.6ZM10 5L23.5 12 16 9.5Z', { fill: GOLD }),
    ) +
    (isMoving
      ? group(
          'bars',
          stroke('M7.7 5Q11 4 13 5L12.8 26Q10 27.4 7.8 26L8.1 14 7.3 17Z', { name: 'first' }) + stroke('M19 5Q21 4 24.3 5L24.8 23 24 26.8Q20 27 19 26Z', { name: 'last' }),
          0,
        )
      : ''),
  move(hand) {
    const gone = { opacity: 0, transform: pose(0, 0, 0.52, 8) };
    const here = { opacity: 1, transform: HOME };
    hand.play('triangle', [here, gone, gone, here], 1.52, { curve: hand.tone });
    hand.fade('bars', [0, 1, 1, 0], 1.2, 0.13);
    const tall = ['scaleY(.25)', 'scaleY(1)', 'scaleY(1)', 'scaleY(.25)'];
    hand.move('first', tall, 1.2, { at: 0.13, curve: hand.tone, about: 'top' });
    hand.move('last', tall, 1.2, { at: 0.13, curve: hand.tone, about: 'bottom' });
  },
};

export const wideScreen = {
  art:
    group(
      'frame',
      stroke('M1 6Q12 4.5 30.4 5.5L31 18.5 30.3 16.5 30.9 26.5 16 26 19 25.4 1.1 26.4 1.6 20 1 22ZM4.4 8.5Q4.1 16 4.5 23.3Q14 23.6 27.6 22.9L27.5 8.1Z') +
        stroke('M4.7 5L23 4.1 14.8 5.2ZM20 26.9L30 27.3 24 28Z', { fill: GOLD }),
    ) + stroke('M12.6 10.6Q17 12.4 21.5 16L12.7 21.4Q12 17 12.6 10.6Z', { fill: GOLD, name: 'triangle' }),
  move(hand) {
    hand.move('frame', ['scale(1,1)', 'scale(1.19,1.07)', 'scale(1.19,1.07)', 'scale(1,1)'], 1.39);
    hand.pulse('triangle', pose(0.85, 0, 1.26), 1.23, 0.11);
  },
};

/** To share: a bowl, held out. */
export const bowl = {
  art:
    stroke('M1.5 17.2Q5.8 18.6 7.2 21.1L5.6 18.7Q14.8 26.4 26.7 19.6L24.1 21.8 30.6 17Q27.6 25.5 16.1 26.6L19.2 25.6Q7.1 27 1.5 17.2Z', { name: 'cup' }) +
    stroke('M7 10.7L10.9 6.2 10 8.6 16.2 1.6 24.9 11.1 21.8 10.4 22.1 11.7 17.4 7.8 17.8 16.4 16.9 14.6 16.1 20.3Q13.2 18.5 14.5 7.7L9 12Z', { name: 'lift' }) +
    stroke('M8.5 29.8Q15.3 26.3 23.9 29.4L20.8 29.4 21.2 30.1Z', { fill: CLAY, name: 'base' }) +
    glint('M6 20Q14 24 24 20.6Q15 26 6 20ZM7 11L16 2 13.6 5.9ZM16 9Q17.1 11.1 15.5 17Z'),
  move(hand) {
    hand.pulse('lift', pose(0, -3.8, 1.04), 1.22);
    hand.pulse('cup', pose(0, 1.1, 1.03, -2), 0.95, 0.13);
    hand.pulse('base', pose(0, 0, 0.67), 0.88, 0.13);
    hand.fade('texture', [0.62, 0, 0.62], 1.21);
  },
};

/* A question, spoken: a full bubble of clay, and its sign in paper. Full on every ground, the night's too, or the sign would be lost in it */
const BUBBLE = stroke('M15 2C34 0 37 23 19 26L13 26L3 31L5 23C-3 15 1 4 15 2Z', { fill: 'var(--clay-600)' });

const speaks = (hand) => {
  hand.pulse('hook', pose(0, -1, 1.19, 12), 1.13);
  hand.move('dot', [HOME, pose(0, 1, 0.38), pose(0, 0.5, 1.35), HOME], 1.03, { at: 0.13 });
};

/** Over the invitation to ask, at 36px: room for the brush's dry edge. */
export const dialogue = {
  art:
    BUBBLE +
    stroke('M2.4 12.4Q4 2.6 17 2.6Q7 5 2.4 12.4ZM29.6 17Q27 23.6 18.6 24.8Q26 22 29.6 17Z', { fill: GOLD }) +
    stroke('M10.6 11C11.2 4.6 22.4 5 21.6 11.4C21.2 14.6 17.4 14.6 17.4 17.2L14.6 17C14 13.4 18.6 13.4 18.8 10.9Q18.2 7.6 13.6 11.6Z', { fill: PAPER, name: 'hook' }) +
    stroke('M16 19.2C18.7 19.2 18.7 22.9 16 22.9C13.3 22.9 13.3 19.2 16 19.2Z', { fill: PAPER, name: 'dot' }),
  move: speaks,
};

/** Beside a question, at 16px: a thicker hook, and a full pixel of clay under it. */
export const dialogueSmall = {
  art:
    BUBBLE +
    stroke('M2 12Q4 1 20 2Q8 3 2 12Z', { fill: GOLD }) +
    stroke('M9 11C10 3 24 4 23 11C23 15 18 15 18 17L14 17C13 13 19 13 18.5 10.5Q17 7 13 12Z', { fill: PAPER, name: 'hook' }) +
    stroke('M16 18.5C19.5 18.5 19.5 23.5 16 23.5C12.5 23.5 12.5 18.5 16 18.5Z', { fill: PAPER, name: 'dot' }),
  move: speaks,
};

export const clock = {
  art:
    stroke('M18 2.2C27.2 3 31.4 11 29.8 18.6 28 26.6 21 30.6 13.6 29.4L16.4 29.9C6.6 29.6 1.2 21.8 2.4 13.8 3.6 6.4 10 1.6 18.4 2.6ZM16.2 5.7C9.8 5.4 5.4 10.2 5.6 16.2L5.2 14.4C5 21.8 10 26.9 16.6 26.5 22.8 26.2 27 21.6 26.6 15.6 26.2 9.8 22 5.9 16.2 5.7Z') +
    stroke('M14.6 8.8L17.5 7.6 17.3 15.6 17 14.2 17.4 17.2 14.5 17.4 14.9 12Z', { name: 'long' }) +
    stroke('M15 15L23.2 19 21.6 19 22 21.4 14.6 17.6Z', { fill: CLAY, name: 'short' }) +
    glint('M3.6 19Q2.6 8.6 11 4.4Q4.4 10 3.6 19ZM15 28.6Q25 28.4 28.4 19Q26.6 29 15 28.6Z', 0.8),
  move(hand) {
    hand.move('long', ['rotate(0deg)', 'rotate(360deg)'], 1.4, { about: '16px 16.4px', curve: hand.tone });
    hand.pulse('short', pose(0, 0, 1, 24), 1.4);
  },
};

export const picture = {
  art:
    stroke('M2 5.4L7 4.4 5 5.2 30 4.6 29.4 20 30.4 16.6 30 27.6 14 27.2 18 26.6 2.2 27.8 2.6 15 1.6 19ZM5 8.2L5.2 24.2 27 23.8 27.2 7.6Z') +
    stroke('M6 23.6L11.6 14.8 13 16.4 14.4 14.6 18 19.4 20.4 17 26.2 23.4Z', { fill: CLAY }) +
    stroke('M19.6 12.4C19.4 9.2 24.2 9 24.2 12.2 24.2 15.4 19.8 15.4 19.6 12.4Z', { fill: GOLD, name: 'sun' }) +
    glint('M5 3.8L25 3.2 16 4.4ZM12 28.6L29 28.4 21 29.4Z', 0.8),
  move(hand) {
    hand.pulse('sun', pose(0, -2, 1.14), 1.2);
  },
};

/* ---------- On or off ---------- */

const RIM = 'M17 1 Q32 .2 45 1.1 C65 2 64 29.6 45 30.6 L17 31 C-5 31.6 -4 1.6 17 1Z';
const BEAD = 'M15 5.7 C21 5 26.3 9 26.5 15.5 C27 21.1 22 26.7 15.5 26.4 C2 26 2.4 7 15 5.7Z';

/** How far on it is, --icon-filled its clay and --icon-across its bead, the button it stands in says (icon.css). It moves with that, and not as a hand comes near. */
export const beadAcross = {
  // Drawn 60 wide, and laid in the middle of the square
  art: `<g transform="translate(0 7.5) scale(.5333)">${
    stroke(RIM + 'M16 4.3 Q29 3.4 44 4 C59 4 60 26.5 44 27 Q27 28 16 27.3 C.3 27 1.5 5.2 16 4.3Z') +
    `<g style="opacity:var(--icon-filled)">${
      stroke(RIM, { fill: 'var(--clay-600)' }) +
      stroke('M3 13 Q6 2 17 2 L45 2 Q55 3 58 13 Q48 7 32 11 Q13 16 3 13', { fill: CLAY }) +
      stroke('M7 10 Q11 3 28 6 Q13 6 7 10 M9 11 Q12 8 18 8Z', { fill: GOLD })
    }</g>` +
    stroke('M2 11 Q5 .1 21 .1 L32 .6 Q8 .4 2 11 M29 31 Q53 30 57 21 Q54 33 29 31Z M44 32 Q51 32 55 28 Q52 32 44 32', { fill: 'var(--ochre)' }) +
    `<g style="transform:translateX(calc(28px * var(--icon-across)))">${
      stroke(BEAD, { fill: 'var(--ink-2)' }) +
      `<g style="opacity:var(--icon-filled)">${stroke(BEAD, { fill: PAPER })}</g>` +
      stroke('M7 19 Q10 25 19 23 Q23 22 25 18 C23 28 10 28 7 19 M8 12 Q10 6 18 7 Q12 8 8 12', { fill: GOLD })
    }</g>`
  }</g>`,
  move() {},
};

/* ---------- The footer's: a print in clay, and in it the network's own sign, in paper ---------- */

const CLAY_PRINT =
  '<linearGradient id="icon-clay-print" x2="1" y2="1"><stop stop-color="var(--pigment-sindoor)"/><stop offset=".5" stop-color="var(--clay-500)"/><stop offset="1" stop-color="var(--clay-700)"/></linearGradient>';

/** The print alone: its shape, and the light along its edge. */
export const print = {
  path: 'M1.4 9Q1.5 3.8 9 3L26 1.9 21 2.9 34 2.3Q37 2.3 37.1 8L38 27 37 23 37.4 33Q37.4 36 31.2 36.7L9 38Q3.1 38 3 32L2.5 19 1.9 23Z',
  light: 'M3.1 19L2.7 10Q2.1 4 9 4L26 3 8 5Q4 5 4 10ZM34 7Q37 26 36 32Q35.7 36 17 35.5L31 34Q35 34 35 29ZM10 39L36 37 23 38.8Z',
};

const edge = (d) => stroke(d, { fill: GOLD, name: 'texture', light: 0.8 });

/** The signs alone, in the colour of what they lie on: { sign, brush, strokes }, the last two as a hand would write it (written, strokes.js). */
export const networks = {
  youtube: {
    sign:
      stroke('M1.7 9.2Q3 5.8 9.3 6.2L6.6 6.7 24.8 5.7Q31 5.6 31 12.6L30.4 21.9Q29.6 26.8 18 25.5L20 26.1 5.5 25.7Q1.2 25.7 1.1 19.2Z') +
      edge('M3 14L3.7 8 17 7.3 6.2 9ZM19.3 24.8Q28.9 24 29.2 18Q30 25 19.3 24.8ZM9.4 5.5L25 5.3 20 4.9Z') +
      // In the clay of the print, or what else it lies on: it looks cut out
      stroke('M13.1 10.8L13 21.3 22 16Z', { fill: 'var(--icon-cut, var(--clay-500))' }),
    brush: 9,
    strokes: ['M0 9.4H27V22.4H0', 'M4 16H24'],
  },

  instagram: {
    sign:
      stroke('M10.3 2.7L22.2 2Q30.8 2.1 30.1 12.4L29.8 21.8Q29.6 29.8 20.7 30L9.5 29.7Q2.4 29.4 2 21L2.6 12.2 2 14Q1.1 3 10.3 2.7ZM10 5.6Q4.5 5.7 5.2 12.1L5 21Q5 27 11.3 26.9L21 27.1Q27 27 26.8 20.4L27 11.5Q27 4.7 21.4 5.2Z') +
      stroke('M16 8.6C25.4 8 26 23 16.3 23.5C6.3 23.9 6.1 8.5 16 8.6ZM16 11.6C9.4 11.5 10.8 21.4 16.1 20.4C22.3 20.4 21.7 11.3 16 11.6Z') +
      stroke('M21.4 8.9Q21.1 6.7 23.4 6.9Q25.7 7.2 25 9.7Q23.2 12.3 21.4 8.9Z', { fill: GOLD }) +
      edge('M2.7 10Q3.1 2.3 13 3.5Q5.2 3.9 2.7 10ZM12 30L25 29 22 30.4Z'),
    brush: 5.4,
    strokes: ['M3.6 18V11Q3.6 3.8 11 3.8H21.4Q28.4 3.8 28.4 11V21Q28.4 28.4 21 28.4H11Q3.6 28.4 3.6 21V16', 'M16 10A6 6 0 1 1 15.9 10', 'M20 8.8H26.6'],
  },

  facebook: {
    sign:
      stroke('M12 29.6L11.8 17.8 7.9 18 7.7 12.7 12 12.6C11 4 14.9 .8 24.1 2.7L23.4 7.5Q17 6 18 12.4L23.6 12.3 22.8 17.4 18 17.8 17.8 27 17.1 25.2 17.4 29.2Z') +
      edge('M12.7 10Q12.7 2.2 22.4 3.7Q15.5 4 12.7 10ZM10.8 19L11.5 27 11 30ZM9 13.9L19.2 13.2 14 14.1Z'),
    brush: 7.6,
    strokes: ['M25.4 5C17.4 3.4 14.6 6 14.6 13V31', 'M6 15.3H25'],
  },

  linkedin: {
    sign:
      stroke('M3.3 12.5L8.2 12 8.7 28.2 3.2 28.5 3.8 20.2 3 22Z') +
      stroke('M11.9 12.3L17.1 12 17 14.5C20.2 9.8 28.8 10.6 29 18.4L28.9 28 24 28.5 23.6 19.5C23 15.1 17.8 15.2 17.4 19.8L17.2 28.2 11.9 28.1Z') +
      stroke('M2.4 6.4C2.4 1.6 9.7 2.7 9 6.4C8.9 11 2 10.4 2.4 6.4Z') +
      stroke('M3 6.4Q4.4 2.7 7.5 4.2Q4.9 4.2 3 6.4Z', { fill: GOLD }) +
      stroke('M17 16Q22 10.1 26.8 14.5Q22.2 12.4 17 16ZM13 14L13.8 18 12.8 26Z', { fill: GOLD }),
    brush: 7.6,
    strokes: ['M5.8 1.5V30', 'M14.5 10.4V30', 'M14.6 20C15.4 10.6 26.4 10.6 26.4 20V30'],
  },

  email: {
    sign:
      stroke('M1.9 6.4L18 6 14 6.6 30 6.2 16 16.8Z') +
      stroke('M4.8 7.2L25.4 7 10.4 8.7Z', { fill: GOLD }) +
      stroke('M1.5 9.6L15.8 20 26 13.3 24 15.4 30.2 9.3 29.7 25.6Q15 25 2 26Z') +
      stroke('M4.3 23.9L11 18.2 8.9 21.4ZM19.1 26.4L29.5 25 24 26.9Z', { fill: GOLD }),
    brush: 9,
    strokes: ['M4 7V22.4H28V7', 'M0 6.6 16 16 32 6.6'],
  },
};

const PRINT_GROUND =
  stroke(print.path, { fill: 'url(#icon-clay-print)' }) + stroke(print.light, { fill: 'var(--paper-dawn)', name: 'glaze', light: 0.8 });

/** At rest a print with its sign; as a hand comes near, the sign is written in it once more, and the light goes along the print's edge.
    ground: what the sign stands on, on a square of 40, with its light's edge named `glaze` */
export const inPrint = (name, ground = PRINT_GROUND) => ({
  defs: CLAY_PRINT,
  // The print is drawn on a square of 40
  art: (isMoving) => {
    const { sign, ...hand } = networks[name];
    return `<g transform="scale(.8)">${
      ground +
      `<g transform="translate(8 8) scale(.75)" fill="${PAPER}">${isMoving ? written(sign, name, hand) : sign}</g>`
    }</g>`;
  },
  move(hand) {
    hand.fade('glaze', [0.8, 0.38, 1, 0.8], 0.9);
    hand.write();
  },
});

export const youtubePrint = inPrint('youtube');
export const instagramPrint = inPrint('instagram');
export const facebookPrint = inPrint('facebook');
export const linkedinPrint = inPrint('linkedin');
export const emailPrint = inPrint('email');

/* ---------- What is chosen among answers: empty, and once it is put down (.icon-choice, icon.css) ---------- */

/** A frame, for one of those of which several may be chosen. */
export const frame = stroke(
  'M4.2 7.4Q4.3 3.7 7.6 3.5L25 2.8 22.6 3.4Q28.4 2.9 28.6 6.4L29.2 24 28.7 21.4 28.9 25.6Q28.9 28.8 25.6 29L8 29.6 10.8 29.1Q3.8 29.6 3.7 26L3.4 15ZM6.5 7.6L6 24.8Q6 27 8.2 27L24.7 26.5Q26.6 26.4 26.6 24.7L26.1 7.2Q26 5.4 24.2 5.4L8.5 5.8Q6.5 5.8 6.5 7.6Z',
);

/** The brush's tick: down, and up in one go, its hairs leaving the paper one after another. */
export const tickHairs = (color, light, from = 0) =>
  hair('M8.4 17.6Q11.6 19.8 13.8 24Q18 15.8 25.4 9.4', { width: 1.8, color, from, to: 0.86 }) +
  hair('M7.4 16Q11.8 18.4 14 22.6Q19 13.4 27.6 6.6', { width: 2, color, from, to: 0.94 }) +
  hair('M9 15.4Q12.4 17.6 14 20.8Q19.6 11.4 29.6 4', { width: 1.6, color, from }) +
  hair('M16.2 21.8Q19.8 15.6 24.6 11.4', { width: 0.9, color: light, from: from + 0.25 });

/** A small leaf cut through by its vein: what stands before each line of an article's list (articles/look/Lists.jsx). In two pigments, a path each. */
export const leaf = {
  ink: 'M3 29Q6.2 25.5 7 21C3 7 17 8 28 2C27 19 19 26 10 23L22 10Q14 15 3 29Z',
  gold: 'M4 21Q1 9 19 7Q6 12 4 21ZM13 25Q23 21 27 9Q25 22 13 25Z',
};

/** The frame filled by a print in clay, and the tick left bare in it. */
export const tickInPrint = {
  art:
    frame +
    laid(`<g transform="translate(.9 .8) scale(.76)">${stroke(print.path, { fill: 'var(--clay-600)' })}${stroke(print.light, { fill: GOLD, light: 0.55 })}</g>`, 1.14) +
    laid(`<g transform="translate(-.2 1.2) scale(.92)">${tickHairs(PAPER, GOLD, 0.3)}</g>`),
  move() {},
};

/** A ring, for one of those of which only one is chosen, and a bead of clay pressed into it. */
export const beadInRing = {
  art:
    stroke('M15.8 2.6C24 2 29.6 8.4 29.4 16.2 29.2 24 23.4 29.6 15.6 29.4 8 29.2 2.4 23.6 2.6 15.6 2.8 8.4 8 3.2 15.8 2.6ZM16.2 4.8C9.4 4.8 5 9.6 5 16 5 22.6 9.6 27.2 16 27.2 22.6 27.2 27.2 22.8 27.2 16 27.2 9.6 22.6 4.8 16.2 4.8Z') +
    laid(
      stroke('M16.2 7.6C21.6 7.4 24.6 11.2 24.5 16 24.4 21.2 20.8 24.5 15.8 24.5 10.6 24.5 7.4 20.8 7.5 15.8 7.6 10.8 11.1 7.8 16.2 7.6Z', { fill: 'var(--clay-600)' }) +
        stroke('M10 14.6Q11 9.9 16.4 9.6 12.8 11 11.6 15.2 10.5 16.6 10 14.6Z', { fill: GOLD }),
      1.3,
    ),
  move() {},
};
