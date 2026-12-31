import { Button } from '#components/Button.jsx';
import { FactStrip } from '#components/FactStrip.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { ProgramClosing } from '#sections/Closing/ProgramClosing.jsx';
import { FaqAsk } from '#sections/Faq/FaqAsk.jsx';
import { faq as faqSection } from '#sections/Faq/faq.js';
import { PageHero } from '#sections/Hero/PageHero.jsx';
import { ProcessLine } from '#sections/Process/ProcessLine.jsx';
import { ProseShrine } from '#sections/Prose/ProseShrine.jsx';
import { FACE, FOLDED_HANDS, LINGA, MOUNTAINS } from './pictures.js';
import { together } from './phrases.js';
import { VowAsk } from './VowAsk.jsx';
import { VowDeclaration } from './VowDeclaration.jsx';
import { VowGuru } from './VowGuru.jsx';
import { VowKnow } from './VowKnow.jsx';
import { VowRemember } from './VowRemember.jsx';
import { VowWelcome } from './VowWelcome.jsx';
import './vow.css';

export const theme = 'dusk';

const Part = ({ children }) => <div className="page-part">{children}</div>;

/** The site's own words for laying all answers out, and taking them back. */
const [showAll, hideAll] = [faqSection.attrs.showAll, faqSection.attrs.hideAll].map((words) => words.parse(undefined));

/** A step's words with where they lead, on a line of its own. */
const withLink = (text, link) => (
  <>
    {text}
    {link && (
      <a className="vow-step__link rich-text__link" href={link.href}>
        {link.label}
      </a>
    )}
  </>
);

/** Diksha as a declaration: one hears it at the beginning, very large on clay (VowDeclaration), and speaks it at the end (VowGuru's window). */
export default function Vow({ words }) {
  const { hero, what, welcome, path, prayer, guru, know, remember, initiation, faq, closing, request } = words;
  const { rebirth } = initiation;
  return (
    <main className="vow">
      <Part>
        <PageHero
          content={{ photo: FOLDED_HANDS, title: hero.heading, lede: hero.lines.map(together).join(' ') }}
          actions={[
            <Button key="path" href={hero.button.to} iconAfter={<ArrowIcon />}>
              {hero.button.label}
            </Button>,
          ]}
          facts={<FactStrip facts={know.items.map(({ title, text }) => ({ label: text, value: title }))} aria-label={know.heading} arrive />}
        />
      </Part>
      <Part>
        <VowAsk {...what} />
      </Part>
      <Part>
        <VowDeclaration passages={what.vow} by={what.by} />
      </Part>
      <Part>
        <VowWelcome {...welcome} />
      </Part>
      <Part>
        <ProcessLine
          id="path"
          className="vow-path"
          title={path.heading}
          intro={path.intro}
          steps={path.steps.map(({ step, title, text, link }, i) => ({ label: step, title, text: withLink(text, link ?? (i === path.steps.length - 1 ? path.mail : undefined)) }))}
          backdrop={MOUNTAINS}
          ground
          drawings="seed-to-lotus"
        />
      </Part>
      <Part>
        <ProcessLine id="request" className="vow-prayer" title={prayer.heading} steps={prayer.items} />
      </Part>
      <Part>
        <VowGuru {...guru} request={request} />
      </Part>
      <Part>
        <VowKnow {...know} />
      </Part>
      <Part>
        <VowRemember {...remember} />
      </Part>
      <Part>
        <ProseShrine
          id="initiation"
          title={initiation.heading}
          body={initiation.paragraphs.map((text, i, all) => (i === all.length - 1 ? <span key={i} className="vow-initiation__last">{text}</span> : text))}
          backdrop={FACE}
          emblem="diya-ink"
          iconSize="tiny"
          wide
          quote={{ text: [rebirth.lead, ...rebirth.lines].join('\n'), name: rebirth.by.replace(/^–\s*/, ''), accent: rebirth.lines }}
        />
      </Part>
      <Part>
        <FaqAsk
          id="faq"
          surface="night"
          eyebrow={<span lang="hi">{faq.hindi}</span>}
          title={faq.heading}
          items={[
            ...faq.items.map(({ question, answer }) => ({ q: question, a: answer })),
            { q: faq.more.text, a: [{ text: faq.more.mail, href: faq.more.href }] },
          ]}
          showAll={showAll}
          hideAll={hideAll}
        />
      </Part>
      <Part>
        <ProgramClosing painting={LINGA} text={<span className="vow-closing__line">{closing.lines[0]}</span>} note={closing.lines[1]} />
      </Part>
    </main>
  );
}
