import { useMemo } from 'react';
import { ProgramHero } from '#sections/Hero/ProgramHero.jsx';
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
import { laidOut, whole } from '../../given/lineBreaks.js';
import { GAZE, PILLAR, pictureOf } from '../../given/pictures.js';
import { DawnEvening } from './DawnEvening.jsx';
import { DawnSunrise } from './DawnSunrise.jsx';
import './dawn.css';

export const theme = 'dusk';

/**
 * One night, one morning: after the day it gets dark only once, deeper and deeper, until the light stands up in it (the pillar); under it the sun rises, and from there on it stays day.
 * The parts are the shared ones (given/parts/); the page's own are the evening (DawnEvening), the sunrise (DawnSunrise) and how the night goes on from one section to the next (dawn.css).
 */
export default function Dawn({ words: given }) {
  const words = useMemo(() => laidOut(given), [given]);
  const { hero, welcome, prayer, faq, closing, request, what, path, guru, know, remember, initiation } = words;
  return (
    <main className="dawn">
      <div className="page-part">
        <ProgramHero
          content={{ photo: pictureOf('gurudev-silent-night'), title: hero.heading, lede: hero.lines.map(whole).join(' ') }}
          cta={{ label: hero.button.label, href: hero.button.to }}
          facts={know.items.map(({ title }) => ({ label: know.heading, value: title }))}
          factsLabel={know.heading}
        />
      </div>
      <div className="page-part dawn-moon"><DkMoon words={what} layout="under" /></div>
      <div className="page-part"><DkWelcome words={welcome} form="sheet" photo={pictureOf('sangha-tilak')} /></div>
      <div className="page-part"><DkPath words={path} drawings="petals" backdrop={pictureOf('misty-mountains')} /></div>
      <div className="page-part"><DkPrayer words={prayer} form="beside" /></div>
      <div className="page-part"><DawnEvening /></div>
      <div className="page-part dawn-dusk"><DkGaze words={guru} request={request} photo={GAZE} /></div>
      <div className="page-part dawn-falling">
        <div className="dawn-falling__clear"><DkKnow words={know} form="night" /></div>
      </div>
      <div className="page-part"><DkLit words={remember} surface="deep" /></div>
      <div className="page-part"><DkInitiation words={initiation} form="shrine" painting={PILLAR} from="deep" /></div>
      <div className="page-part"><DawnSunrise /></div>
      <div className="page-part"><DkFaq words={faq} surface="sand" /></div>
      <div className="page-part"><DkClosing words={closing} painting={pictureOf('linga-no-ring')} /></div>
    </main>
  );
}
