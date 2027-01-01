import { DkClosing } from '../../given/parts/DkClosing.jsx';
import { DkFaq } from '../../given/parts/DkFaq.jsx';
import { DkGuru } from '../../given/parts/DkGuru.jsx';
import { DkHero } from '../../given/parts/DkHero.jsx';
import { DkInitiation } from '../../given/parts/DkInitiation.jsx';
import { DkKnow } from '../../given/parts/DkKnow.jsx';
import { DkPath } from '../../given/parts/DkPath.jsx';
import { DkPrayer } from '../../given/parts/DkPrayer.jsx';
import { DkRemember } from '../../given/parts/DkRemember.jsx';
import { DkWelcome } from '../../given/parts/DkWelcome.jsx';
import { DkWhat } from '../../given/parts/DkWhat.jsx';
import { MarkRebirth } from './MarkRebirth.jsx';
import { MarkSign } from './MarkSign.jsx';
import { pictureOf, SEPIA } from './pictures.js';
import '../../given/nights.css';
import './mark.css';

export const theme = 'ember';

/**
 * The mark of ash. First the long day of preparation; then, late, the night in which it happens: "The Sacred Initiation", at whose end the three lines of the
 * rebirth are laid on in ash, and a point of gold comes that one doesn't draw oneself (MarkRebirth). The night runs on through the questions; then it is morning.
 */
export default function Mark({ words }) {
  const { hero, what, welcome, path, guru, request, prayer, know, remember, initiation, faq, closing } = words;
  return (
    <main className="mark-page">
      <div className="page-part">
        <DkHero words={hero} know={know} align="centre" photo={pictureOf('gurudev-folded-hands', { position: '50% 24%', positionNarrow: '47% 30%', lift: 0.1, liftNarrow: 0 })} />
      </div>
      <div className="page-part mark-page__what"><DkWhat words={what} painting={SEPIA} vow="pairs" /></div>
      <div className="page-part"><DkWelcome words={welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part"><DkPath words={path} backdrop={pictureOf('misty-mountains')} /></div>
      <div className="page-part"><DkPrayer words={prayer} form="beside" /></div>
      <div className="page-part"><DkGuru words={guru} request={request} side="end" sign={MarkSign} photo={pictureOf('satsang-hero', { position: '82% 22%' })} /></div>
      <div className="page-part"><DkKnow words={know} surface="sand" /></div>
      <div className="page-part"><DkRemember words={remember} surface="paper" /></div>
      <div className="page-part mark-page__initiation"><DkInitiation words={initiation} rebirth={false} /></div>
      <div className="page-part"><MarkRebirth {...initiation.rebirth} /></div>
      <div className="page-part"><DkFaq words={faq} surface="night" /></div>
      <div className="page-part"><DkClosing words={closing} painting={pictureOf('linga-no-ring')} /></div>
    </main>
  );
}
