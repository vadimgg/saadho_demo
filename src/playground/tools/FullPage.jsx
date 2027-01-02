import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { link, withChanges, write } from './address.js';
import { FullBar } from './FullBar.jsx';
import { besides, designOf, madeFrom, mainOf, partOf, placesAsked, placesOf, treeOf, versionsOf } from './ideas.js';
import { ALL, frameOf, lookOf } from './look.js';
import { nameOfVersion } from './pieces.js';
import { rate, useRatings } from './ratings.js';
import { markSeen } from './seen.js';
import { frames } from './time.js';
import { FIRST } from './turns.js';
import { useAside } from './useAside.js';
import { useFrame } from './useFrame.js';
import { goTo, isAt, sameIn, stands, topOf } from './where.js';
import './full-page.css';

/** So many stay loaded, so that going back to one one has just seen is at once. */
const KEPT = 3;
const TYPES = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]';

/**
 * A piece that is a whole page, over the whole window, as it is read (?room=full, look.js). Low in the corner is the list of its versions
 * (FullBar.jsx), and what one thinks of the one on show. One goes to a version at the part that is different in it (ideas.js), and what moves there begins as one comes; from one
 * variant of a part to the next one stays at that part. To compare, one goes to what it was made from and back, at the same place, and both
 * stay as they are. Each is a frame of its own, laid over the one before once it stands. With no version in the address the list is open from the start.
 */
