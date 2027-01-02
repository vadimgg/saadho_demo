import { nameOf, ON_SITE, PICKED, standingOf } from './standing.js';

/*
  The versions of a whole page as they are looked for and decided on (FullMenu.jsx), in three levels:

    a design          a page of its own: the one that was picked, and the others
    a part            what was changed in it: a section, only the pictures, all of it
    its variants      each with the version it was made from

  What a piece says for it: `picked`, `parts`, `changes`, `aside` (pieces.js). One that says nothing of it has designs only. What the owner
  pressed (ratings.js) wins over `aside`.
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
export const callOf = (piece, version) => changeOf(piece, version).called ?? piece.names[version] ?? nameOf(version);
export const nameOfPart = (piece, part) => partIn(piece, part).name ?? nameOf(part);
export const kindOfPart = (piece, part) => partIn(piece, part).kind ?? 'A section';

/** The design a version is a variant of; of a design, itself. */
export function designOf(piece, version) {
  const way = [version];
  for (let one = version; partOf(piece, one) && madeFrom(piece, one) && !way.includes(madeFrom(piece, one)); ) way.push((one = madeFrom(piece, one)));
  return way.at(-1);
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

/** The name of the small picture of a design as it is at a part that has variants: its own, where the part is all of it. */
export const asItIs = (piece, design, part) => (placesOfPart(piece, part).length || partIn(piece, part).down ? `${design}@${part}` : design);

/** Where each small picture of a whole page is taken (board/stills.js): { name: { version, places, after, down } }. */
export function shotsOf(piece) {
  const own = piece.versions.map((version) => [version, { version, places: placesOf(piece, version), after: changeOf(piece, version).after, down: changeOf(piece, version).down }]);
  const were = piece.versions.filter((version) => designOf(piece, version) !== version).map((version) => {
    const [design, part] = [designOf(piece, version), partOf(piece, version)];
    return [asItIs(piece, design, part), { version: design, places: placesOfPart(piece, part), after: partIn(piece, part).after, down: partIn(piece, part).down }];
  });
  return { ...Object.fromEntries(were), ...Object.fromEntries(own) };
}

/** Its versions by its groups: [{ title, versions }]; those no group names are in the last, and without groups all are in one that has no title. */
function groupsOf({ groups, versions }) {
  if (!groups) return [{ versions }];
  const named = Object.values(groups).flat();
  const all = Object.entries(groups).map(([title, own]) => ({ title, versions: own.filter((version) => versions.includes(version)) }));
  all.at(-1).versions.push(...versions.filter((version) => !named.includes(version)));
  return all;
}

/**
 * All of it in its levels, by where it lies: { open, earlier, archive }, each [{ design, title, isHere, parts: [{ part, variants }] }].
 * title: of its group;  isHere: false where only a variant of it lies there
 * ratings: { version: 'good' | 'not' | 'archive' } (ratings.js). What is not good goes behind the others
 */
export function treeOf(piece, ratings = {}) {
  const { parts = {}, aside = [] } = piece;
  const main = mainOf(piece);
  const groups = groupsOf(piece);
  const all = groups.flatMap(({ title, versions }) => versions.map((version) => ({ version, title, design: designOf(piece, version) })));
  const family = Object.groupBy(all, ({ design }) => design);
  const isAside = ({ version, title }) => version !== main && (aside.includes(version) || aside.includes(title));

  const placeOf = (one) => {
    const own = all.find(({ version }) => version === one.design);
    if ([one.version, one.design].some((version) => ratings[version] === 'archive')) return 'archive';
    if (one !== own && aside.includes(one.version) && ratings[one.version] !== 'good') return 'earlier';
    return isAside(own) && !family[one.design].some(({ version }) => ratings[version] === 'good') ? 'earlier' : 'open';
  };
  const places = Map.groupBy(all, placeOf);
  const notLast = (versionOf) => (a, b) => (ratings[versionOf(a)] === 'not') - (ratings[versionOf(b)] === 'not');
  const order = (part) => (Object.hasOwn(parts, part) ? Object.keys(parts).indexOf(part) : Infinity);

  const nodesIn = (place) => {
    const here = places.get(place) ?? [];
    return [...new Set(here.map(({ design }) => design))].map((design) => {
      const variants = here.filter((one) => one.design === design && one.version !== design).map(({ version }) => version);
      return {
        design,
        title: all.find(({ version }) => version === design).title,
        isHere: here.some(({ version }) => version === design),
        parts: [...Map.groupBy(variants, (version) => partOf(piece, version))]
          .map(([part, own]) => ({ part, variants: own.sort(notLast((version) => version)) }))
          .sort((a, b) => order(a.part) - order(b.part) || 0),
      };
    }).sort((a, b) => (b.design === main) - (a.design === main) || notLast(({ design }) => design)(a, b));
  };
  return { open: nodesIn('open'), earlier: nodesIn('earlier'), archive: nodesIn('archive') };
}

/** Where a version lies: { place, node }. */
export function lieOf(piece, tree, version) {
  const place = Object.keys(tree).find((one) => tree[one].some((node) => versionsOf(node).includes(version))) ?? 'open';
  return { place, node: tree[place].find(({ design }) => design === designOf(piece, version)) };
}

export const versionsOf = ({ design, isHere, parts }) => [...(isHere ? [design] : []), ...parts.flatMap(({ variants }) => variants)];
/** Only those of them that `keep` says. */
export const only = (nodes, keep) => nodes.map((node) => ({ ...node, isHere: node.isHere && keep(node.design), parts: node.parts.map((one) => ({ ...one, variants: one.variants.filter(keep) })).filter(({ variants }) => variants.length) }))
  .filter((node) => versionsOf(node).length);

/**
 * Those one goes through from a version, in an order that no rating changes: the variants of the same part; from a design as it is at a part (asked),
 * it and those; or the designs that lie where it does.
 */
export function besides(piece, tree, version, asked) {
  const inOrder = (versions) => piece.versions.filter((one) => versions.includes(one));
  const { place, node } = lieOf(piece, tree, version);
  if (!node) return [version];
  const part = version === node.design ? asked : partOf(piece, version);
  const variants = inOrder(node.parts.find((one) => one.part === part)?.variants ?? []);
  // A variant alone is gone through with the design it was made from
  if (version !== node.design && variants.length > 1) return variants;
  if (version !== node.design) return [node.design, version];
  if (variants.length) return [version, ...variants];
  const designs = inOrder(tree[place].filter(({ isHere }) => isHere).map(({ design }) => design));
  return designs.length > 1 ? designs : [version, ...inOrder(node.parts[0]?.variants ?? [])];
}
