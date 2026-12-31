import { useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { useArrival } from '#lib/hooks.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { RequestButton } from '../../given/RequestButton.jsx';
import { MoonPlace, MoonSky } from './MoonSky.jsx';
import { MoonSign } from './MoonSign.jsx';
import { dark } from './moonWays.js';
import { MOONLESS, MOONS } from './pictures.js';
import './moon-knows.css';

/**
 * The Guru knows when you are ready: the same storm clouds as at the beginning, their gold gone. The last of the moon goes out, and one sees that it is there. Under it the words of the
 * seed and the request; and on the same night what is important to know.
 */
export function MoonKnows({ id, words, know, request }) {
  const places = useRef([]);
  const room = useRef(null);
  const { arrived, still } = useArrival(room, 0.2);
  return (
    <Section id={id} surface="night" column={false} className="moon-knows">
      <div ref={room} className="moon-knows__room">
        <MoonPlace ref={(el) => (places.current[0] = el)} still={MOONS.dark} />
      </div>
      <SectionHead id={id} title={words.heading} align="center" mark={<TitleMark name="rule-m" />} className="moon-knows__head" />
      <div className="moon-letter">
        <p className="t-statement-m">{words.lead}</p>
        <p className="moon-knows__text t-body">{words.text}</p>
        <p className="moon-knows__text t-body">{words.closing}</p>
        <div className="moon-knows__ask">
          <RequestButton className="moon-knows__button" words={request} sign={(row) => <MoonSign {...row} />} />
        </div>
      </div>

      <div className="moon-knows__facts">
        <h3 className="moon-knows__facts-title t-label">{know.heading}</h3>
        <ul>
          {know.items.map(({ title, text }) => (
            <li key={title}>
              <p className="t-heading-l">{title}</p>
              <p className="moon-knows__fact t-body-s">{text}</p>
            </li>
          ))}
        </ul>
        <Button variant="text" size="sm" className="moon-knows__link" href={know.link.href} iconAfter={<ArrowIcon />}>{know.link.label}</Button>
      </div>
      <MoonSky clouds={MOONLESS} way={dark} places={places} reached={arrived ? 1 : 0} isStill={still} />
    </Section>
  );
}
