import '../../given/nights.css';
import { DkClosing } from '../../given/parts/DkClosing.jsx';
import { DkFaq } from '../../given/parts/DkFaq.jsx';
import { DkGuru } from '../../given/parts/DkGuru.jsx';
import { DkHero } from '../../given/parts/DkHero.jsx';
import { DkInitiation } from '../../given/parts/DkInitiation.jsx';
import { DkKnow } from '../../given/parts/DkKnow.jsx';
import { DkPath } from '../../given/parts/DkPath.jsx';
import { DkPrayer } from '../../given/parts/DkPrayer.jsx';
import { DkWelcome } from '../../given/parts/DkWelcome.jsx';
import { DkWhat } from '../../given/parts/DkWhat.jsx';
import { BesideWalk } from './BesideWalk.jsx';
import { AMBER_LINGA, GARDEN, GREETING, LAMPLIGHT, LINGA, MOUNTAINS, TRIPUNDRA } from './pictures.js';

export const theme = 'earth';

/**
 * Diksha as two who go the same way. All of the page is the program pages' own (given/parts), in a night of earth brown; one part is its own, the eight remembrances
 * (BesideWalk): somebody stands alone in the mist, and as it lifts one sees who has been beside them.
 */
export default function Beside({ words }) {
  const { hero, what, welcome, path, prayer, guru, know, remember, initiation, faq, closing, request } = words;
  return (
    <main className="beside">
      <div className="page-part"><DkHero words={hero} know={know} photo={GARDEN} /></div>
      <div className="page-part"><DkWhat words={what} painting={TRIPUNDRA} /></div>
      <div className="page-part"><DkWelcome words={welcome} photo={GREETING} /></div>
      <div className="page-part"><DkPath words={path} drawings="petals" backdrop={MOUNTAINS} /></div>
      <div className="page-part"><DkPrayer words={prayer} /></div>
      <div className="page-part"><DkGuru words={guru} request={request} photo={LAMPLIGHT} /></div>
      <div className="page-part"><DkKnow words={know} /></div>
      <div className="page-part"><BesideWalk id="remember" words={remember} /></div>
      <div className="page-part"><DkInitiation words={initiation} painting={AMBER_LINGA} /></div>
      <div className="page-part"><DkFaq words={faq} /></div>
      <div className="page-part"><DkClosing words={closing} painting={LINGA} /></div>
    </main>
  );
}
