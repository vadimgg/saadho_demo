import brass from '#studies/assets/marks/night/diya-brass.svg?url';
import hands from '#studies/assets/marks/night/diya-hands.svg?url';
import hanging from '#studies/assets/marks/night/diya-hanging.svg?url';
import floating from '#studies/assets/marks/night/diya-ripples.svg?url';
import dancing from '#studies/assets/marks/night/flame-dancing.svg?url';
import sunrise from '#studies/assets/marks/night/flame-sunrise.svg?url';
import trident from '#studies/assets/marks/night/flame-trident.svg?url';
import wind from '#studies/assets/marks/night/flame-wind.svg?url';
import bud from '#studies/assets/marks/night/lotus-bud.svg?url';
import moon from '#studies/assets/marks/night/lotus-moon.svg?url';
import open from '#studies/assets/marks/night/lotus-open.svg?url';
import rosette from '#studies/assets/marks/night/lotus-rosette.svg?url';
import { PAINTED_ICONS } from '#components/icons/paintedIcons.js';

/* Paintings under study, added to the site's own (icons/paintedIcons.js) on the study pages only.
   One that is picked moves there, with its drawing. */
Object.assign(PAINTED_ICONS, {
  'diya-ripples': floating,
  'diya-hands': hands,
  'diya-brass': brass,
  'diya-hanging': hanging,
  'lotus-open': open,
  'lotus-rosette': rosette,
  'lotus-bud': bud,
  'lotus-moon': moon,
  'flame-dancing': dancing,
  'flame-trident': trident,
  'flame-wind': wind,
  'flame-sunrise': sunrise,
});

/* The three places a section wears one: what of its content says which, and the choices, each the name
   the content would give. `original` is what the night was first drawn with: the brush's diya, the
   bar's lotus and, with no name given, the flame of the page's marks. */
const PLACES = {
  diya: {
    says: 'emblem',
    names: { original: 'isht', ripples: 'diya-ripples', hands: 'diya-hands', brass: 'diya-brass', clay: 'diya-clay', hanging: 'diya-hanging' },
  },
  lotus: {
    says: 'icon',
    names: { original: 'sadhana', ripples: 'lotus-ripples', open: 'lotus-open', rosette: 'lotus-rosette', bud: 'lotus-bud', moon: 'lotus-moon' },
  },
  flame: {
    says: 'lastIcon',
    names: { original: undefined, dancing: 'flame-dancing', seed: 'flame-seed', trident: 'flame-trident', wind: 'flame-wind', sunrise: 'flame-sunrise' },
  },
};

/** The places a section has, by the key of each in the address. */
export function placesOf(kind, content) {
  if (kind === 'prose' && content.emblem && content.quote) return ['diya'];
  if (kind === 'flow' && content.icon) return content.moments.length > 1 ? ['lotus', 'flame'] : ['flame'];
  return [];
}

/** What can be tried in a place: { names, own: the content's own, previews: each one's picture }. */
export function drawingsFor(place, content) {
  const { says, names } = PLACES[place];
  return {
    names: Object.keys(names),
    own: Object.keys(names).find((name) => names[name] === content[says]) ?? 'original',
    previews: Object.fromEntries(Object.entries(names).map(([name, drawing]) => [name, PAINTED_ICONS[drawing]])),
  };
}

/** A section's content with the drawings chosen in place of its own. groups: its menu's (choiceGroups.js) */
export function redrawn(kind, content, groups) {
  const changed = placesOf(kind, content)
    .map((place) => [PLACES[place], groups.find((g) => g.key === place)])
    .filter(([, group]) => group.current !== group.own)
    .map(([{ says, names }, group]) => [says, names[group.current]]);
  return changed.length ? { ...content, ...Object.fromEntries(changed) } : content;
}