export function FullPage({ piece, address }) {
  const params = useMemo(() => new URLSearchParams(address.split('?')[1]), [address]);
  const look = useMemo(() => lookOf(params, piece), [params, piece]);
  const { states = [] } = piece;
  const { ratings, wrong, isKnown } = useRatings(piece);
  const tree = useMemo(() => treeOf(piece, ratings), [piece, ratings]);
  const isNamed = params.has('version');
  const version = isNamed ? look.version : (versionsOf(tree.open[0] ?? { parts: [] })[0] ?? piece.versions[0]);
  const part = params.get('part');
  // One goes through the variants of one part (ideas.js, besides), or through the designs. What is rated while one looks at it stays in its place until one goes on
  const [came, setCame] = useState(null);
  if (isKnown && came?.version !== version) setCame({ version, is: ratings[version] });
  const was = came?.version === version ? came.is : ratings[version];
  const versions = useMemo(() => besides(piece, treeOf(piece, { ...ratings, [version]: was }), version, part), [piece, ratings, version, was, part]);
  const all = states.filter((one) => one !== ALL);
  // Its states are known once the first frame has told them: until then none is its first
  const first = all[0];
  const state = first && !all.includes(look.state) ? first : look.state;
  const isIt = (sheet) => !sheet.isOver && sheet.version === version && (sheet.state ?? first) === (state ?? first);

  const [sheets, setSheets] = useState([]);
  const [shown, setShown] = useState({});
  const [leads, setLeads] = useState(null);
  const [isOpen, setOpen] = useState(!isNamed);
  const [isWriting, setWriting] = useState(false);
  const open = (is) => {
    setOpen(is);
    if (is) setWriting(false);
  };
  // How one goes to the version asked for; each press is one. isSame: to compare;  isStill: nothing was pressed
  const [going, setGoing] = useState({ isStill: true });
  const gone = useRef(null);
  const [back, setBack] = useState(null);
  const wins = useRef(new Map());
  const count = useRef(0);
  const bar = useRef(null);
  const wanted = sheets.find(isIt);
  useEffect(() => markSeen(piece, [version])(), [piece, version]);
  useEffect(() => setLeads(null), [address]);

  useEffect(() => {
    if (wanted) return;
    const id = ++count.current;
    setSheets((were) => {
      // Never in another order: a frame that is moved is loaded anew
      const kept = were.filter((one) => wins.current.has(one.id) && !one.isOver).slice(1 - KEPT);
      const now = were.find((one) => one.id === shown.now);
      return [...(now && !kept.includes(now) ? [now] : []), ...kept, { id, version, state }];
    });
  }, [wanted, version, state, shown.now]);

  // The one asked for stands: it is taken to its place, and comes
  const [standing, setStanding] = useState([]);
  const isStanding = wanted && standing.includes(wanted.id);
  useEffect(() => {
    if (!isStanding || (shown.now === wanted.id && gone.current === going)) return undefined;
    let isLeft = false;
    gone.current = going;
    const win = wins.current.get(wanted.id);
    const before = sheets.find(({ id }) => id === shown.now);
    const from = before && wins.current.get(before.id);
    const places = placesAsked(piece, version, part);
    const question = partOf(piece, version);
    const isSameQuestion = () => question && partOf(piece, before.version) === question && isAt(from, places);
    const isOtherState = () => before.version === version && (before.state ?? first) !== (wanted.state ?? first);
    const staysThere = from && (going.isSame || isOtherState() || (places.length ? isSameQuestion() : !piece.groups && !going.isStill));
    goTo(win, staysThere ? sameIn(from, win) : topOf(win, places)).then(() => frames(2)).then(() => {
      if (!isLeft) setShown((was) => (was.now === wanted.id ? was : { now: wanted.id, before: was.now }));
    });
    return () => {
      isLeft = true;
    };
  }, [isStanding, wanted?.id, shown.now, going]); // eslint-disable-line react-hooks/exhaustive-deps

  // The keyboard is on the page, unless it is on the bar
  useEffect(() => {
    if (shown.now && !bar.current.contains(document.activeElement)) wins.current.get(shown.now).focus();
  }, [shown.now]);

  // To a version, at the part that is different in it
  const show = (one, at) => {
    setBack(null);
    setGoing({});
    // What moves at that part is seen from its beginning: a new frame, if it was there before
    if (at || placesOf(piece, one).length) setSheets((were) => were.map((sheet) => (sheet.version === one && wins.current.has(sheet.id) ? { ...sheet, isOver: true } : sheet)));
    // Chosen in the list: one goes on with the page
    if (isOpen) wins.current.get(shown.now)?.focus();
    open(false);
    write({ version: one, part: at ?? (placesOf(piece, one).length ? 'own' : null) });
  };
  const step = (by) => {
    const next = versions[(versions.indexOf(version) + by + versions.length) % versions.length];
    // The design itself, among the variants of a part: at that part
    show(next, next === designOf(piece, version) && versions.some((one) => partOf(piece, one)) ? (partOf(piece, version) ?? part ?? undefined) : undefined);
  };
  const writeOf = (is) => {
    setWriting(is);
    if (is) setOpen(false);
    else wins.current.get(shown.now)?.focus();
  };
  const onRate = (one, is) => rate(`${piece.name}/${one}`, is);
  const press = (is) => onRate(version, ratings[version] === is ? null : is);

  // What it is compared with: where one came from to compare; what it was made from; or the last one seen
  const [last, setLast] = useState(null);
  const lately = useRef(version);
  useEffect(() => {
    if (lately.current !== version) setLast(lately.current);
    lately.current = version;
  }, [version]);
  const other = back ?? madeFrom(piece, version) ?? last;
  const compare = () => {
    if (!other) return;
    setBack(back === null ? version : null);
    setGoing({ isSame: true });
    write({ version: other, part: partOf(piece, other) ?? partOf(piece, version) ?? null });
  };
  const close = withChanges(address, { room: null, part: null });
  const latest = useRef();
  latest.isOpen = isOpen;
  latest.current = (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    if (e.key === 'Escape' && isOpen) return void open(false);
    if (e.key === 'Escape' && isWriting) return void setWriting(false);
    if (e.key === 'Escape') return void link(close).onClick(e);
    if (piece.versions.length < 2 || e.target.closest?.(TYPES)) return;
    const does = { ArrowLeft: () => step(-1), ArrowRight: () => step(1), c: compare, d: () => open(!isOpen), w: () => writeOf(!isWriting), g: () => press('good'), n: () => press('not'), a: () => version !== mainOf(piece) && press('archive') }[e.key];
    if (!does) return;
    e.preventDefault();
    does();
  };
  useEffect(() => {
    const press = (e) => latest.current(e);
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, []);

  const onStand = useCallback((id, win) => {
    wins.current.set(id, win);
    win.addEventListener('keydown', (e) => latest.current(e));
    // One goes on with the page: the list is out of its way
    const goOn = () => {
      if (!latest.isOpen) return;
      if (bar.current.contains(document.activeElement)) win.focus();
      setOpen(false);
    };
    for (const does of ['wheel', 'touchmove', 'pointerdown']) win.addEventListener(does, goOn, { passive: true });
    setStanding((were) => [...were, id]);
  }, []);
  const onLeave = useCallback((id) => {
    wins.current.delete(id);
    setStanding((were) => were.filter((one) => one !== id));
  }, []);
  const onHear = (sheet, what, detail) => {
    if (sheet.id !== shown.now) return;
    if (what === 'leads') setLeads(detail.to);
    // A press on the page itself has taken it to another state
    if (what === 'went') {
      setSheets((were) => were.map((one) => (one.id === sheet.id ? { ...one, state: detail.state } : one)));
      write({ state: detail.state });
    }
  };

  const win = wins.current.get(shown.now);
  const { isAside, isAtTop } = useAside(win);
  const own = part ? placesAsked(piece, version, part) : placesOf(piece, version);
  return (
    <main id="main" className="full-page">
      <h1 className="visually-hidden">{nameOfVersion(piece, version)}</h1>
      {sheets.map((sheet) => (
        <Sheet
          key={sheet.id}
          sheet={sheet}
          address={frameOf(piece.name, sheet.version, { ...look, state: sheet.state, way: null, on: look.groundOf(sheet.version) })}
          is={sheet.id === shown.now ? 'shown' : sheet.id === shown.before ? 'before' : undefined}
          title={nameOfVersion(piece, sheet.version)}
          {...{ onStand, onLeave, onHear }}
        />
      ))}
      <FullBar
        ref={bar}
        {...{ piece, tree, ratings, wrong, version, versions, part, state, close, isAside, leads, isOpen, isWriting, other }}
        states={all}
        isComing={shown.now !== wanted?.id}
        isBack={back !== null}
        onOpen={open}
        onShow={show}
        onStep={step}
        onRate={onRate}
        onWrite={writeOf}
        onCompare={compare}
        // Between its top and the part that is different
        isAtTop={isAtTop}
        onJump={own.length > 0 && win ? () => win.scrollTo({ top: isAtTop ? topOf(win, own) : 0, behavior: 'instant' }) : null}
        // Over the bar, too, the wheel moves the page
        onWheel={(e) => win?.scrollBy({ top: e.deltaY, behavior: 'instant' })}
      />
    </main>
  );
}

/** One version in one state, in its frame. is: 'shown', 'before': under the one that comes */
function Sheet({ sheet, address, is, title, onStand, onLeave, onHear }) {
  const box = useRef(null);
  const [isAtRest, setAtRest] = useState(false);
  const hear = (what, detail) => {
    if (what === 'rests') setAtRest(true);
    onHear(sheet, what, detail);
  };
  const { ref, src, isReady } = useFrame({ box, address, rank: FIRST, onHear: hear });
  useEffect(() => {
    if (!isReady || !isAtRest) return undefined;
    let isLeft = false;
    const win = ref.current.contentWindow;
    stands(win).then(() => isLeft || onStand(sheet.id, win));
    return () => {
      isLeft = true;
      onLeave(sheet.id);
    };
  }, [isReady, isAtRest, ref, sheet.id, onStand, onLeave]);
  return (
    <div className="full-page__sheet" ref={box} data-is={is} inert={is !== 'shown'}>
      <iframe className="full-page__frame" ref={ref} src={src ?? undefined} title={title} />
    </div>
  );
}
