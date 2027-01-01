import { Button } from '#components/Button.jsx';
import { FactStrip } from '#components/FactStrip.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PageHero } from '#sections/Hero/PageHero.jsx';
import './dk-hero.css';

/** A phrase is never parted. */
const inOne = (phrase) => phrase.replaceAll(' ', '\u00a0');

/**
 * The first screen: the site's PageHero, as both program pages have it. The name 1.3 times the display size (six letters must carry what a long name carries
 * elsewhere), "A Sacred Initiation." as the gold line, the other two phrases as the lede, the button to #path, and along the foot the three facts of "Important to Know",
 * each a name over its sentence. On a phone the gold line stays and of the facts only the names.
 *
 * words:      words.hero;  know: words.know
 * photo:      { src, width, height, alt, position, positionNarrow?, lift?, liftNarrow? }: where the subject stands, for both layouts (PageHero)
 * align:      where the words stand: 'start' (left), 'centre', 'end' (right, the shade on that side too)
 * titleScale: how many times the display size the name is set (1.3)
 * mark:       a brush mark over the name (an Ornament's name), left out by default
 */
export function DkHero({ words, know, photo, align = 'start', titleScale = 1.3, mark }) {
  const { heading, lines, button } = words;
  return (
    <div className={`dk-hero dk-hero--${align}`} style={{ '--dk-hero-scale': titleScale }}>
      <PageHero
        align={align === 'centre' ? 'centre' : 'start'}
        content={{ photo, title: heading, byline: lines[0], lede: lines.slice(1).map(inOne).join(' '), mark }}
        actions={[<Button key="path" href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>]}
        facts={<FactStrip align={align === 'centre' ? 'centre' : undefined} facts={know.items.map(({ title, text }) => ({ label: know.heading, value: title, sub: text }))} aria-label={know.heading} arrive />}
      />
    </div>
  );
}
