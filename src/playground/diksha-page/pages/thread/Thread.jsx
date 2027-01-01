import { DkFaq } from '../../given/parts/DkFaq.jsx';
import { DkGuru } from '../../given/parts/DkGuru.jsx';
import { DkHero } from '../../given/parts/DkHero.jsx';
import { DkInitiation } from '../../given/parts/DkInitiation.jsx';
import { DkKnow } from '../../given/parts/DkKnow.jsx';
import { DkPrayer } from '../../given/parts/DkPrayer.jsx';
import { DkRemember } from '../../given/parts/DkRemember.jsx';
import { DkWelcome } from '../../given/parts/DkWelcome.jsx';
import { DkWhat } from '../../given/parts/DkWhat.jsx';
import { picture } from './pictures.js';
import { ThreadPath } from './ThreadPath.jsx';
import { ThreadSign } from './ThreadSign.jsx';
import { ThreadTied } from './ThreadTied.jsx';
import garden from './hero.webp';
import './thread.css';

export const theme = 'dusk';
export const marks = 'leaf-gold';

// Where Gurudev stands in each, for a laptop and a phone. Placeholders all of them
// (`seva-garden` without its right quarter, where a face looks out of the branches the words stand on)
const HERO = { ...picture('seva-garden'), src: garden.src ?? garden, width: 1800, height: 1600, position: '50% 20%', positionNarrow: '46% 20%' };
const WELCOME = { ...picture('sangha-bow'), position: '30% 42%' };
const GURU = { ...picture('garden-satsang'), position: '50% 20%', positionNarrow: '72% 20%' };

/**
 * The thread. The three steps wind the red and yellow thread round a tree, as threads are wound round trees in India; after the third it hangs loose. At the end of the page
 * it is tied: the knot isn't one's own to tie. Everything else is the program pages' own.
 */
export default function Thread({ words }) {
  return (
    <main>
      <div className="page-part"><DkHero words={words.hero} know={words.know} photo={HERO} align="end" /></div>
      <div className="page-part"><DkWhat words={words.what} painting={picture('shiva-shakti-linga')} /></div>
      <div className="page-part"><DkWelcome words={words.welcome} photo={WELCOME} /></div>
      <div className="page-part"><ThreadPath id="path" {...words.path} /></div>
      <div className="page-part thread-after"><DkPrayer words={words.prayer} /></div>
      <div className="page-part"><DkGuru words={words.guru} request={words.request} photo={GURU} sign={(is) => <ThreadSign {...is} />} /></div>
      <div className="page-part"><DkKnow words={words.know} surface="night" /></div>
      <div className="page-part"><DkRemember words={words.remember} surface="sand" /></div>
      <div className="page-part"><DkInitiation words={words.initiation} painting={picture('shiva-shakti-face')} /></div>
      <div className="page-part"><DkFaq words={words.faq} surface="night" /></div>
      <div className="page-part"><ThreadTied {...words.closing} /></div>
    </main>
  );
}
