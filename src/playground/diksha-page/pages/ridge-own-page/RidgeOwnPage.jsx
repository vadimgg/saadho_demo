import { useMemo } from 'react';
import { DkClosing } from '../../given/parts/DkClosing.jsx';
import { DkFaq } from '../../given/parts/DkFaq.jsx';
import { DkGaze } from '../../given/parts/DkGaze.jsx';
import { DkInitiation } from '../../given/parts/DkInitiation.jsx';
import { DkKnow } from '../../given/parts/DkKnow.jsx';
import { DkLit } from '../../given/parts/DkLit.jsx';
import { DkPrayer } from '../../given/parts/DkPrayer.jsx';
import { DkWelcome } from '../../given/parts/DkWelcome.jsx';
import { laidOut } from '../../given/lineBreaks.js';
import { GAZE, pictureOf } from '../../given/pictures.js';
import { BLISS } from '../ridge/pictures.js';
import { RidgeHero } from '../ridge/RidgeHero.jsx';
import '../ridge/ridge.css';
import '../ridge/polished.css';
import { OwnWhat } from '../ridge-own/OwnWhat.jsx';
import { byItself } from '../ridge-own-plays/byItself.js';
import { byScroll } from '../ridge-own-scroll/byScroll.js';
import { ASH, DAWN, DAY, EVENING, MORNING, NIGHT } from './pictures.js';
import { PaintedDay } from './PaintedDay.jsx';
import { PaintedHour } from './PaintedHour.jsx';
import { PaintedLight } from './PaintedLight.jsx';
import { PaintedPath } from './PaintedPath.jsx';

export const theme = 'dusk';

/** What paints the night of "What is Diksha?": the clock, or the scrolling. */
const PACES = {
  itself: { pace: byItself, stay: '90svh' },
  scroll: { pace: byScroll, stay: '82svh' },
};

/**
 * The painted page: one hand from the first screen to the last, in oil.
 *
 * What it does:     one lets go of one's own light, and is given another.
 * Its night:        Mahashivratri's, without a moon. It comes twice: by the brush at the top, and as evening over the real range before the remembrances.
 * Its words:        calm type on paper or on the night, never on a picture that says something; the picture comes after the words it belongs to.
 * Its light:        night, day, the garden, evening, night, the light of the initiation, first light, sand, paper.
 * Its special part: three lines of ash. They are left where the moon was; they are the ground under the three steps; and at the end Shiva wears them.
 * What it's told with: the one range, at its hours, and ash.
 *
 * pace: 'itself' (default) or 'scroll': what paints "What is Diksha?"
 */
export default function RidgeOwnPage({ words: given, pace = 'itself' }) {
  const words = useMemo(() => laidOut(given), [given]);
  return (
    <main className="ridge ridge--welcome-room ridge--know-row ridge--facts-grid">
      <div className="page-part own-what-over"><RidgeHero words={words.hero} know={words.know} photo={BLISS} /></div>
      <div className="page-part"><OwnWhat words={words.what} flow={PACES[pace]} /></div>
      <div className="page-part"><PaintedDay picture={DAY} /></div>
      <div className="page-part ridge__after"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part"><PaintedPath words={words.path} range={MORNING} ash={ASH} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" /></div>
      <div className="page-part"><DkGaze words={words.guru} request={words.request} photo={GAZE} top="straight" bottom="straight" /></div>
      <div className="page-part ridge__before"><DkKnow words={words.know} form="row" surface="paper" top="full" /></div>
      <div className="page-part"><PaintedHour hour="evening" picture={EVENING} /></div>
      <div className="page-part ridge__after ridge__on"><DkLit words={words.remember} /></div>
      <div className="page-part ridge__before"><DkInitiation words={words.initiation} form="shrine" scene={<PaintedLight {...NIGHT} />} from="night" /></div>
      <div className="page-part"><PaintedHour hour="dawn" picture={DAWN} /></div>
      <div className="page-part ridge__after"><DkFaq words={words.faq} surface="sand" /></div>
      <div className="page-part ridge__last"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} bySense /></div>
    </main>
  );
}
