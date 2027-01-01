import { useMemo } from 'react';
import { DkClosing } from '../../given/parts/DkClosing.jsx';
import { DkFaq } from '../../given/parts/DkFaq.jsx';
import { DkInitiation } from '../../given/parts/DkInitiation.jsx';
import { DkKnow } from '../../given/parts/DkKnow.jsx';
import { DkLit } from '../../given/parts/DkLit.jsx';
import { DkMoon } from '../../given/parts/DkMoon.jsx';
import { DkPath } from '../../given/parts/DkPath.jsx';
import { DkPrayer } from '../../given/parts/DkPrayer.jsx';
import { DkWelcome } from '../../given/parts/DkWelcome.jsx';
import { laidOut } from '../../given/lineBreaks.js';
import { pictureOf } from '../../given/pictures.js';
import { BLISS } from '../ridge/pictures.js';
import { RidgeHero } from '../ridge/RidgeHero.jsx';
import { RidgeHour } from '../ridge/RidgeHour.jsx';
import { RidgeMist } from '../ridge/RidgeMist.jsx';
import '../ridge/ridge.css';
import '../ridge/polished.css';
import { DayGaze } from './DayGaze.jsx';
import { GARDEN, PAINTINGS } from './pictures.js';
import './ridge-day.css';

export const theme = 'dusk';

/**
 * One whole day: the page of `ridge`, and its light goes round once, from night to dawn. Gurudev sits at midday, where `ridge` has a night; from his feet to the evening's
 * mountains it grows late without a step (`ridge-day__late` is one ground under three sections), and the night is darkest just before the Initiation.
 */
export default function RidgeDay({ words: given }) {
  const words = useMemo(() => laidOut(given), [given]);
  return (
    <main className="ridge ridge--polished ridge-day">
      <div className="page-part"><RidgeHero words={words.hero} know={words.know} photo={BLISS} goldLine /></div>
      <div className="page-part ridge__before"><DkMoon words={words.what} layout="beside" range={PAINTINGS.night} /></div>
      <div className="page-part ridge-day__mist"><RidgeMist picture={PAINTINGS.mist} /></div>
      <div className="page-part ridge__after ridge-day__morning"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part ridge__morning"><DkPath words={words.path} drawings="petals" backdrop={PAINTINGS.morning} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" /></div>
      <div className="ridge-day__late">
        <div className="page-part"><DayGaze words={words.guru} request={words.request} photo={GARDEN} /></div>
        <div className="page-part ridge-day__know"><DkKnow words={words.know} form="row" surface="paper" /></div>
        <div className="page-part"><RidgeHour hour="evening" picture={PAINTINGS.evening} /></div>
      </div>
      <div className="page-part ridge__after ridge__on"><DkLit words={words.remember} surface="deep" /></div>
      <div className="page-part ridge__before"><DkInitiation words={words.initiation} form="shrine" painting={PAINTINGS.pillar} from="deep" clear /></div>
      <div className="page-part"><RidgeHour hour="first-light" picture={PAINTINGS.firstLight} /></div>
      <div className="page-part ridge__after"><DkFaq words={words.faq} surface="sand" /></div>
      <div className="page-part ridge__last"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} bySense /></div>
    </main>
  );
}
