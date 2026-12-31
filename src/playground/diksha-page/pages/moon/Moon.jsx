import { MoonMail } from './MoonMail.jsx';
import { FaqAsk } from '#sections/Faq/FaqAsk.jsx';
import { ProgramHero } from '#sections/Hero/ProgramHero.jsx';
import { ProcessLine } from '#sections/Process/ProcessLine.jsx';
import { ProgramClosing } from '#sections/Closing/ProgramClosing.jsx';
import { ProseShrine } from '#sections/Prose/ProseShrine.jsx';
import { LINGA, MOUNTAINS, SHIVA_SHAKTI, SILENT } from './pictures.js';
import { MoonKnows } from './MoonKnows.jsx';
import { MoonPath } from './MoonPath.jsx';
import { MoonRemember } from './MoonRemember.jsx';
import { MoonWelcome } from './MoonWelcome.jsx';
import { MoonWhat } from './MoonWhat.jsx';
import './moon.css';

export const theme = 'dusk';
export const marks = 'leaf-gold';

/** A name after a dash, as the document signs it: the site draws the dash (Quote). */
export const signed = (by) => by.replace(/^–\s*/, '');
/** A phrase that stays on one line. */
const whole = (phrase) => phrase.replaceAll(' ', '\u00a0');

/* The control over the questions, as on every page (sections/Faq/faq.js) */
const ALL = { showAll: 'Show all answers', hideAll: 'Hide all answers' };

/**
 * Diksha as the waning of the moon: full where one asks what Diksha is; one moon goes over the three steps and wanes; it is dark where the Guru knows, for one cannot see it,
 * and it is there; and it is found again, thin and new, on the head of Shiva. Nothing on the page says so.
 *
 * Its own are the moon (MoonSky) and the parts it stands in (MoonWhat, MoonPath, MoonKnows), and the remembrances. All else is the program pages'.
 */
export default function Moon({ words }) {
  const { hero, what, welcome, path, prayer, guru, know, remember, initiation, faq, closing, request } = words;
  const { rebirth } = initiation;
  return (
    <main className="moon-page">
      <div className="page-part">
        <ProgramHero
          content={{ photo: SILENT, title: hero.heading, lede: hero.lines.map(whole).join(' ') }}
          cta={{ label: hero.button.label, href: hero.button.to }}
          facts={know.items.map(({ title }) => ({ label: know.heading, value: title }))}
          factsLabel={know.heading}
        />
      </div>
      <div className="page-part"><MoonWhat id="what" words={what} by={signed(what.by)} /></div>
      <div className="page-part"><MoonWelcome id="welcome" words={welcome} /></div>
      <div className="page-part"><MoonPath id="path" words={path} /></div>
      <div className="page-part">
        <ProcessLine id="prayer" title={prayer.heading} steps={prayer.items} backdrop={MOUNTAINS} ground drawings="petals" className="moon-prayer" />
      </div>
      <div className="page-part"><MoonKnows id="ready" words={guru} know={know} request={request} /></div>
      <div className="page-part"><MoonRemember id="remember" words={remember} /></div>
      <div className="page-part">
        <ProseShrine
          id="initiation"
          title={initiation.heading}
          body={initiation.paragraphs}
          wide
          backdrop={SHIVA_SHAKTI}
          emblem="diya-ink"
          iconSize="tiny"
          quote={{ text: [rebirth.lead, ...rebirth.lines].join('\n'), name: signed(rebirth.by), accent: rebirth.lines }}
        />
      </div>
      <div className="page-part">
        <FaqAsk
          id="faq"
          surface="night"
          eyebrow={<span lang="hi">{faq.hindi}</span>}
          title={faq.heading}
          items={[...faq.items.map(({ question, answer }) => ({ q: question, a: answer }))]}
          {...ALL}
        />
        <MoonMail {...faq.more} />
      </div>
      <div className="page-part">
        <ProgramClosing text={closing.lines[0]} note={closing.lines[1]} painting={LINGA} />
      </div>
    </main>
  );
}
