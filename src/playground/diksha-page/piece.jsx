import { PAGES } from './given/pages.jsx';

/* How a page is added: README.md. Its folder in pages/ makes it a version; here it has its name and its note */
export default {
  part: ['diksha/page'],
  tab: 'The whole page',
  names: {
    line: 'The line stops where the Guru decides',
    moon: 'The waning moon',
    vow: 'The declaration',
    home: 'The lamp in the hall',
    hand: 'What falls from the hand',
  },
  notes: {
    line: 'The gold line of the Mahashivratri page leads through the three steps, with photographs left and right, and stops. After an open night a line comes down from the other side. Watch the line grow as you scroll, stop where the steps end, and then be drawn towards you by itself.',
    moon: 'On the way to Diksha the moon wanes, one moon over each step, each thinner than the last, until the night of the request, when it is dark; at the end it is found again, thin and new, on the head of Shiva. Watch one moon cross the path and wane as it goes.',
    vow: 'Diksha is a declaration, so the page is a vow: the Hindi and the English of the declaration fill the width in clay, very large, and every remembrance is a sentence and its meaning. Watch the declaration take its ink line by line, as someone says it.',
    home: 'The page stays in the night. Gurudev opens it by the fire; then three lamps burn down one thread, and at its end a light is lit in the hall of the ashram, in the valley. Watch the light go down the thread from lamp to lamp, and the lamp in the hall come on.',
    hand: 'As the page opens, gold falls once from a hand onto the name “Diksha”, and where it lands the name grows light. The three steps are three photographs of hands: folded, over a fire, serving. Further down one sees where the gold has landed, and the eight remembrances grow light there one after another. Watch the gold fall, slow down and hang still, as the camera saw it.',
  },
  on: ['paper'],
  wide: 'page',
  screen: true,
  tile: { width: 1130, height: 800 },
  versions: PAGES,
};
