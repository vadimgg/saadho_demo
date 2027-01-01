import { useMemo } from 'react';
import { DkClosing } from '../../given/parts/DkClosing.jsx';
import { DkFaq } from '../../given/parts/DkFaq.jsx';
import { DkGaze } from '../../given/parts/DkGaze.jsx';
import { DkInitiation } from '../../given/parts/DkInitiation.jsx';
import { DkKnow } from '../../given/parts/DkKnow.jsx';
import { DkLit } from '../../given/parts/DkLit.jsx';
import { DkMoon } from '../../given/parts/DkMoon.jsx';
import { DkPath } from '../../given/parts/DkPath.jsx';
import { DkPrayer } from '../../given/parts/DkPrayer.jsx';
import { DkWelcome } from '../../given/parts/DkWelcome.jsx';
import { laidOut, whole } from '../../given/lineBreaks.js';
import { GAZE, PILLAR, pictureOf } from '../../given/pictures.js';
import { ProgramHero } from '#sections/Hero/ProgramHero.jsx';
import fall from './falling-gold.webp';
import { LastWords } from './LastWords.jsx';
import './gold.css';

export const theme = 'dusk';

const PORTRAIT = pictureOf('gurudev-silent-night');
/** From the fingers to the flowers, on the page's own night, the gold falling down its middle (paint/fall.mjs): on a phone its sides go, and nothing of the fall. */
const FALL = { src: fall.src ?? fall, width: 2400, height: 1520, position: '50% 60%' };
/** Where the moon stands is said in gold.css: on a phone it hangs free, lower than the layout has it. */
const MOON_PLACE = { x: 'var(--gold-moon-x)', y: 'var(--gold-moon-y)' };

/**
 * From silver to gold: the page begins without colour, in silver, and every night on it is warmer than the last: the portrait and the moon, living green and skin, the falling gold,
 * the pillar of light. All its edges are straight, and the sections keep one room above and under them (gold.css).
 */
export default function Gold({ words: given }) {
  const laid = useMemo(() => laidOut(given), [given]);
  // The last words stand line under line, as the rebirth's do
  const words = { ...laid, closing: { lines: [<LastWords key="last" text={given.closing.lines[0]} />, laid.closing.lines[1]] } };
  return (
    <main>
      <div className="page-part"><Opening words={words.hero} know={words.know} /></div>
      <div className="page-part gold-moon"><DkMoon words={words.what} layout="left" place={MOON_PLACE} /></div>
      <div className="page-part"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part"><DkPath words={words.path} drawings="petals" backdrop={pictureOf('misty-mountains')} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" surface="sand" /></div>
      <div className="page-part"><DkGaze words={words.guru} request={words.request} photo={GAZE} top="straight" /></div>
      <div className="page-part gold-know"><DkKnow words={words.know} surface="sand" /></div>
      <div className="page-part gold-fall"><DkLit words={words.remember} photo={FALL} /></div>
      <div className="page-part"><DkInitiation words={words.initiation} form="shrine" painting={PILLAR} from="night" /></div>
      <div className="page-part"><DkFaq words={words.faq} surface="sand" /></div>
      <div className="page-part gold-end"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} /></div>
    </main>
  );
}

/** The site's first screen with the portrait, black and white; of the three facts only their names. */
const Opening = ({ words: { heading, lines, button }, know }) => (
  <ProgramHero
    content={{ photo: PORTRAIT, title: heading, lede: lines.map(whole).join(' ') }}
    cta={{ label: button.label, href: button.to }}
    facts={know.items.map(({ title }) => ({ label: know.heading, value: title }))}
    factsLabel={know.heading}
  />
);
