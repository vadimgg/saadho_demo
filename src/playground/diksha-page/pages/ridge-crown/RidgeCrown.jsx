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
import { laidOut } from '../../given/lineBreaks.js';
import { GAZE, PILLAR, pictureOf } from '../../given/pictures.js';
import { BLISS, HOURS, MIST, MORNING } from '../ridge/pictures.js';
import { RidgeHero } from '../ridge/RidgeHero.jsx';
import { RidgeHour } from '../ridge/RidgeHour.jsx';
import { RidgeMist } from '../ridge/RidgeMist.jsx';
import '../ridge/ridge.css';
import { CrownDawn } from './CrownDawn.jsx';
import { DAY_MOON } from './pictures.js';
import './ridge-crown.css';

export const theme = 'dusk';

/** The paintings that another painter's may take the place of, if their highest peak stands where it does here. Those of the last dawn: pictures.js, DAWN. */
const PAINTINGS = { mist: MIST, morning: MORNING, evening: HOURS.evening };

/**
 * The page of `ridge` (RidgePage.jsx), with the moon going through all of it as in the month before Mahashivratri: full over the mountains, half in the morning sky over the path,
 * gone in the evening; and at first light, after the rebirth, the last thin one lies on the highest summit, as it lies on Shiva's head. He isn't drawn, and nothing says so.
 */
export default function RidgeCrown({ words: given }) {
  const words = useMemo(() => laidOut(given), [given]);
  return (
    <main className="ridge">
      <div className="page-part"><RidgeHero words={words.hero} know={words.know} photo={BLISS} /></div>
      <div className="page-part ridge__before"><DkMoon words={words.what} layout="beside" /></div>
      <div className="page-part"><RidgeMist picture={PAINTINGS.mist} /></div>
      <div className="page-part ridge__after"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part ridge__morning ridge-crown__morning">
        <DkPath words={words.path} drawings="petals" backdrop={PAINTINGS.morning} />
        <img className="ridge-crown__day-moon" {...DAY_MOON} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" /></div>
      <div className="page-part"><DkGaze words={words.guru} request={words.request} photo={GAZE} top="straight" bottom="straight" /></div>
      <div className="page-part ridge__before"><DkKnow words={words.know} form="columns" surface="paper" /></div>
      <div className="page-part"><RidgeHour hour="evening" picture={PAINTINGS.evening} /></div>
      <div className="page-part ridge__after ridge__on"><DkLit words={words.remember} /></div>
      <div className="page-part ridge__before"><DkInitiation words={words.initiation} form="shrine" painting={PILLAR} from="night" /></div>
      <div className="page-part"><CrownDawn /></div>
      <div className="page-part ridge__after"><DkFaq words={words.faq} surface="sand" /></div>
      <div className="page-part ridge__last"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} /></div>
    </main>
  );
}
