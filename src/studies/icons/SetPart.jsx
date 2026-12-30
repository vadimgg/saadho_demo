import { YouIcon } from '#components/icons/BrushIcons.jsx';
import { QuoteIcon } from '#components/icons/QuoteIcon.jsx';
import { StampDot } from '#components/icons/RowDot.jsx';
import { StepBead, StepFlame, StepThread } from '#components/icons/StepMark.jsx';
import { StampCircle } from '#components/icons/stamp/StampCircle.jsx';
import { BrandSign } from '#components/icons/BrandSign.jsx';
import '#components/icons/brush-icons.css';
import './set-part.css';

/** The site's own, by the names of iconSet.js, SIGNS. */
export const OWN_PARTS = { quotation: QuoteIcon, profile: YouIcon, shareSign: BrandSign, stepBead: StepBead, stepFlame: StepFlame, stepThread: StepThread, rowDot: StampDot, playButton: StampCircle };

/** What each is given where it is shown by itself. */
const GIVEN = {
  shareSign: { name: 'facebook', ground: 'disc' },
  stepThread: { stretch: true },
};

/** One of a set's signs that are components, by itself, as SetIcon shows a drawing.  isActive: of a row's dot, the one on show */
export function SetPart({ set, name, size = 20, isActive }) {
  const Part = set.drawings[name] ?? OWN_PARTS[name];
  return (
    <span className="set-part" data-part-of={name} style={{ '--part': `${size}px` }}>
      <Part {...GIVEN[name]} active={isActive} />
    </span>
  );
}
