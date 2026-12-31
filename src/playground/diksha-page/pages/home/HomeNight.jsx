import { cx } from '#lib/cx.js';
import { useNear } from '#lib/hooks.js';
import { MoreLink } from '#components/MoreLink.jsx';
import { FLAMES, PAINTED_ICONS } from '#components/icons/paintedIcons.js';
import { ValleyNight } from '#components/talks/read/valley/ValleyNight.jsx';
import { BurningLamp } from '#sections/Prose/BurningLamp.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import emberMark from '#assets/marks/ember.svg?url';
import threadMark from '#assets/marks/thread.svg?url';
import { RequestButton } from '../../given/RequestButton.jsx';
import { useLight } from './useLight.js';
import '#sections/parts/section-item.css';
import '#sections/parts/section.css';
import './home-night.css';

const LAMP = 'diya-ink';

/** A lamp on the thread: its bowl waits in the dark, just to be seen, until the light comes to it. */
function Lamp({ isLit, ...rest }) {
  return (
    <span className="home-lamp" aria-hidden="true" {...rest}>
      <Lamplight lit={isLit} blend="add" />
      <img className="home-lamp__waits" src={PAINTED_ICONS[LAMP]} alt="" style={{ '--flame-foot': FLAMES[LAMP].bottom }} />
      <BurningLamp className="home-lamp__burns" name={LAMP} lit={isLit} />
    </span>
  );
}

/** The sign of a confirmed step in the request's window: a lamp in a small piece of the same night. */
const Sign = ({ isConfirmed }) => (
  <span className="home-sign">
    <img className="home-lamp__waits" src={PAINTED_ICONS[LAMP]} alt="" style={{ '--flame-foot': FLAMES[LAMP].bottom }} />
    <BurningLamp className="home-lamp__burns" name={LAMP} lit={isConfirmed} />
  </span>
);

/**
 * One long night: the three steps, what comes of a request, and "The Guru knows when you are ready" over the valley of the Ashram.
 *
 * A lamp stands by each step, on one thread (Mahashivratri's), the words by turns on either side of it. One light goes down the thread as one scrolls
 * (useLight): it goes into a lamp, which is lit, and comes out under it and goes on, past the three embers of the request. There the thread ends.
 * The light doesn't: it goes on by itself, round the words, down through the valley's sky, and is the lamp in the hall, where it is awaited.
 * Reduced motion: nothing goes down; each lamp is lit as one comes to it.
 */
export function HomeNight({ path, prayer, guru, request }) {
  const lamps = path.steps.length;
  const embers = prayer.items.length;
  const { parts, reached, mark } = useLight(lamps, embers);
  const isNear = useNear(parts.night);
  const markOf = (i) => (el) => {
    parts.marks.current[i] = el;
  };
  const isReached = (i) => i < reached;
  const guided = lamps + embers;
  return (
    <div ref={parts.night} className={cx('program-section program-section--night home-night', !isNear && 'is-away')} data-nav="dark" data-arrived={mark}>
      <div className="home-night__valley">
        <ValleyNight at={1} isWhole isBare isLit={isReached(guided + 1)} />
        <span ref={parts.hall} className="home-night__hall" />
      </div>

      {Array.from({ length: guided + 1 }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            parts.threads.current[i] = el;
          }}
          className={cx('home-night__thread', i === guided && 'home-night__thread--last')}
          aria-hidden="true"
        >
          <img src={threadMark} alt="" />
          <img className="home-night__lit" src={threadMark} alt="" />
        </span>
      ))}
      <span ref={parts.light} className={cx('home-night__light', isReached(guided + 1) && 'is-home')} aria-hidden="true" />

      <section id="path" className="home-night__path container" aria-labelledby={headingId('path')}>
        <SectionHead id="path" title={path.heading} intro={path.intro} align="center" className="home-night__head" />
        <ol className="home-night__steps">
          {path.steps.map(({ step, title, text, link }, i) => (
            <li key={step} className={cx('home-night__step', isReached(i) && 'is-reached')}>
              <Lamp ref={markOf(i)} isLit={isReached(i)} />
              <div className="home-night__words">
                <p className="section-item__label t-label">{step}</p>
                <h3 className="section-item__name t-title-s">{title}</h3>
                <p className="section-item__words t-body">{text}</p>
                <MoreLink className="home-night__more" {...(link ?? path.mail)} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="prayer" className="home-night__prayer container" aria-labelledby={headingId('prayer')}>
        <h2 id={headingId('prayer')} className="home-night__title t-title">{prayer.heading}</h2>
        <ol className="home-night__embers">
          {prayer.items.map(({ title, text }, i) => (
            <li key={title} className={cx('home-night__ember', isReached(lamps + i) && 'is-reached')}>
              <img ref={markOf(lamps + i)} className="home-night__spark" src={emberMark} alt="" />
              <div className="home-night__words">
                <h3 className="section-item__name t-heading">{title}</h3>
                <p className="section-item__words t-body">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="ready" className={cx('home-night__guru container', isReached(guided) && 'is-reached')} aria-labelledby={headingId('ready')}>
        <div ref={parts.words} className="home-night__call">
          <SectionHead id="ready" title={guru.heading} align="center" mark={<TitleMark name="rule-m" />} />
          <p className="home-night__seed t-highlight">{guru.lead}</p>
          <p className="t-body">{guru.text}</p>
          <p className="t-body">{guru.closing}</p>
          <RequestButton className="home-night__button" words={request} sign={Sign} />
        </div>
      </section>
    </div>
  );
}
