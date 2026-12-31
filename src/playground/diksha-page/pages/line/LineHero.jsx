import { Button } from '#components/Button.jsx';
import { FactStrip } from '#components/FactStrip.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PageHero } from '#sections/Hero/PageHero.jsx';
import { photoOf } from './photos.js';
import './line-hero.css';

/** The first screen, as Panchakshari's: his face in the light, the name at the left. The facts are only their names here; their sentences come later (LineKnow). */
export function LineHero({ heading, lines, button, facts, factsLabel }) {
  return (
    <div className="line-hero">
      <PageHero
        content={{ photo: photoOf('gurudev-silent-wide'), title: heading, lede: lines.join('\n') }}
        actions={[<Button key="path" href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>]}
        facts={<FactStrip facts={facts.map(({ title }) => ({ label: factsLabel, value: title }))} aria-label={factsLabel} arrive />}
      />
    </div>
  );
}
