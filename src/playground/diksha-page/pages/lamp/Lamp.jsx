import { useMemo } from 'react';
import { DkClosing } from '../../given/parts/DkClosing.jsx';
import { DkFaq } from '../../given/parts/DkFaq.jsx';
import { DkGaze } from '../../given/parts/DkGaze.jsx';
import { DkHero } from '../../given/parts/DkHero.jsx';
import { DkInitiation } from '../../given/parts/DkInitiation.jsx';
import { DkKnow } from '../../given/parts/DkKnow.jsx';
import { DkLit } from '../../given/parts/DkLit.jsx';
import { DkMoon } from '../../given/parts/DkMoon.jsx';
import { DkPath } from '../../given/parts/DkPath.jsx';
import { DkPrayer } from '../../given/parts/DkPrayer.jsx';
import { DkWelcome } from '../../given/parts/DkWelcome.jsx';
import { laidOut } from '../../given/lineBreaks.js';
import { GAZE, PILLAR, pictureOf } from '../../given/pictures.js';
import garden from './garden.webp';
import './lamp.css';

export const theme = 'dusk';

// `seva-garden` without its right quarter, where a face looks out of the branches; at its right the sheet is empty and the photograph goes out into the night the words stand on
const GARDEN = { src: garden.src ?? garden, width: 2050, height: 1600, alt: 'Gurudev standing among ferns in the ashram garden, his hands held open before him, a woman bowing at the left', position: '0% 22%', positionNarrow: '39% 20%' };

/**
 * The small lamp: two days and two nights. The first night is lit from above, by the moon, which stands between the Hindi and the English; the second from below, by the lamps
 * round the Shivalinga, and it lasts until the last word, which is morning. Each day has a sheet on it: the Welcome's at its beginning, "Important to Know" at the end.
 */
export default function Lamp({ words: given }) {
  const words = useMemo(() => laidOut(given), [given]);
  // Their sentences are said where they are told, in "Important to Know"
  const names = { ...words.know, items: words.know.items.map(({ title }) => ({ title })) };
  return (
    <main>
      <div className="page-part"><DkHero words={words.hero} know={names} photo={GARDEN} align="end" titleScale={1} /></div>
      <div className="page-part lamp-moon"><DkMoon words={words.what} layout="between" /></div>
      <div className="page-part"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part lamp-path"><DkPath words={words.path} drawings="petals" backdrop={pictureOf('misty-mountains')} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" /></div>
      <div className="page-part lamp-guru"><DkGaze words={words.guru} request={words.request} photo={GAZE} top="straight" bottom="straight" /></div>
      <div className="page-part lamp-know"><DkKnow words={words.know} form="columns" surface="sand" sheet /></div>
      <div className="page-part lamp-lit"><DkLit words={words.remember} photo={pictureOf('glimpse-swayambhu')} form="middle" /></div>
      <div className="page-part lamp-initiation"><DkInitiation words={words.initiation} form="shrine" painting={PILLAR} from="night" /></div>
      <div className="page-part"><DkFaq words={words.faq} surface="night" painted /></div>
      <div className="page-part"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} /></div>
    </main>
  );
}
