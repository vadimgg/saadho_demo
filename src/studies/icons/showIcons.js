import { ICON_SET, SIGNS } from '#components/icons/iconSet.js';
import { artOf } from '#components/icons/strokes.js';
import { showIconDesigns } from '#components/icons/iconDesign.jsx';
import { MORE } from './more.js';
import { OWN_SET, setNamed } from './sets.js';

/*
  Puts a whole set (sets.js) behind the names of the site's list (components/icons/iconSet.js), on the page that is open: what writing its drawings
  there does for the whole site. What a set hasn't stays the site's. Only for the studies and the playground.
*/

const SITE = { ...MORE, ...ICON_SET };

const SVG = 'http://www.w3.org/2000/svg';

export function showIcons({ name, drawings } = setNamed(OWN_SET)) {
  // So that a set's own sheet (sets/*.css) can dress what its drawings lie on
  document.documentElement.dataset.iconSet = name;
  const defs = document.querySelector('.icon-sheet defs');
  for (const [use, own] of Object.entries(SITE)) {
    const drawing = drawings[use] ?? own;
    if (ICON_SET[use] === drawing) continue;
    // Whoever moves them looks here
    ICON_SET[use] = drawing;
    let there = document.getElementById(`icon-${use}`);
    if (!there) {
      there = document.createElementNS(SVG, 'g');
      there.id = `icon-${use}`;
      defs.append(there);
    }
    there.innerHTML = artOf(drawing);
  }
  // The page gives its own itself, where a set hasn't it
  showIconDesigns(Object.fromEntries(Object.keys(SIGNS).map((sign) => [sign, drawings[sign]])));
}
