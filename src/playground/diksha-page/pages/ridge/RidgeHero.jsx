import { cx } from '#lib/cx.js';
import { ProgramHero } from '#sections/Hero/ProgramHero.jsx';
import { whole } from '../../given/lineBreaks.js';
import './ridge-hero.css';

/**
 * The first screen, the program pages' own (ProgramHero), with a photograph that isn't as wide as a screen: on a laptop it stands at the right, no larger than the screen is
 * high, and the wall behind him goes on to the left into the page's night.
 *
 * words: words.hero;  know: words.know (only the names of its facts)
 * photo: { src, width, height, alt, face }, `face` as in pictures.js
 * goldLine: the three phrases are the gold serif line under the name, as the other program pages have it (one line on a laptop, three where it would run over his beard), not a pale line of sans;
 *           'large': a step larger, and under one another everywhere
 */
export function RidgeHero({ words, know, photo, goldLine = false }) {
  const { heading, lines, button } = words;
  const content = goldLine
    ? { photo, title: heading, byline: lines.map((line, i) => <span key={line}>{i > 0 && ' '}<span className={cx('ridge-hero__phrase', goldLine === 'large' && 'ridge-hero__phrase--large t-statement-l')}>{whole(line)}</span></span>) }
    : { photo, title: heading, lede: lines.map(whole).join(' ') };
  return (
    <div className={cx('ridge-hero', goldLine && 'ridge-hero--gold-line')} style={{ '--ridge-hero-shape': photo.width / photo.height, '--ridge-hero-face': photo.face }}>
      <ProgramHero
        content={content}
        cta={{ label: button.label, href: button.to }}
        facts={know.items.map(({ title }) => ({ label: know.heading, value: title }))}
        factsLabel={know.heading}
      />
    </div>
  );
}
