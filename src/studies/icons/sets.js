import { ICON_SET, SIGNS } from '#components/icons/iconSet.js';
import { boldSet } from './boldSet.js';
import bead from './sets/bead.js';
import brush from './sets/brush.js';
import pen from './sets/pen.js';
import reed from './sets/reed.js';
import stamp from './sets/stamp.js';
import stampRust from './sets/stampRust.jsx';

/*
  THE ICON SETS one can try on a study page (?icons=reed), each drawn by one hand. One is chosen whole, never by the icon, and goes along from page
  to page (keepChoices.js).

    { name, title, about, drawings, isPartial }

  name        in the address
  title       a word or a few that say what one sees;  about: a sentence or two, what is different in it and what to look at; it is said in the panel
  drawings    by the names of the site's list, components/icons/iconSet.js: for each of ICON_SET a drawing (components/icons/strokes.js), and for each
              of SIGNS a component, which is given what the site's own is given (sets/signs.jsx and sets/circles.jsx make them of strokes)
  isPartial   it means to draw only some of them. What it hasn't stays the site's own: the panel shows those it has, and says so

  A new set:  a file in sets/ or beside this one, its import, and a line in SETS below, in the order they are listed.
              While a set that should be whole lacks something, the panel and the browser's console say what.
  To make one the site's own:  move its file and what it takes from sets/ to components/icons/. For its drawings write in iconSet.js
              `export const ICON_SET = …`, and each of its signs takes the place of the site's in the file that SIGNS names. Here the brush's lines then take its place.
*/

export const SETS = [
  stamp,
  brush,
  {
    name: 'bold',
    title: 'Bold brush and clay',
    about: 'The site’s brush, fuller where a sign is small. Look at Share and the quotation marks.',
    drawings: boldSet,
    isPartial: true,
  },
  pen,
  reed,
  bead,
  stampRust,
];
export const OWN_SET = stamp.name;

export const setNamed = (name) => SETS.find((set) => set.name === name) ?? stamp;

/** What a set that should be whole has yet to draw. The site's own has its signs in their files. */
export const missingIn = (set) =>
  set.isPartial ? [] : [...Object.keys(ICON_SET), ...(set === stamp ? [] : Object.keys(SIGNS))].filter((name) => !set.drawings[name]).map((name) => SIGNS[name] ?? name);

/** The drawing behind a name of ICON_SET: the set's, or the site's where it has none. */
export const drawingOf = ({ drawings }, name) => drawings[name] ?? stamp.drawings[name];

for (const set of SETS) {
  const unknown = Object.keys(set.drawings).filter((name) => !(name in ICON_SET) && !(name in SIGNS));
  if (unknown.length) console.warn(`The icon set “${set.title}” draws what nothing asks for: ${unknown.join(', ')}.`);
  const missing = missingIn(set);
  if (missing.length) console.warn(`The icon set “${set.title}” isn’t whole. It lacks: ${missing.join(', ')}. The site’s own stand there.`);
}
