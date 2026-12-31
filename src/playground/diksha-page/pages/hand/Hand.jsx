import { ProgramClosing } from '#sections/Closing/ProgramClosing.jsx';
import { ProcessLine } from '#sections/Process/ProcessLine.jsx';
import { VerseChant } from '#sections/Verse/VerseChant.jsx';
import { HandAsk } from './HandAsk.jsx';
import { HandGuru } from './HandGuru.jsx';
import { HandHero } from './HandHero.jsx';
import { HandPath } from './HandPath.jsx';
import { HandRemember } from './HandRemember.jsx';
import { HandWelcome } from './HandWelcome.jsx';
import { HandWhat } from './HandWhat.jsx';
import { picture } from './pictures.js';
import { unsigned } from './unsigned.js';

export const theme = 'nightfall';
export const marks = 'leaf-gold';

const MOUNTAINS = picture('misty-mountains');
const LINGA = picture('linga-no-ring');

/**
 * What falls from the hand: something is given without a word. Gold falls from a hand onto the name of the page, and it grows light; further down is where it landed,
 * and the eight remembrances grow light there. Between them, hands: they fold, they reach into the fire, they serve. All else is the program pages' own.
 */
export default function Hand({ words }) {
  const { rebirth, ...initiation } = words.initiation;
  const parts = {
    hero: <HandHero words={words.hero} know={words.know} />,
    what: <HandWhat words={words.what} />,
    welcome: <HandWelcome words={words.welcome} />,
    path: <HandPath words={words.path} />,
    prayer: <ProcessLine id="prayer" title={words.prayer.heading} steps={words.prayer.items} backdrop={MOUNTAINS} ground drawings="petals" />,
    guru: <HandGuru words={words.guru} request={words.request} know={words.know} />,
    remember: <HandRemember words={words.remember} />,
    initiation: (
      <VerseChant
        id="initiation"
        title={initiation.heading}
        lines={[...initiation.paragraphs, rebirth.lead, ...rebirth.lines]}
        name={unsigned(rebirth.by)}
        mark="moon-over-waves-gold"
        markAbove
        size="highlight"
      />
    ),
    faq: <HandAsk words={words.faq} />,
    closing: <ProgramClosing painting={LINGA} text={words.closing.lines[0]} note={[words.closing.lines[1]]} />,
  };
  return (
    <main className="hand">
      {Object.entries(parts).map(([name, part]) => (
        <div key={name} className="page-part">{part}</div>
      ))}
    </main>
  );
}
