import { nameOf, ON_SITE, PICKED, standingOf } from './piece.js';
import { groupsOf } from './pieces.js';

/*
  The versions of a whole page as they are decided on (FullMenu.jsx): the page that was picked, the ideas that are open, by the part of the
  page each is about, and apart from them what is passed over. What a piece says for it: `picked`, `parts`, `changes`, `aside` (pieces.js).
*/

/** The one all others are measured by: the one on the site, or picked; nothing where there is none yet. */
export const mainOf = (piece) => [ON_SITE, PICKED].map((is) => piece.versions.find((version) => standingOf(piece, version).status === is)).find(Boolean);

const changeOf = ({ changes = {} }, version) => changes[version] ?? {};
const partIn = ({ parts = {} }, key) => (typeof parts[key] === 'string' ? { name: parts[key] } : (parts[key] ?? {}));
const listOf = (one) => (one ? [one].flat() : []);

export const partOf = (piece, version) => changeOf(piece, version).part;
/** What is different, in a few words, or nothing. */
export const saysOf = (piece, version) => changeOf(piece, version).says;
/** The version it was made from: its own word for it, or the one all are measured by. */
export const madeFrom = (piece, version) => {
  const from = changeOf(piece, version).from ?? mainOf(piece);
  return from === version || !piece.versions.includes(from) ? undefined : from;
};
/** In which part of the page it is different, as it is called; of the one all are measured by, what it is. */
export function aboutOf(piece, version) {
  if (version === mainOf(piece)) return standingOf(piece, version).status === ON_SITE ? ON_SITE : 'Picked';
  const part = partOf(piece, version);
  return part && (partIn(piece, part).name ?? nameOf(part));
}

/** Where on the page a version is different, as selectors, the first being the one it is shown at; none: it is seen from its top. */
export function placesOf(piece, version) {
  const { part, at } = changeOf(piece, version);
  return at ? listOf(at) : part ? placesOfPart(piece, part) : [];
}
/** Of a part of the page: what the piece says, or the element that has its name. */
const placesOfPart = (piece, part) => listOf(partIn(piece, part).at ?? (typeof piece.parts?.[part] === 'object' ? null : `#${part}`));

/** What `part` in the address asks for (look.js): `own`, or a part by its name. */
export const placesAsked = (piece, version, part) => (part === 'own' ? placesOf(piece, version) : part ? placesOfPart(piece, part) : []);

/** { open, aside }: each [{ title, versions }], in the order one goes through them. */
export function ideasOf(piece) {
  const { versions, parts = {}, aside = [] } = piece;
  const main = mainOf(piece);
  const groups = groupsOf(piece);
  const rank = (version) => (Object.keys(parts).includes(partOf(piece, version)) ? Object.keys(parts).indexOf(partOf(piece, version)) : Infinity);
  const isFirst = (version) => version === main || (partOf(piece, version) && !aside.includes(version));
  const byPart = groups.flatMap((group) => group.versions).filter((version) => version !== main && isFirst(version)).sort((a, b) => rank(a) - rank(b) || 0);
  const rest = groups.flatMap(({ title, versions: own }) => {
    const others = own.filter((version) => !isFirst(version));
    const isAside = (version) => aside.includes(title) || aside.includes(version);
    return [{ title, versions: others.filter((version) => !isAside(version)) }, { title, versions: others.filter(isAside), isAside: true }];
  }).filter((group) => group.versions.length);
  const first = [...(main ? [main] : []), ...byPart];
  const open = rest.filter((group) => !group.isAside);
  // Without groups nothing parts them
  const all = groups.length === 1 && !groups[0].title ? [{ versions: [...first, ...open.flatMap((group) => group.versions)] }] : [{ versions: first }, ...open];
  const shown = all.filter((group) => group.versions.length);
  const passed = rest.filter((group) => group.isAside);
  return shown.length || !versions.length ? { open: shown, aside: passed } : { open: passed, aside: [] };
}
export const versionsIn = (groups) => groups.flatMap((group) => group.versions);
