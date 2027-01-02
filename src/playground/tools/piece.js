/*
  A piece, loaded: what its folder's piece.jsx says of it, with whatever it left unsaid. Only the frame it lives in loads it
  (Alone.jsx), so that nothing of it, nor a mistake in it, reaches the playground round it.
*/
const FILES = import.meta.glob('../*/piece.jsx');

export * from './standing.js';

export async function pieceNamed(name) {
  const load = FILES[`../${name}/piece.jsx`];
  if (!load) throw new Error(`there is no src/playground/${name}/piece.jsx`);
  const { states = { 'at rest': {} }, ways = [], draw, versions = { own: draw }, ...rest } = (await load()).default;
  const wrong = ways.flat().find((state) => !states[state]);
  if (wrong) throw new Error(`a way of “${name}” names the state “${wrong}”, which it hasn't: ${Object.keys(states).join(', ')}`);
  if (Object.values(versions).some((v) => typeof v !== 'function')) throw new Error(`“${name}” needs a draw, or versions that are each one`);
  return { ...rest, name, states, ways, versions };
}
