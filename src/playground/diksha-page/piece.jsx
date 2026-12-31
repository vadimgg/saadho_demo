import { PAGES } from './given/pages.jsx';

/* How a page is added: README.md. Its folder in pages/ makes it a version; here it has its name and its note */
export default {
  part: ['diksha/page'],
  tab: 'The whole page',
  names: {
    temple: 'The way to the temple door',
    home: 'The lamp before morning',
    two: 'Two become one',
    seed: 'A seed in the earth',
    stays: 'He stays, the words pass',
  },
  notes: {
    temple: 'The page is the walk to the place where Diksha is given. It begins with the temple seen from the hill, goes down the three steps, each a photograph a step lower, and stops at a closed door. Watch the door open onto the night inside, where the Linga stands.',
    home: 'The page begins at night over the valley of our footer, a lamp burning in the ashram’s hall, and ends by day in the same place. Each step has its lamp. Watch the night become morning, once, as you read about the Sacred Initiation.',
    two: 'The page is two halves, dark at the left and warm at the right, set on one painting of Shiva and Shakti; the words stand in line across the middle. Watch the line between the halves soften as you read down, until it is gone and there is one paper.',
    seed: 'One golden grain falls from a hand, goes down through three layers of earth and lies still, and opens into light where the Guru knows it is time. Watch the grain fall, and the light that comes up with the request.',
    stays: 'Gurudev is there from the first screen to the last (silent, listening, speaking, smiling) while wide sheets of paper with the words lie over him and lift away. Watch a sheet go up and him still there.',
  },
  on: ['paper'],
  wide: 'page',
  screen: true,
  tile: { width: 1130, height: 800 },
  versions: PAGES,
};
