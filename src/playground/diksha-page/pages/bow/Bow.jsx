import { DkClosing } from '../../given/parts/DkClosing.jsx';
import { DkFaq } from '../../given/parts/DkFaq.jsx';
import { DkHero } from '../../given/parts/DkHero.jsx';
import { DkInitiation } from '../../given/parts/DkInitiation.jsx';
import { DkKnow } from '../../given/parts/DkKnow.jsx';
import { DkPath } from '../../given/parts/DkPath.jsx';
import { DkPrayer } from '../../given/parts/DkPrayer.jsx';
import { DkRemember } from '../../given/parts/DkRemember.jsx';
import { DkWelcome } from '../../given/parts/DkWelcome.jsx';
import { DkWhat } from '../../given/parts/DkWhat.jsx';
import { BowPassage } from './BowPassage.jsx';
import { pictureOf } from './photos.js';

export const theme = 'dusk';

/**
 * The bow. In the middle of the page one reads the passage of the Guru from his face down to the ground at his feet, where the request lies (BowPassage), and rises
 * into the light of what follows. All else are the parts the designs share.
 */
export default function Bow({ words }) {
  return (
    <main className="bow-page">
      <div className="page-part"><DkHero words={words.hero} know={words.know} photo={pictureOf('garden-satsang', { position: '55% 30%', positionNarrow: '66% 30%' })} /></div>
      <div className="page-part"><DkWhat words={words.what} painting={pictureOf('shiva-shakti-linga')} /></div>
      <div className="page-part"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-bow', { position: '65% 40%' })} /></div>
      <div className="page-part"><DkPath words={words.path} drawings="petals" backdrop={pictureOf('misty-mountains')} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" /></div>
      <div className="page-part"><BowPassage id="request" {...words.guru} request={words.request} /></div>
      <div className="page-part"><DkKnow words={words.know} surface="sand" /></div>
      <div className="page-part"><DkRemember words={words.remember} /></div>
      <div className="page-part"><DkInitiation words={words.initiation} form="clay" /></div>
      <div className="page-part"><DkFaq words={words.faq} /></div>
      <div className="page-part"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} /></div>
    </main>
  );
}
