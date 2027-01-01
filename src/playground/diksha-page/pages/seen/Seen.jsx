import '../../given/nights.css';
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
import { FIRST, picture } from './pictures.js';
import { SeenGaze } from './SeenGaze.jsx';

export const theme = 'grove';

/** The painting on this page's green: without the slate it names as its own night. */
const FACE = { ...picture('shiva-shakti-face'), night: undefined };
const WELCOME = { ...picture('sangha-bow'), position: '65% 40%' };

/**
 * He sees you. In the first screen his eyes are closed. Further down, where "The Guru knows when you are ready", a line of light opens in the dark, and he is
 * looking (SeenGaze). Everything else is the program pages' own: a long day with this one moment of dark in it.
 */
export default function Seen({ words }) {
  return (
    <main>
      <div className="page-part"><DkHero words={words.hero} know={words.know} photo={FIRST} align="centre" /></div>
      <div className="page-part"><DkWhat words={words.what} painting={FACE} vow="pairs" /></div>
      <div className="page-part"><DkWelcome words={words.welcome} photo={WELCOME} form="sheet" /></div>
      <div className="page-part"><DkPath words={words.path} drawings="petals" backdrop={picture('misty-mountains')} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" /></div>
      <div className="page-part"><SeenGaze guru={words.guru} request={words.request} /></div>
      <div className="page-part"><DkKnow words={words.know} surface="sand" /></div>
      <div className="page-part"><DkRemember words={words.remember} /></div>
      <div className="page-part"><DkInitiation words={words.initiation} form="clay" surface="sand" /></div>
      <div className="page-part"><DkFaq words={words.faq} /></div>
      <div className="page-part"><DkClosing words={words.closing} painting={picture('linga-no-ring')} /></div>
    </main>
  );
}
