import { DkClosing } from '../../given/parts/DkClosing.jsx';
import { DkFaq } from '../../given/parts/DkFaq.jsx';
import { DkGaze } from '../../given/parts/DkGaze.jsx';
import { DkHero } from '../../given/parts/DkHero.jsx';
import { DkInitiation } from '../../given/parts/DkInitiation.jsx';
import { DkKnow } from '../../given/parts/DkKnow.jsx';
import { DkLit } from '../../given/parts/DkLit.jsx';
import { DkPath } from '../../given/parts/DkPath.jsx';
import { DkPrayer } from '../../given/parts/DkPrayer.jsx';
import { DkWelcome } from '../../given/parts/DkWelcome.jsx';
import { DkWhat } from '../../given/parts/DkWhat.jsx';
import { GAZE, PILLAR, pictureOf } from '../../given/pictures.js';

export const theme = 'dusk';

/**
 * From silver to gold: the page begins without colour, in silver, and every night on it is warmer than the last. All its edges are straight.
 * A first version of the parts as they are (DIRECTIONS-4.md, `gold`); `DkWhat` stands where the great moon will be.
 */
export default function Gold({ words }) {
  return (
    <main>
      <div className="page-part"><DkHero words={words.hero} know={words.know} photo={pictureOf('gurudev-silent-night')} /></div>
      <div className="page-part"><DkWhat words={words.what} vow="lamp" /></div>
      <div className="page-part"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part"><DkPath words={words.path} drawings="petals" backdrop={pictureOf('misty-mountains')} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" surface="sand" /></div>
      <div className="page-part"><DkGaze words={words.guru} request={words.request} photo={GAZE} top="straight" /></div>
      <div className="page-part"><DkKnow words={words.know} surface="sand" /></div>
      <div className="page-part"><DkLit words={words.remember} photo={pictureOf('glimpse-offering', { position: '50% 86%', positionNarrow: '50% 86%' })} /></div>
      <div className="page-part"><DkInitiation words={words.initiation} form="shrine" painting={PILLAR} from="night" /></div>
      <div className="page-part"><DkFaq words={words.faq} surface="sand" /></div>
      <div className="page-part"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} /></div>
    </main>
  );
}
