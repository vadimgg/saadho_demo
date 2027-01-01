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
import { keeping, laidOut } from '../../given/lineBreaks.js';
import { GAZE, PILLAR, pictureOf } from '../../given/pictures.js';
import { HOURS, MIST, MORNING, BLISS } from '../ridge/pictures.js';
import { RidgeHero } from '../ridge/RidgeHero.jsx';
import { RidgeHour } from '../ridge/RidgeHour.jsx';
import { RidgeMist } from '../ridge/RidgeMist.jsx';
import { VoiceRebirth } from './VoiceRebirth.jsx';
import { VoiceVow } from './VoiceVow.jsx';
import '../ridge/ridge.css';
import './ridge-voice.css';

export const theme = 'dusk';

/** Every painting of the page, as RidgePage takes them: another range takes its place here (`night` left out: DkMoon's own). */
const PAINTINGS = { mist: MIST, morning: MORNING, evening: HOURS.evening, firstLight: HOURS['first-light'], pillar: PILLAR };

/** Large, the call breaks where its sense does. */
const CALL = ['urging you', 'grace of Guru Diksha.', 'This is a rare blessing.', 'Receive it with reverence.'];

/**
 * "The same mountains", and one hears who speaks: what is spoken (the vow, the call, the seed, the eight remembrances, the rebirth) is large, with room round it, and on the night grows light as one
 * reaches it (DkSpoken); what is only told (the steps, what happens next, the facts) is small and short. Never two large things on one screen.
 */
export default function RidgeVoice({ words: given }) {
  const words = useMemo(() => {
    const { welcome, ...rest } = laidOut(given);
    return { ...rest, welcome: { ...welcome, call: keeping(welcome.call, CALL) } };
  }, [given]);
  return (
    <main className="ridge ridge-voice">
      <div className="page-part"><RidgeHero words={words.hero} know={words.know} photo={BLISS} /></div>
      <div className="page-part ridge__before"><DkMoon words={words.what} layout="beside" range={PAINTINGS.night} titleSize="small"><VoiceVow words={words.what} /></DkMoon></div>
      <div className="page-part"><RidgeMist picture={PAINTINGS.mist} /></div>
      <div className="page-part ridge__after"><DkWelcome words={words.welcome} form="sheet" photo={pictureOf('sangha-tilak')} isCallLarge /></div>
      <div className="page-part ridge__morning"><DkPath words={words.path} drawings="petals" backdrop={PAINTINGS.morning} /></div>
      <div className="page-part"><DkPrayer words={words.prayer} form="row" /></div>
      <div className="page-part"><DkGaze words={words.guru} request={words.request} photo={GAZE} top="straight" bottom="straight" isLeadSpoken /></div>
      <div className="page-part ridge__before"><DkKnow words={words.know} form="row" surface="paper" /></div>
      <div className="page-part"><RidgeHour hour="evening" picture={PAINTINGS.evening} /></div>
      <div className="page-part ridge__after ridge__on"><DkLit words={words.remember} size="large" /></div>
      <div className="page-part ridge__before"><DkInitiation words={words.initiation} form="shrine" painting={PAINTINGS.pillar} from="night" voice={<VoiceRebirth said={words.initiation.rebirth} />} /></div>
      <div className="page-part"><RidgeHour hour="first-light" picture={PAINTINGS.firstLight} /></div>
      <div className="page-part ridge__after"><DkFaq words={words.faq} surface="sand" /></div>
      <div className="page-part ridge__last"><DkClosing words={words.closing} painting={pictureOf('linga-no-ring')} /></div>
    </main>
  );
}
