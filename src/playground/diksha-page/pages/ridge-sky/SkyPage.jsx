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
import { BLISS } from '../ridge/pictures.js';
import { RidgeHero } from '../ridge/RidgeHero.jsx';
import { RidgeMist } from '../ridge/RidgeMist.jsx';
import { SkyHour } from './SkyHour.jsx';
import { SkyRebirth } from './SkyRebirth.jsx';
import '../ridge/ridge.css';
import '../ridge/polished.css';
import './ridge-sky.css';

/**
 * The page of `ridge`, each of its paintings with the words of its hour in it: the vow on the dark slopes under the moon, the three facts in the evening sky, and the rebirth
 * where day breaks. No picture stands between two texts. The repairs of polished.css are on it, all but the first: here the vow stands nearer still.
 *
 * words:     every word of the page
 * paintings: as RidgePage's
 */
export function SkyPage({ words: given, paintings }) {
  const words = useMemo(() => laidOut(given), [given]);
  return (
    <main className="ridge ridge--vow-middle ridge--welcome-room ridge--know-row ridge--facts-grid ridge-sky">
      <div className="page-part"><RidgeHero words={words.hero} know={words.know} photo={BLISS} goldLine /></div>
      <div className="page-part ridge__before"><DkMoon words={words.what} layout="beside" range={paintings.night} /></div>
      <div className="page-part"><RidgeMist picture={paintings.mist} /></div>
      <div className="page-part ridge__after"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part ridge__morning"><DkPath words={words.path} drawings="petals" backdrop={paintings.morning} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" /></div>
      <div className="page-part"><DkGaze words={words.guru} request={words.request} photo={GAZE} top="straight" bottom="straight" /></div>
      <div className="page-part ridge-sky__facts">
        <SkyHour hour="evening" picture={paintings.evening}>
          <DkKnow words={words.know} form="row" surface="paper" top="full" />
        </SkyHour>
      </div>
      <div className="page-part ridge__after ridge__on"><DkLit words={words.remember} /></div>
      <div className="page-part ridge-sky__pillar"><DkInitiation words={words.initiation} form="shrine" painting={paintings.pillar ?? PILLAR} from="night" rebirth={false} clear /></div>
      <div className="page-part"><SkyRebirth words={words.initiation.rebirth} picture={paintings.firstLight} /></div>
      <div className="page-part ridge__after"><DkFaq words={words.faq} surface="sand" /></div>
      <div className="page-part ridge__last"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} bySense /></div>
    </main>
  );
}
