import { useSyncExternalStore } from 'react';
import { followers } from '#lib/followers.js';
import { inOrder, nameOf, ON_SITE, placesOf, standingOf } from './piece.js';
import { PAGES } from './places.js';

/*
  The playground's collection: one folder for each component, src/playground/<name>/, and in it a
  piece.jsx that says how it is shown. A new folder is in the collection by being there, and out of it once it is gone:
  no list names the pieces.

    export default {
      part,       which part of the site it was made for: ['talks/card'], as places.js has them; of several the first is its home. A
                  word that isn't there makes a part of its own: ['talks/Foot']; left out, it is found by the folder's name
      tab,        what it is called among the pieces of that part, in plain words: 'Opens, film moves'
      names,      its versions, in plain words: { aside: 'Film steps aside' }
      groups,     of a whole page with many versions, which belong together, in the order one goes through them at full size:
                  { 'Only a first screen': ['food', 'gift'], 'Whole pages': [] }. Those that no group names are in the last.
                  Versions in groups are unlike one another, so each is seen from its top; others at the same place of the page

                  The next three are for the menu of a whole page (FullMenu.jsx), each left out where there is nothing to say:
      changes,    of a version in which something was tried: { crown: { part: 'path', says: 'A thin moon over the steps' } }
                  part: which of `parts` it is about; it stands among the open ideas for it, whatever its group
                  says: what is different, in a few plain words; else its name stands there
                  at:   a selector: where it is seen best, '.crown-dawn', if that isn't the place of its part. A press leads there, and
                        its small picture is taken there; of one without a part, too
                  from: the version it was made from, if that isn't the picked one: what it is compared with
                  after: how many seconds after one has come there its small picture is taken, if not 6
                  down:  how many screens further down it is taken, where what is different comes with the scrolling: 0.6
      parts,      the parts of the page that ideas are about, in the page's order: { path: 'The Path', hills: { name: 'The hills',
                  at: ['.evening', '#path'] } }. Without `at` it is the element with that id; several: the first is where one is led, and
                  from one idea to the next one stays at whichever one is at. { name } alone: all of the page, seen from its top
      aside,      what is passed over, out of the way: names of versions, and of groups with all that is in them, ['lamp', 'Earlier designs']

      about,      what it is for, in one sentence, where the part's own isn't enough
      notes,      what is different in each version, and what to watch, in a sentence or two of plain words: { aside: 'The film …' }; of one
                  that has no versions the sentence alone. True to what is seen: look at it first
      plays,      the way that shows what it is about, ['closed', 'open']: played once as one opens it, and at every press on a version;
                  null: none. Left out: the way that leads to the state it is first seen in (tile), if there is one
      uses,       where it stands: '/talks', or by version, { gold: '/talks', dusk: '/study/talks?tags=beads' }, or several
                  of one, ['/talks', '/study/talks?tags=beads']. An address of the site: it is on the site; one of a study:
                  it is being tried. Left out: it is being tried, here alone;  {}: it was not picked
      picked,     the version that was chosen and is on its way to the site: 'thread' (until uses says where it stands there)
      shows,      the thing itself, where that isn't all that is drawn: a selector, '.face-list > :first-child', or one for each
                  version, { wall: '.among__list' }. It is seen cut to that, and what is round it goes pale (hush.js)
      on,         what it lies on, the first being its own: ['night', 'paper'] (grounds.js; left out: all of them)
      wide,       true: it fills the room it is given;  'page': from edge to edge, as a part of a page does
      screen,     true: it needs a screen of its own (it lies over the page, or closes at a press elsewhere)
      tile,       how it is seen at first, where at rest on its own ground isn't best: { state, on, width, height, from } (the
                  width it is made for, px; the height of a screen of its own, and how far down it one looks; on: also by version);
                  at: 0.4, where versions differ in how they move: their small pictures are held so far through what each plays
                  (All of these are read before the piece is loaded, so each begins a line and is written out, with no name of the
                  file's in it)
      states,     { name: its props in that state }, the first as it stands at rest. `as: 'hover'` among them
                  ('active', 'focus-visible', or several: 'hover active') shows each thing to press in it as
                  if the pointer or the keyboard were on it: its CSS stays the real :hover
      ways,       [['playing', 'paused'], …]: the ways between two states, that can be played
      draw,       ({ go, state, on, ...props }) => <PlayRing {...props} onClick={() => go('playing')} />
                  go('playing') says that a press on it has taken it to another state
                  on: the name of its ground
      versions,   in place of draw, several to compare: { ring: draw, bead: draw }
    }
*/
const TEXTS = import.meta.glob('../*/piece.jsx', { query: '?raw', import: 'default', eager: true });
const NAMES = Object.keys(TEXTS).map((path) => path.split('/')[1]).sort();

/** Stands for whatever the file has under a name, so that a list can be read without it. */
const anything = new Proxy(() => {}, { get: () => anything, apply: () => anything });
const scope = new Proxy({}, { has: () => true, get: (_, key) => (key === Symbol.unscopables ? undefined : anything) });

