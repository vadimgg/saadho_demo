import { useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { useArrivals } from '#lib/hooks.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { MoonPlace, MoonSky } from './MoonSky.jsx';
import { way } from './moonWays.js';
import { MOONS, NIGHT_CLOUDS } from './pictures.js';
import './moon-path.css';

const STILL = [MOONS.gibbous, MOONS.half, MOONS.thin];

/**
 * The path of preparation: one moon goes over its three steps, sinks and wanes, and leaves each its light. Beside each other where there is room; on a phone each step has its
 * moon over it, which is as it was at the last one and wanes as one comes.
 */
export function MoonPath({ id, words }) {
  const places = useRef([]);
  const titles = useRef([]);
  // A step is reached with its name, so that its moon, over that, is in sight
  const { reached, still } = useArrivals(titles);
  return (
    <Section id={id} surface="night" column={false} className="moon-path">
      <SectionHead id={id} title={words.heading} intro={words.intro} align="center" className="moon-path__head" />
      <ol className="moon-path__steps">
        {words.steps.map(({ step, title, text, link }, i) => {
          // The address that stands alone under the last step in the document is that step's
          const go = link ?? words.mail;
          return (
            <li key={step} className="moon-path__step" style={{ '--i': i }}>
              <MoonPlace ref={(el) => (places.current[i] = el)} still={STILL[i]} className="moon-path__moon" />
              <p ref={(el) => (titles.current[i] = el)} className="moon-path__label t-label">{step}</p>
              <h3 className="moon-path__title t-heading-l">{title}</h3>
              <p className="moon-path__text t-body">{text}</p>
              <Button variant="text" size="sm" className="moon-path__go" href={go.href} iconAfter={<ArrowIcon />}>{go.label}</Button>
            </li>
          );
        })}
      </ol>
      <MoonSky clouds={NIGHT_CLOUDS} way={way} places={places} reached={reached} isStill={Boolean(still[reached - 1])} />
    </Section>
  );
}
