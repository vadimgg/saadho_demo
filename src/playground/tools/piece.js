/*
  A piece, loaded: what its folder's piece.jsx says of it, with whatever it left unsaid. Only the frame it lives in loads it
  (Alone.jsx), so that nothing of it, nor a mistake in it, reaches the playground round it.
*/
const FILES = import.meta.glob('../*/piece.jsx');

/** play-ring: Play ring */
export const nameOf = (name) => name[0].toUpperCase() + name.slice(1).replaceAll('-', ' ');

export const ON_SITE = 'On the site';
export const PICKED = 'Picked, on its way to the site';
export const IN_STUDY = 'In a study';
export const NOT_PICKED = 'Not picked';
const STATUSES = [ON_SITE, PICKED, IN_STUDY, undefined, NOT_PICKED];

/** uses, as a list: [{ version, or null for all of them; address; isSite }] */
export const placesOf = (uses = {}) =>
  Object.entries(typeof uses === 'object' && !Array.isArray(uses) ? uses : { '': uses }).flatMap(([version, addresses]) =>
    [addresses].flat().map((address) => ({ version: version || null, address, isSite: !address.startsWith('/study/') })),
  );

/** How a version stands: { status: one of the above, or nothing of one that is only here; address: where it is seen }. */
export function standingOf({ uses, picked }, version) {
  const own = placesOf(uses).filter((place) => place.version === version || !place.version);
  const { isSite, address } = own.find((place) => place.isSite) ?? own[0] ?? {};
  if (isSite) return { status: ON_SITE, address };
  if (picked === version) return { status: PICKED, address };
  if (address) return { status: IN_STUDY, address };
  return { status: uses && !placesOf(uses).length ? NOT_PICKED : undefined };
}

/** The versions' names, the one on the site first, then what is picked or in a study. */
export const inOrder = (piece, versions) =>
  versions.toSorted((a, b) => STATUSES.indexOf(standingOf(piece, a).status) - STATUSES.indexOf(standingOf(piece, b).status));

export async function pieceNamed(name) {
  const load = FILES[`../${name}/piece.jsx`];
  if (!load) throw new Error(`there is no src/playground/${name}/piece.jsx`);
  const { states = { 'at rest': {} }, ways = [], draw, versions = { own: draw }, ...rest } = (await load()).default;
  const wrong = ways.flat().find((state) => !states[state]);
  if (wrong) throw new Error(`a way of “${name}” names the state “${wrong}”, which it hasn't: ${Object.keys(states).join(', ')}`);
  if (Object.values(versions).some((v) => typeof v !== 'function')) throw new Error(`“${name}” needs a draw, or versions that are each one`);
  return { ...rest, name, states, ways, versions };
}
