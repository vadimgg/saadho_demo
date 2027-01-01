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
 * The small lamp: two days and two nights. The first night is lit from above, by the moon, the second from below, by a lamp that burns until the last word.
 * A first version of the parts as they are (DIRECTIONS-4.md, `lamp`); `DkWhat` stands where the moon will be, and the first screen's garden is a placeholder
 * (`6-4407` is not in the repository).
 */
export default function Lamp({ words }) {
  return (
    <main>
      <div className="page-part"><DkHero words={words.hero} know={words.know} photo={pictureOf('garden-satsang')} align="end" titleScale={1} /></div>
      <div className="page-part"><DkWhat words={words.what} vow="lamp" /></div>
      <div className="page-part"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part"><DkPath words={words.path} drawings="petals" backdrop={pictureOf('misty-mountains')} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" /></div>
      <div className="page-part"><DkGaze words={words.guru} request={words.request} photo={GAZE} top="straight" bottom="straight" /></div>
      <div className="page-part"><DkKnow words={words.know} form="columns" surface="sand" sheet /></div>
      <div className="page-part"><DkLit words={words.remember} photo={pictureOf('glimpse-swayambhu', { position: '50% 55%' })} form="middle" /></div>
      <div className="page-part"><DkInitiation words={words.initiation} form="shrine" painting={PILLAR} from="night" /></div>
      <div className="page-part"><DkFaq words={words.faq} surface="night" painted /></div>
      <div className="page-part"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} /></div>
    </main>
  );
}
