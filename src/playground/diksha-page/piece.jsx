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
    line: 'The gold line of the Mahashivratri page leads through the three steps, with photographs left and right, and stops. After an open night with only a few words in it, a second line rises to meet you from the other side. Watch the light at the end of the line go down with you as you scroll and stay behind where the steps end; past the button, wait a moment, and the other line comes up by itself.',
    moon: 'The full moon stands in the clouds over “What is Diksha?”. Over the three steps it wanes, until it is dark where the request is made; at the end it is found again, thin and new, on the head of Shiva. Watch one moon cross the path, light the clouds and leave each step its light, and then the last of it go out.',
    vow: 'Diksha is a declaration, so the page is a vow: one hears it at the beginning, in Hindi and English, very large on clay, and speaks it at the end, in the window of the request. Watch the words take their ink as someone says them, and each sentence of the window as you confirm it.',
    home: 'The page stays in the night. Gurudev opens it by the fire; then three lamps burn down one thread, and at its end a light is lit in the hall of the ashram, in the valley. Watch the light go down the thread from lamp to lamp, and the lamp in the hall come on.',
    hand: 'As the page opens, gold falls once from a hand onto the name “Diksha”, and where it lands the name grows light. The three steps are three photographs of hands: folded, over a fire, serving. Further down one sees where the gold has landed, and the eight remembrances grow light there one after another. Watch the gold fall, slow down and hang still, as the camera saw it.',
  },
  on: ['paper'],
  wide: 'page',
  screen: true,
  tile: { width: 1130, height: 800 },
  versions: PAGES,
};
