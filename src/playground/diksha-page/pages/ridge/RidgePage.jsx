import { useMemo } from 'react';
import { cx } from '#lib/cx.js';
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
import { laidOut } from '../../given/lineBreaks.js';
import { GAZE, PILLAR, pictureOf } from '../../given/pictures.js';
import { BLISS } from './pictures.js';
import { RidgeHero } from './RidgeHero.jsx';
import { RidgeHour } from './RidgeHour.jsx';
import { RidgeMist } from './RidgeMist.jsx';
import './ridge.css';
import './polished.css';

/**
 * The same mountains: one range at four hours. The moon comes up from behind it; by morning the path lies before it; in the evening, after the Guru, night comes up out of its
 * valleys; and after the rebirth its highest snow has the first sun. Where it is, night and day pass into one another; the only straight edges are those of the Guru's photograph.
 * Behind the pillar of light it is not: that painting has mountains of its own.
 *
 * words:     every word of the page
 * paintings: `{ night, mist, morning, evening, firstLight, pillar }`, each `{ src, width, height, srcSet?, narrow? }` (`narrow`: its own for a phone, drawn below 760 px, with
 *            the same `{ src, width, height, srcSet? }`; `srcSet` is read with sizes="100vw"). `night` also has `peak` (how far down it the highest point is); left out,
 *            it is DkMoon's own, and `pillar` is PILLAR. Every one of the mountains (night, morning, evening, firstLight) keeps one shape and one place for its highest peak,
 *            as the page's CSS counts with them. A phone's own picture is drawn for `night`, `mist`, `evening`, `firstLight`; `morning` (it is the section's foot, Section.jsx) and
 *            `pillar` (ProseShrine's backdrop) take a `srcSet`, but not a picture of their own: Section and NightPainting draw one <img>.
 * polished:  false (default) is the page as the owner picked it. true has the eight repairs of POLISH.md on it (`ridge--polished`, polished.css, says which does what); a page of
 *            its own composes them from the same classes and props instead
 * what:      a "What is Diksha?" of the variation's own (an element) in the place of the page's
 */
export function RidgePage({ words: given, paintings, polished = false, what }) {
  const words = useMemo(() => laidOut(given), [given]);
  return (
    <main className={cx('ridge', polished && 'ridge--polished')}>
      <div className="page-part"><RidgeHero words={words.hero} know={words.know} photo={BLISS} goldLine={polished} /></div>
      <div className="page-part ridge__before">{what ?? <DkMoon words={words.what} layout="beside" range={paintings.night} />}</div>
      <div className="page-part"><RidgeMist picture={paintings.mist} /></div>
      <div className="page-part ridge__after"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part ridge__morning"><DkPath words={words.path} drawings="petals" backdrop={paintings.morning} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="beside" /></div>
      <div className="page-part"><DkGaze words={words.guru} request={words.request} photo={GAZE} top="straight" bottom="straight" /></div>
      <div className="page-part ridge__before">{polished
        ? <DkKnow words={words.know} form="row" surface="paper" top="full" />
        : <DkKnow words={words.know} form="columns" surface="paper" />}</div>
      <div className="page-part"><RidgeHour hour="evening" picture={paintings.evening} /></div>
      <div className="page-part ridge__after ridge__on"><DkLit words={words.remember} /></div>
      <div className="page-part ridge__before"><DkInitiation words={words.initiation} form="shrine" painting={paintings.pillar ?? PILLAR} from="night" clear={polished} /></div>
      <div className="page-part"><RidgeHour hour="first-light" picture={paintings.firstLight} /></div>
      <div className="page-part ridge__after"><DkFaq words={words.faq} surface="sand" /></div>
      <div className="page-part ridge__last"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} bySense={polished} /></div>
    </main>
  );
}
