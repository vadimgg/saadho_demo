import { useMemo } from 'react';
import { DkClosing } from '../../given/parts/DkClosing.jsx';
import { DkFaq } from '../../given/parts/DkFaq.jsx';
import { DkGaze } from '../../given/parts/DkGaze.jsx';
import { DkInitiation } from '../../given/parts/DkInitiation.jsx';
import { DkKnow } from '../../given/parts/DkKnow.jsx';
import { DkLit } from '../../given/parts/DkLit.jsx';
import { DkMoon } from '../../given/parts/DkMoon.jsx';
import { DkPath } from '../../given/parts/DkPath.jsx';
import { DkPrayer } from '../../given/parts/DkPrayer.jsx';
import { DkWelcome } from '../../given/parts/DkWelcome.jsx';
import { GAZE, PILLAR, pictureOf } from '../../given/pictures.js';
import { BLISS, MORNING } from './pictures.js';
import { RidgeHero } from './RidgeHero.jsx';
import { RidgeHour } from './RidgeHour.jsx';
import { RidgeMist } from './RidgeMist.jsx';
import './ridge.css';

export const theme = 'dusk';

/** The vow in Hindi is parted only where it pauses: after a comma, and before “and” (और). */
const byPauses = (said) => said.replaceAll(' ', '\u00a0').replaceAll(',\u00a0', ', ').replaceAll('\u00a0और\u00a0', ' और\u00a0');
/** No line ends in the “A” of the next sentence. */
const keepingA = (path) => ({ ...path, intro: path.intro.replaceAll('. A ', '. A\u00a0') });
const pausing = (what) => ({ ...what, vow: what.vow.map(({ hindi, ...rest }) => ({ ...rest, hindi: byPauses(hindi) })) });

/**
 * The same mountains: one range at four hours. The moon comes up from behind it; by morning the path lies before it; in the evening, after the Guru, night comes up out of its
 * valleys; and after the rebirth its highest snow has the first sun. Where it is, night and day pass into one another; the only straight edges are those of the Guru's photograph.
 * Behind the pillar of light it is not: that painting has mountains of its own.
 */
export default function Ridge({ words }) {
  const what = useMemo(() => pausing(words.what), [words.what]);
  return (
    <main className="ridge">
      <div className="page-part"><RidgeHero words={words.hero} know={words.know} photo={BLISS} /></div>
      <div className="page-part ridge__before"><DkMoon words={what} layout="beside" /></div>
      <div className="page-part"><RidgeMist /></div>
      <div className="page-part ridge__after"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part ridge__morning"><DkPath words={keepingA(words.path)} drawings="petals" backdrop={MORNING} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" /></div>
      <div className="page-part"><DkGaze words={words.guru} request={words.request} photo={GAZE} top="straight" bottom="straight" /></div>
      <div className="page-part ridge__before"><DkKnow words={words.know} form="columns" surface="paper" /></div>
      <div className="page-part"><RidgeHour hour="evening" /></div>
      <div className="page-part ridge__after ridge__on"><DkLit words={words.remember} /></div>
      <div className="page-part ridge__before"><DkInitiation words={words.initiation} form="shrine" painting={PILLAR} from="night" /></div>
      <div className="page-part"><RidgeHour hour="first-light" /></div>
      <div className="page-part ridge__after"><DkFaq words={words.faq} surface="sand" /></div>
      <div className="page-part ridge__last"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} /></div>
    </main>
  );
}
