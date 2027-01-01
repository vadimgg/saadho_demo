import { DkClosing } from '../../given/parts/DkClosing.jsx';
import { DkCrossing } from '../../given/parts/DkCrossing.jsx';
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
 * The same mountains: one range at three hours, under the moon, in the morning, and at night with the light standing on it.
 * A first version of the parts as they are (DIRECTIONS-4.md, `ridge`); `DkWhat` stands where the moon over the range will be, and the mist is a crossing.
 */
export default function Ridge({ words }) {
  return (
    <main>
      <div className="page-part"><DkHero words={words.hero} know={words.know} photo={pictureOf('gurudev-speaking', { position: '60% 30%', positionNarrow: '74% 30%' })} /></div>
      <div className="page-part"><DkWhat words={words.what} vow="lamp" /></div>
      <div className="page-part"><DkCrossing from="slate" to="paper" tone="stone" /></div>
      <div className="page-part"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part"><DkPath words={words.path} drawings="petals" backdrop={pictureOf('misty-mountains')} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" /></div>
      <div className="page-part"><DkGaze words={words.guru} request={words.request} photo={GAZE} top="straight" bottom="straight" /></div>
      <div className="page-part"><DkKnow words={words.know} form="columns" surface="paper" /></div>
      <div className="page-part"><DkCrossing from="paper" to="slate" tone="stone" height="clamp(18.75rem, 36vw, 36rem)" /></div>
      <div className="page-part"><DkLit words={words.remember} /></div>
      <div className="page-part"><DkInitiation words={words.initiation} form="shrine" painting={PILLAR} from="night" /></div>
      <div className="page-part"><DkCrossing from="slate" to="sand" tone="stone" height="clamp(16rem, 30vw, 30rem)" /></div>
      <div className="page-part"><DkFaq words={words.faq} surface="sand" /></div>
      <div className="page-part"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} /></div>
    </main>
  );
}
