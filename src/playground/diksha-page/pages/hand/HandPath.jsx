import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-item.css';
import { picture } from './pictures.js';
import './hand-path.css';

/**
 * The three photographs, each cut to its hands. near: how much closer than the whole width of it; at: what of it stands in the middle of the frame, and stays there;
 * focus: where its colour begins, in the frame.
 */
const HANDS = [
  { photo: picture('folded-hands-close'), near: 1.16, at: '4% 80%', focus: '50% 40%' },
  { photo: picture('seva-circle'), near: 1.42, at: '60% 42%', focus: '50% 50%' },
  { photo: picture('seva-serving'), near: 1.12, at: '43% 20%', focus: '50% 40%' },
];

/** The path of preparation: three steps, over each a photograph of what hands do there. They fold, they reach into one fire, they serve. */
export function HandPath({ words }) {
  const last = words.steps.length - 1;
  return (
    <Section id="path" surface="sand" column={false} className="hand-path">
      <SectionHead id="path" title={words.heading} intro={words.intro} align="center" />
      <ol className="hand-path__steps">
        {words.steps.map(({ step, title, text, link }, i) => {
          const { photo, near, at, focus } = HANDS[i];
          return (
            <li key={step} className="hand-path__step" style={{ '--i': i }}>
              <div className="hand-path__frame" style={{ '--near': near, '--at': at }}>
                <BloomPhoto className="hand-path__photo" photo={{ ...photo, position: at, focus }} sizes="(min-width: 861px) 30rem, 130vw" inView />
              </div>
              <p className="section-item__label t-label">{step}</p>
              <h3 className="section-item__name t-heading">{title}</h3>
              <p className="section-item__words t-body">{text}</p>
              {link && <MoreLink className="hand-path__link" label={link.label} href={link.href} />}
              {i === last && <MoreLink className="hand-path__link" label={words.mail.label} href={words.mail.href} />}
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
