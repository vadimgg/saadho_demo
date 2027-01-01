import { useMemo } from 'react';
import { DkClosing } from '../../given/parts/DkClosing.jsx';
import { DkFaq } from '../../given/parts/DkFaq.jsx';
import { DkGaze } from '../../given/parts/DkGaze.jsx';
import { DkKnow } from '../../given/parts/DkKnow.jsx';
import { DkLit } from '../../given/parts/DkLit.jsx';
import { DkMoon } from '../../given/parts/DkMoon.jsx';
import { DkPath } from '../../given/parts/DkPath.jsx';
import { DkPrayer } from '../../given/parts/DkPrayer.jsx';
import { DkWelcome } from '../../given/parts/DkWelcome.jsx';
import { laidOut } from '../../given/lineBreaks.js';
import { GAZE, pictureOf } from '../../given/pictures.js';
import { BLISS } from '../ridge/pictures.js';
import { RidgeHero } from '../ridge/RidgeHero.jsx';
import { RidgeHour } from '../ridge/RidgeHour.jsx';
import { RidgeMist } from '../ridge/RidgeMist.jsx';
import '../ridge/ridge.css';
import { FaceInitiation } from './FaceInitiation.jsx';
import { PAINTINGS } from './pictures.js';

export const theme = 'dusk';

/**
 * The page of `ridge`, its Sacred Initiation built as "What is Diksha?" was: the same mountains by night, and light behind them again. Whoever saw the moon rise there waits for it;
 * instead the light comes up on Shiva and Shakti, one face, and the moon is in his hair. The pillar of light is not here: he is in its place.
 */
export default function RidgeFace({ words: given }) {
  const words = useMemo(() => laidOut(given), [given]);
  return (
    <main className="ridge">
      <div className="page-part"><RidgeHero words={words.hero} know={words.know} photo={BLISS} /></div>
      <div className="page-part ridge__before"><DkMoon words={words.what} layout="beside" range={PAINTINGS.night} /></div>
      <div className="page-part"><RidgeMist picture={PAINTINGS.mist} /></div>
      <div className="page-part ridge__after"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part ridge__morning"><DkPath words={words.path} drawings="petals" backdrop={PAINTINGS.morning} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" /></div>
      <div className="page-part"><DkGaze words={words.guru} request={words.request} photo={GAZE} top="straight" bottom="straight" /></div>
      <div className="page-part ridge__before"><DkKnow words={words.know} form="columns" surface="paper" /></div>
      <div className="page-part"><RidgeHour hour="evening" picture={PAINTINGS.evening} /></div>
      <div className="page-part ridge__after ridge__on"><DkLit words={words.remember} /></div>
      <div className="page-part ridge__before"><FaceInitiation words={words.initiation} range={PAINTINGS.night} lit={PAINTINGS.nightLit} /></div>
      <div className="page-part"><RidgeHour hour="first-light" picture={PAINTINGS.firstLight} /></div>
      <div className="page-part ridge__after"><DkFaq words={words.faq} surface="sand" /></div>
      <div className="page-part ridge__last"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} /></div>
    </main>
  );
}
