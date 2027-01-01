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
 * One night, one morning: after the day it gets dark only once, deeper and deeper, until the light stands up in it (the pillar); from there on it stays day.
 * A first version of the parts as they are (DIRECTIONS-4.md, `dawn`); `DkWhat` stands where the moon's section will be, and a crossing where the sunrise will be.
 */
export default function Dawn({ words }) {
  return (
    <main>
      <div className="page-part"><DkHero words={words.hero} know={words.know} photo={pictureOf('gurudev-silent-night')} /></div>
      <div className="page-part"><DkWhat words={words.what} vow="lamp" /></div>
      <div className="page-part"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part"><DkPath words={words.path} drawings="petals" backdrop={pictureOf('misty-mountains')} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" /></div>
      <div className="page-part"><DkCrossing from="paper" to="slate" tone="dusk" /></div>
      <div className="page-part"><DkGaze words={words.guru} request={words.request} photo={GAZE} /></div>
      <div className="page-part"><DkKnow words={words.know} form="night" /></div>
      <div className="page-part"><DkLit words={words.remember} surface="deep" /></div>
      <div className="page-part"><DkInitiation words={words.initiation} form="shrine" painting={PILLAR} from="deep" /></div>
      <div className="page-part"><DkCrossing from="slate" to="sand" tone="gold" /></div>
      <div className="page-part"><DkFaq words={words.faq} surface="sand" /></div>
      <div className="page-part"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} /></div>
    </main>
  );
}
