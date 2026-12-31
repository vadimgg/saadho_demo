import { HomeMail } from './HomeMail.jsx';
import { FaqAsk } from '#sections/Faq/FaqAsk.jsx';
import { ProgramHero } from '#sections/Hero/ProgramHero.jsx';
import { ProgramClosing } from '#sections/Closing/ProgramClosing.jsx';
import { ProseShrine } from '#sections/Prose/ProseShrine.jsx';
import { HindiName } from './HindiName.jsx';
import { HomeCards } from './HomeCards.jsx';
import { HomeKnow } from './HomeKnow.jsx';
import { HomeNight } from './HomeNight.jsx';
import { HomeVow } from './HomeVow.jsx';
import { HomeWelcome } from './HomeWelcome.jsx';
import { picture } from './pictures.js';
import './home.css';

export const theme = 'nightfall';
export const marks = 'leaf-gold';

/** The painting stands a little lower than its own focus has it: the pillar's light begins under the last words, not in them. */
const PILLAR = { x: '50%', y: '47%' };

/** A phrase that stays on one line. */
const inOne = (phrase) => phrase.replaceAll(' ', '\u00a0');

/** Who said it, without the document's dash: the quote draws its own lines there. */
const nameOf = (by) => by.replace(/^–\s*/, '');

/**
 * The lamp in the hall. Gurudev opens the page by a flame's light; three lamps burn down one thread, and the one light that goes from lamp to lamp
 * lights the last one in the ashram's hall, in the valley by night (HomeNight). Everything else is the program pages' own.
 */
export default function Home({ words }) {
  const { hero, what, welcome, path, prayer, guru, know, remember, initiation, faq, closing, request } = words;
  const { rebirth } = initiation;
  return (
    <main>
      <div className="page-part">
        <ProgramHero
          align="centre"
          content={{ title: hero.heading, lede: hero.lines.map(inOne).join(' '), photo: picture('gurudev-by-lamplight') }}
          cta={{ label: hero.button.label, href: hero.button.to }}
          facts={know.items.map(({ title }) => ({ label: know.heading, value: title }))}
          factsLabel={know.heading}
        />
      </div>
      <div className="page-part">
        <HomeVow id="what" {...what} by={nameOf(what.by)} />
      </div>
      <div className="page-part">
        <HomeWelcome id="welcome" {...welcome} photo={picture('sangha-greeting')} />
      </div>
      <div className="page-part">
        <HomeNight path={path} prayer={prayer} guru={guru} request={request} />
      </div>
      <div className="page-part">
        <HomeKnow id="know" {...know} />
      </div>
      <div className="page-part">
        <HomeCards id="remember" {...remember} />
      </div>
      <div className="page-part">
        <ProseShrine
          id="initiation"
          title={initiation.heading}
          body={initiation.paragraphs}
          wide
          backdrop={{ ...picture('golden-pillar'), focus: PILLAR }}
          emblem="diya-ink"
          iconSize="tiny"
          quote={{ text: [rebirth.lead, ...rebirth.lines].join('\n'), accent: rebirth.lines, name: nameOf(rebirth.by) }}
        />
      </div>
      <div className="page-part">
        <FaqAsk
          id="faq"
          eyebrow={<HindiName>{faq.hindi}</HindiName>}
          title={faq.heading}
          items={[...faq.items.map(({ question, answer }) => ({ q: question, a: answer }))]}
          showAll="Show all answers"
          hideAll="Hide all answers"
          surface="night"
        />
        <HomeMail {...faq.more} />
      </div>
      <div className="page-part">
        <ProgramClosing text={<span className="home-last">{closing.lines[0]}</span>} note={closing.lines.slice(1)} painting={picture('linga-no-ring')} />
      </div>
    </main>
  );
}
