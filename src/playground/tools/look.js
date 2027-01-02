import { NO_THEME, THEMES } from '#studies/themes.js';
import { standingOf, ON_SITE } from './piece.js';
import { GROUNDS } from './grounds.js';

/*
  How a piece is looked at, as the address says it, so that a link or a screenshot shows exactly that:
    ?version=ring       one of its versions
    ?room=phone         as on a phone, a tablet or a laptop (SCREENS);  all: the three beside each other;  or so many px wide: 560
                        full: a whole page over the whole window, with a list of its versions in the corner (FullPage.jsx)
                        Left out: close up, the thing alone, a small one larger than it is;  real: close up, in its true size
    ?state=playing      one of its states
    ?way=playing.paused the way from one to the other, played;  over=1: again and again
                        With neither of the two it plays what it is about (`plays`, pieces.js), once
    ?on=night           what it lies on
    ?speed=0.1          1, 0.25, 0.1, or 0: stopped, at=0.4 of the way through
    ?motion=0           reduced motion, as if it were asked for
    ?theme=dusk         one of the site's themes
    ?fill=1             the piece alone in the window
    ?page=talk          of a piece that has a part on several pages, the one it is looked at on
    ?part=own           over the whole window: at the part that is different in this version, not at its top;  path: at a part by its name;
                        of a design: as it is at a part that has variants, which the arrow keys then go through
                        (`parts`, pieces.js), or its id on the page
    ?tools=0            the piece alone, without any of the playground: what its frames show, and what a screenshot is made of. Here
                        `version` may be several (ring,bead) or all, `state` and `on` all: they stand beside each other. With no version, all of
                        them, but of what fills a page or needs a screen of its own the one on the site
*/
export const ALL = 'all';
/** Close up, but no larger than it is. */
export const REAL = 'real';
/** Over the whole window: of what is a whole page, and not a part shown on one. */
export const FULL = 'full';
export const isWholePage = ({ wide, screen, shows }) => wide === 'page' && Boolean(screen) && !shows;
const SPEEDS = ['1', '0.25', '0.1', '0'];

/** The screens a piece is looked at on, px. tall: of one that needs a screen of its own */
export const SCREENS = { phone: { name: 'Phone', wide: 390, tall: 844 }, tablet: { name: 'Tablet', wide: 820, tall: 1180 }, laptop: { name: 'Laptop', wide: 1280, tall: 800 } };
export const NARROWEST = 320;
export const WIDEST = 1600;

const orAll = (names) => (names.length > 1 ? [...names, ALL] : names);

/** What the address says for every version of it alike. piece: pieces.js, or loaded. */
function sharedOf(params, piece, states, ways) {
  const of = (key, names, own) => (names.includes(params.get(key)) ? params.get(key) : own);
  const at = Number(params.get('at') ?? 0.5);
  return {
    states,
    ways,
    grounds: orAll(piece.on ?? Object.keys(GROUNDS)),
    way: of('way', ways, null),
    isOver: params.get('over') === '1',
    speed: of('speed', SPEEDS, '1'),
    at: at >= 0 && at <= 1 ? at : 0.5,
    isStill: params.get('motion') === '0',
    theme: of('theme', THEMES, NO_THEME),
  };
}

const asked = (params, versions) => (params.get('version') ?? '').split(',').filter((name) => versions.includes(name));
const waysOf = (ways) => ways.map((way) => way.join('.'));

/** How a piece stands in its frame (Alone.jsx), with nothing but the address to go by. */
export function lookAlone(params, piece) {
  const versions = Object.keys(piece.versions);
  const states = orAll(Object.keys(piece.states));
  const shared = sharedOf(params, piece, states, waysOf(piece.ways));
  const isOne = piece.screen || piece.wide === 'page';
  const main = versions.find((version) => standingOf(piece, version).status === ON_SITE) ?? versions.find((version) => standingOf(piece, version).status) ?? versions[0];
  const own = asked(params, versions);
  return {
    ...shared,
    state: states.includes(params.get('state')) ? params.get('state') : states[0],
    on: shared.grounds.includes(params.get('on')) ? params.get('on') : shared.grounds[0],
    shown: own.length ? own : isOne && params.get('version') !== ALL ? [main] : versions,
  };
}

/** phone, tablet, laptop, all, full or a width in px; null: close up. */
function roomOf(room, piece) {
  if (room === FULL) return isWholePage(piece) ? FULL : null;
  if (SCREENS[room] || room === ALL || room === REAL) return room;
  const wide = Math.round(Number(room));
  return wide >= NARROWEST && wide <= WIDEST ? (Object.keys(SCREENS).find((name) => SCREENS[name].wide === wide) ?? wide) : null;
}

/** How it is looked at in the playground. Its states and ways are known once it has been seen (pieces.js, learn). */
export function lookOf(params, piece) {
  const { versions, tile = {}, plays, states = [], ways = [] } = piece;
  const [version = versions[0] ?? null] = asked(params, versions);
  const shared = sharedOf(params, piece, states, waysOf(ways));
  const ownState = tile.state ?? plays?.[1] ?? states[0];
  const ownWay = plays === undefined ? (shared.ways.find((way) => tile.state && way.endsWith(`.${tile.state}`)) ?? null) : (plays?.join('.') ?? null);
  const isOwn = !params.has('state') && !params.has('way');
  const on = shared.grounds.includes(params.get('on')) ? params.get('on') : null;
  return {
    ...shared,
    version,
    ownState,
    ownWay,
    // One it hasn't is said by its frame
    state: params.get('state') ?? ownState,
    way: isOwn && states.length ? ownWay : shared.way,
    on,
    groundOf: (one) => on ?? (typeof tile.on === 'object' ? tile.on[one] : tile.on) ?? shared.grounds[0],
    room: roomOf(params.get('room'), piece),
    fills: params.get('fill') === '1',
  };
}

/** The address of a version by itself, as its frame shows it. */
export function frameOf(name, version, { state, way, isOver, speed, at, isStill, theme, on }) {
  const said = { tools: 0, version, state, on, way, over: isOver && way ? 1 : null, speed: speed === '1' ? null : speed, at: speed === '0' ? at : null, motion: isStill ? 0 : null, theme: theme === NO_THEME ? null : theme };
  return `/playground/${name}?${new URLSearchParams(Object.entries(said).filter(([, value]) => value !== null && value !== undefined))}`;
}
