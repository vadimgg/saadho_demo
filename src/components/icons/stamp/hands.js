import { GOLD, group, HOME, pose } from '#components/icons/strokes.js';

/*
  What the hands of the sets (../sets.js) have in common. A drawing is written as the site's are (components/icons/strokes.js). Its strokes have the
  names the site's have, so it moves as the site's does; a stroke it hasn't got stays out of the movement.
*/

/** A drawing that moves as `own` does, one of the site's (brushDrawings.js), or in a way of its own. */
export const like = (own, art, move = own.move) => ({ art, move });

/** An even line, round at its ends. */
export const line = (d, { width, name }) =>
  `<path${name ? ` data-stroke="${name}"` : ''} fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;

export const dot = (x, y, r, fill = 'currentColor') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

/** A bead of gold. */
export const bead = (x, y, r = 2.8) => dot(x, y, r, GOLD);

/** What is kept is painted full: whoever has it says so (--icon-filled: components/icons/icon.css). */
export const paint = (d, fill = 'currentColor') => `<path data-stroke="paint" fill="${fill}" style="opacity:var(--icon-filled,0)" d="${d}"/>`;

/** Of a switch: seen only while it is on; and what goes across with it, so far. */
export const whenOn = (art) => `<g style="opacity:var(--icon-filled)">${art}</g>`;
export const across = (art, far) => `<g style="transform:translateX(calc(${far}px * var(--icon-across)))">${art}</g>`;

/** An answer's mark (components/icons/icon.css, .icon-choice): what it is drawn on, and what is put down as it is chosen. It moves by its own press, and not as a hand comes near. */
export const answer = (empty, chosen) => ({ art: empty + chosen, move() {} });

/** Play, and the two bars it is for a moment while a hand is near. */
export const playOf = (triangle, first, last) => (isMoving) => group('triangle', triangle) + (isMoving ? group('bars', first + last, 0) : '');

/** Two beads on two lines, which slide past each other: what narrows a list. */
export const slide = (far = 5) => (hand) => {
  hand.pulse('near', `translate(${far}px,0px)`, 1.15);
  hand.pulse('far', `translate(${-far}px,0px)`, 1.15, 0.12);
};

/* ---------- The networks' signs: their shapes are given, whoever draws them ---------- */

const NETWORKS = {
  youtube: ({ path, full }) =>
    path('M8 6.6Q16 6 24 6.6C28.4 7 29.4 9.4 29.5 16C29.4 22.6 28.4 25 24 25.4Q16 26 8 25.4C3.6 25 2.6 22.6 2.5 16C2.6 9.4 3.6 7 8 6.6Z') + full('M13.6 11.6L20.8 16L13.6 20.4Z', 'triangle'),
  instagram: ({ path, point }) =>
    path('M10.4 3.6Q16 3.2 21.6 3.6C26.2 3.8 28.2 5.8 28.4 10.4Q28.8 16 28.4 21.6C28.2 26.2 26.2 28.2 21.6 28.4Q16 28.8 10.4 28.4C5.8 28.2 3.8 26.2 3.6 21.6Q3.2 16 3.6 10.4C3.8 5.8 5.8 3.8 10.4 3.6Z') +
    path('M16 10.4C19.3 10.4 21.6 12.8 21.6 16C21.6 19.3 19.2 21.6 16 21.6C12.8 21.6 10.4 19.2 10.4 16C10.4 12.7 12.8 10.4 16 10.4Z', 'lens') +
    point(23, 9, 'flash'),
  facebook: ({ path }) => path('M22.4 4.4C16.8 3.2 14.4 5.8 14.4 10.6L14.4 28.4') + path('M8.8 15.6L21.4 15.6'),
  linkedin: ({ path, point }) => path('M6.6 13L6.6 27') + point(6.6, 6.4, 'dot') + group('arch', path('M14.4 13L14.4 27') + path('M14.4 19.4C14.6 11.4 26 10.8 26 19.4L26 27')),
  email: ({ path }) => path('M3.4 7.2Q16 6.8 28.6 7.2Q29 16 28.6 24.8Q16 25.2 3.4 24.8Q3 16 3.4 7.2Z', 'body') + path('M4 8L16 17.8L28 8', 'flap'),
};

/** An envelope of a few lines lifts its flap a little, and is an envelope all the while. */
const liftFlap = (hand) => {
  hand.move('flap', ['scaleY(1)', 'scaleY(.5)', 'scaleY(1.1)', 'scaleY(1)'], 1.15, { about: 'top' });
  hand.pulse('body', 'translate(0px,1px)', 1.15);
};

/** How the others move: the triangle leans on, the lens closes and opens, the letter turns, the dot jumps. */
const MOVES = {
  youtube: (hand) => hand.move('triangle', [HOME, pose(-0.8), pose(2, 0, 1.12), HOME], 1.14, { at: 0.05 }),
  instagram: (hand) => {
    hand.move('lens', [HOME, pose(0, 0, 0.68), pose(0, 0, 1.06), HOME], 1.05, { at: 0.06 });
    hand.pulse('flash', pose(0, 0, 1.45), 0.63, 0.18);
  },
  facebook: (hand) => hand.move('sign', [HOME, pose(0, -0.3, 1.04, -6), pose(0, -1.3, 1.04, 1.5), HOME], 1.23),
  linkedin: (hand) => {
    hand.move('dot', [HOME, pose(0, 1.1, 0.9), pose(0, -4, 1.12), pose(0, 0.25), HOME], 1.15, { at: 0.05 });
    hand.move('arch', ['scaleY(1)', 'scaleY(.79)', 'scaleY(1.07)', 'scaleY(1)'], 1.08, { at: 0.14, about: 'bottom' });
  },
  email: liftFlap,
};

/**
 * The five in one hand.
 * hand:  { path(d, name): a stroke, full(d, name): a small shape filled, point(x, y, name): a dot }
 * place: (sign) => the drawing: what the sign lies on, and how large it is there
 */
export const networksBy = (hand, place) => Object.fromEntries(Object.entries(NETWORKS).map(([name, draw]) => [name, { art: place(group('sign', draw(hand))), move: MOVES[name] }]));
