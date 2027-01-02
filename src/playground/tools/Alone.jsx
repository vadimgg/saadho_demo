import './asIf.js';
import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { NO_THEME } from '#studies/themes.js';
import { useAddress, write } from './address.js';
import { lookAlone } from './look.js';
import { pieceNamed } from './piece.js';
import { Stages } from './Stages.jsx';
import { begin, frames } from './time.js';
import './alone.css';

/** What Vite says is wrong with a file: a failed import doesn't tell, and is there a moment before it (ms). */
let mistake = null;
const MOMENT = 300;
import.meta.hot?.on('vite:error', ({ err }) => (mistake = `${err.message}\n${err.loc ? `${err.loc.file.split('/src/').at(-1)}, line ${err.loc.line}` : ''}`));

/** A word to the playground round this frame: told, ready, rests, went, leads (useFrame.js). */
const tellOut = (what, detail) => {
  if (window.parent !== window) window.parent.dispatchEvent(new CustomEvent(`playground:${what}`, { detail: { ...detail, from: window } }));
};

/** Whatever came as it opened is there: what begins from now on is seen to its end. */
const tellRest = () => tellOut('rests');

/** What comes into sight in a frame scrolls its own window, and would take the page round it along: that stays where it is. */
if (window.parent !== window) {
  const { scrollIntoView } = Element.prototype;
  Element.prototype.scrollIntoView = function comeIntoSight(how) {
    const { scrollX: left, scrollY: top } = window.parent;
    scrollIntoView.call(this, how);
    window.parent.scrollTo({ left, top, behavior: 'instant' });
  };
}

/**
 * A piece by itself, /playground/<name>?tools=0, as the address says (look.js): what every picture in the playground shows,
 * each in a frame of its own, so it is used as on a page, at a window's true width, and nothing of it reaches the others.
 */
export default function Alone({ name }) {
  const address = useAddress();
  const [{ piece, wrong }, set] = useState({});
  const [times, setTimes] = useState(0);
  useEffect(() => {
    pieceNamed(name).then(
      (found) => {
        set({ piece: found });
        tellOut('told', { name, versions: Object.keys(found.versions), states: Object.keys(found.states), ways: found.ways });
      },
      (error) => {
        console.error(error);
        setTimeout(() => set({ wrong: mistake ?? error.message }), MOMENT);
      },
    );
  }, [name]);
  useEffect(() => {
    if (!piece && !wrong) return undefined;
    let isLeft = false;
    document.fonts.ready.then(() => frames(2)).then(() => {
      if (isLeft) return;
      tellOut('ready');
      if (wrong) tellRest();
    });
    return () => {
      isLeft = true;
    };
  }, [piece, wrong]);
  useEffect(() => {
    // Begun again, as it was at first
    const anew = () => setTimes((n) => n + 1);
    window.addEventListener('playground:anew', anew);
    window.addEventListener('click', stayHere);
    return () => {
      window.removeEventListener('playground:anew', anew);
      window.removeEventListener('click', stayHere);
    };
  }, []);

  if (wrong) return <main id="main" className="alone__wrong t-meta"><p>This piece can’t be shown:</p><pre>{wrong}</pre></main>;
  return piece ? <Shown key={times} piece={piece} address={address} /> : null;
}

function Shown({ piece, address }) {
  const look = useMemo(() => lookAlone(new URLSearchParams(address.split('?')[1]), piece), [address, piece]);
  useLayoutEffect(() => {
    if (look.theme === NO_THEME) delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = look.theme;
  }, [look.theme]);
  // A press on the piece itself
  const go = useCallback((state) => {
    begin();
    write({ state, way: null, over: null });
    tellOut('went', { state });
  }, []);
  return <main id="main"><Stages piece={piece} look={look} go={go} onRest={tellRest} /></main>;
}

/** In a frame, a link to another page of the site doesn't put that page in the piece's place: the playground says where it leads. */
function stayHere(e) {
  const to = e.target.closest?.('a[href]');
  if (window.parent === window || !to || e.defaultPrevented || to.target === '_blank') return;
  const { origin, pathname, hash, search } = new URL(to.href);
  if (origin === window.location.origin && pathname === window.location.pathname && hash) return;
  e.preventDefault();
  if (to.getAttribute('href') !== '#') tellOut('leads', { to: origin === window.location.origin ? pathname + search + hash : to.href });
}
