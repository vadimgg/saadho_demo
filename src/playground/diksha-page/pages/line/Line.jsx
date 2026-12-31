import { FaqAsk } from '#sections/Faq/FaqAsk.jsx';
import { ProgramClosing } from '#sections/Closing/ProgramClosing.jsx';
import { VerseChant } from '#sections/Verse/VerseChant.jsx';
import { LineHero } from './LineHero.jsx';
import { LineKnow } from './LineKnow.jsx';
import { LineMail } from './LineMail.jsx';
import { LineNight } from './LineNight.jsx';
import { LineRemember } from './LineRemember.jsx';
import { LineWelcome } from './LineWelcome.jsx';
import { LineWhat } from './LineWhat.jsx';
import { nameOf } from './nameOf.js';
import { photoOf } from './photos.js';

export const theme = 'dusk';

/* The control's words, the site's own (faq.js) */
const SHOW_ALL = 'Show all answers';
const HIDE_ALL = 'Hide all answers';

/**
 * The line stops where the Guru decides. One walks a gold line through the three steps; there it ends. After an open night a second line comes up to meet
 * one, by itself, from where Diksha is received (LineNight). All round it are the site's own sections, as the two other program pages have them.
 */
export default function Line({ words }) {
  const { hero, what, welcome, path, guru, request, prayer, know, remember, initiation, faq, closing } = words;
  const { lead, lines, by } = initiation.rebirth;
  return (
    <main className="line-page">
      <div className="page-part"><LineHero {...hero} facts={know.items} factsLabel={know.heading} /></div>
      <div className="page-part"><LineWhat {...what} /></div>
      <div className="page-part"><LineWelcome {...welcome} /></div>
      <div className="page-part"><LineNight path={path} guru={guru} request={request} prayer={prayer} /></div>
      <div className="page-part"><LineKnow {...know} /></div>
      <div className="page-part"><LineRemember {...remember} /></div>
      <div className="page-part">
        <VerseChant id="initiation" title={initiation.heading} lines={[...initiation.paragraphs, lead, ...lines]} name={nameOf(by)} mark="moon-over-waves-gold" markAbove size="highlight" />
      </div>
      <div className="page-part">
        <FaqAsk
          id="questions"
          eyebrow={<span lang="hi">{faq.hindi}</span>}
          title={faq.heading}
          items={faq.items.map(({ question, answer }) => ({ q: question, a: answer }))}
          showAll={SHOW_ALL}
          hideAll={HIDE_ALL}
          surface="night"
        />
        <LineMail {...faq.more} />
      </div>
      <div className="page-part"><ProgramClosing text={closing.lines[0]} note={closing.lines[1]} painting={photoOf('linga-no-ring')} /></div>
    </main>
  );
}