/** What a piece's file says under `field`, without running it. */
function written(name, field, given) {
  const [, said] = TEXTS[`../${name}/piece.jsx`].match(new RegExp(`^  ${field}: ([\\s\\S]*?),\\n(?=  \\w|};)`, 'm')) ?? [];
  try {
    return said && (given ? new Function('scope', `with (scope) return (${said})`)(given) : new Function(`return (${said})`)());
  } catch {
    // It takes something of the file's own: unsaid, as far as one can tell from here
    return undefined;
  }
}

const partsAt = Object.entries(PAGES).flatMap(([page, { parts }]) => Object.keys(parts).map((part) => ({ page, part })));

/** The part a piece is of: 'talks/card'. Of one that doesn't say: the first word of its folder's name that is one of them. */
function homesOf(name, said) {
  if (said) return [said].flat().map((one) => (PAGES[one.split('/')[0]] && one.includes('/') ? one : `every/${one}`));
  const by = (is) => partsAt.find(({ part }) => is(part));
  const { page, part } = by((key) => name.startsWith(key)) ?? name.split('-').map((word) => by((key) => key === word)).find(Boolean) ?? { page: 'every', part: nameOf(name) };
  return [`${page}/${part}`];
}

/** What is known of a piece before it is loaded: the fields above, with `name` and `homes`. */
function toldOf(name) {
  const said = (field) => written(name, field);
  const names = said('names') ?? {};
  const told = {
    name,
    homes: homesOf(name, said('part')),
    // title: what they said before they had a part
    tab: said('tab') ?? said('title') ?? nameOf(name),
    names,
    ...Object.fromEntries(['groups', 'parts', 'changes', 'aside', 'about', 'notes', 'plays', 'uses', 'picked', 'shows', 'on', 'wide', 'screen', 'tile'].map((field) => [field, said(field)])),
  };
  const versions = Object.keys(written(name, 'versions', scope) ?? {});
  return { ...told, versions: inOrder(told, versions.length ? versions : Object.keys(names)) };
}

/** All there are, by name. */
export let PIECES = Object.fromEntries(NAMES.map((name) => [name, toldOf(name)]));

const { follow, tell } = followers();
export const usePieces = () => useSyncExternalStore(follow, () => PIECES);

/** Its versions, states and ways, as it says itself once a frame has loaded it (Alone.jsx). */
export function learn({ name, ...said }) {
  if (!PIECES[name] || PIECES[name].states) return;
  // A copy: a list that was made in the frame would keep the whole of it, long after it is gone
  const { versions, states, ways } = structuredClone({ versions: said.versions, states: said.states, ways: said.ways });
  PIECES = { ...PIECES, [name]: { ...PIECES[name], versions: inOrder(PIECES[name], versions), states, ways } };
  tell();
}

/** gold: 'Gold, and an outline' */
export const nameOfVersion = ({ names, tab, versions }, version) => names[version] ?? (versions.length > 1 ? nameOf(version) : tab);

export { placesOf };
export const isOnSite = (piece) => piece.versions.some((version) => standingOf(piece, version).status === ON_SITE);
/** What is different in a version, and what to watch. */
export const noteOf = ({ notes }, version) => (typeof notes === 'object' ? notes[version] : notes);

/** Its versions by its groups, in the order one goes through them: [{ title, versions }]; without groups, all in one that has no title. */
export function groupsOf({ groups, versions }) {
  if (!groups) return [{ versions }];
  const named = Object.values(groups).flat();
  const all = Object.entries(groups).map(([title, own]) => ({ title, versions: own.filter((version) => versions.includes(version)) }));
  all.at(-1).versions.push(...versions.filter((version) => !named.includes(version)));
  return all.filter((group) => group.versions.length);
}

const byStanding = (a, b) => isOnSite(b) - isOnSite(a) || Boolean(b.uses && Object.keys(b.uses).length) - Boolean(a.uses && Object.keys(a.uses).length) || a.name.localeCompare(b.name);

/** A page's parts that have pieces, in the page's order, and then those nobody knows: [{ key, page, name, about, …, pieces }]. */
export function partsOf(page) {
  const { parts } = PAGES[page];
  const all = Object.values(PIECES);
  const own = all.flatMap(({ homes }) => homes).filter((home) => home.startsWith(`${page}/`)).map((home) => home.slice(page.length + 1));
  const keys = [...Object.keys(parts), ...new Set(own.filter((key) => !parts[key]).sort())];
  return keys.flatMap((key) => {
    const pieces = all.filter(({ homes }) => homes.includes(`${page}/${key}`)).sort(byStanding);
    return pieces.length ? [{ key, page, name: nameOf(key), ...parts[key], pieces }] : [];
  });
}

/** The part a piece is looked at in: its home, or the one it has on `page`. */
export function partOf({ homes }, page) {
  const home = homes.find((one) => one.startsWith(`${page}/`)) ?? homes[0];
  return partsOf(home.split('/')[0]).find(({ key }) => home.endsWith(`/${key}`));
}
