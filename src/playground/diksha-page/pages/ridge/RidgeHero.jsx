import { ProgramHero } from '#sections/Hero/ProgramHero.jsx';
import './ridge-hero.css';

/** A phrase is never parted. */
const whole = (phrase) => phrase.replaceAll(' ', '\u00a0');

/**
 * The first screen, the program pages' own (ProgramHero), with a photograph that isn't as wide as a screen: on a laptop it stands at the right, no larger than the screen is
 * high, and the wall behind him goes on to the left into the page's night.
 *
 * words: words.hero;  know: words.know (only the names of its facts)
 * photo: { src, width, height, alt, face }, `face` as in pictures.js
 */
export function RidgeHero({ words, know, photo }) {
  const { heading, lines, button } = words;
  return (
    <div className="ridge-hero" style={{ '--ridge-hero-shape': photo.width / photo.height, '--ridge-hero-face': photo.face }}>
      <ProgramHero
        content={{ photo, title: heading, lede: lines.map(whole).join(' ') }}
        cta={{ label: button.label, href: button.to }}
        facts={know.items.map(({ title }) => ({ label: know.heading, value: title }))}
        factsLabel={know.heading}
      />
    </div>
  );
}
