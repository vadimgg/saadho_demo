/* Archive: contribution designs set aside, by the name the study knew them by; the gallery
   (src/archive/ArchivePage) draws each with sample content. */
import { variant } from '../../../lib/variant.js';
import { ContributionLamp } from './ContributionLamp.jsx';
import { ContributionPass } from './ContributionPass.jsx';
import { ContributionPlain } from './ContributionPlain.jsx';

export const DESIGNS = {
  lamp: ContributionLamp,
  'lamp-night': variant(ContributionLamp, { surface: 'night' }),
  pass: ContributionPass,
  plain: ContributionPlain,
};

/** Each design in a line, for the gallery's plate: what it looks like and what sets it apart */
export const NOTES = {
  lamp: 'The amounts in a round-headed alcove of night on the paper, a lit flame on its sill warming them.',
  'lamp-night': "The same lamp alcove, but the amounts stand in the section's own night, joining the dark around.",
  pass: 'A festival pass: a paper card of terms and a night stub torn off, the amounts in gold.',
  plain: 'What taking part asks, centred: each amount large in the serif, whom it is for, the call and a note.',
};
