import { useEffect, useEffectEvent, useMemo, useRef } from 'react';
import { go } from '../../playground/tools/address.js';
import { NOT_PICKED } from '../../playground/tools/piece.js';
import { usePieces } from '../../playground/tools/pieces.js';
import { RATINGS, useAllRatings } from '../../playground/tools/ratings.js';
import { chooses } from '../address.js';
import { Still } from '../Still.jsx';
import { isTold, Standing } from './Standing.jsx';
import './versions.css';

/** What the arrow keys do something else in. */
const TAKES_KEYS = 'input, textarea, select, [contenteditable], [role="slider"], [role="dialog"], [role="tablist"], dialog, video, audio';

/** What was made together, [[its name, versions], …]. Where most were made by themselves, all are one, without a name. */
function groupsOf(versions, pieces) {
  const groups = [...Map.groupBy(versions, ({ piece }) => piece)].map(([piece, all]) => [pieces[piece].tab, all]);
  const areAlone = groups.filter(([, all]) => all.length === 1).length > groups.length / 2;
  return groups.length < 2 || areAlone ? [['', versions]] : groups;
}

/**
 * Everything that was made for this part of the site, small, with what is different in each. A press brings one onto the screens, and on the one that is there
 * plays it again; the arrow keys go from one to the next. First is what is on the site, last what was not chosen.
 */
export function Versions({ card, open, hrefOf, again }) {
  const pieces = usePieces();
  const groups = useMemo(() => groupsOf(card.versions, pieces), [card.versions, pieces]);
  const list = useRef(null);
  const step = useEffectEvent((e) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.target.closest?.(TAKES_KEYS)) return;
    const ids = groups.flatMap(([, all]) => all.map(({ id }) => id));
    const next = ids[ids.indexOf(open.id) + by];
    if (!next) return;
    e.preventDefault();
    go(hrefOf(next), { isStep: false });
    const one = list.current.querySelector(`[data-id="${CSS.escape(next)}"]`);
    if (list.current.contains(document.activeElement)) one.focus({ preventScroll: true });
    one.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  useEffect(() => {
    const press = (e) => step(e);
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, []);
  // In one row (versions.css) the one on show is brought to the middle; the page itself stays where it is
  const isFirst = useRef(true);
  useEffect(() => {
    const row = list.current;
    const one = row?.querySelector('[aria-current]').parentElement;
    if (one) row.scrollTo({ left: one.offsetLeft - (row.clientWidth - one.offsetWidth) / 2, behavior: isFirst.current ? 'instant' : 'smooth' });
    isFirst.current = false;
  }, [open.id]);

  if (card.versions.length < 2) return null;
  return (
    <section className="versions no-bar" ref={list} aria-label="Its versions">
      {groups.map(([name, all]) => (
        <div key={all[0].id} className="versions__group">
          {name && <h3 className="versions__of t-meta">{name}</h3>}
          <ul className="versions__all">
            {all.map((one) => <li key={one.id} className="versions__one"><Version version={one} isOpen={one.id === open.id} href={hrefOf(one.id)} again={again} /></li>)}
          </ul>
        </div>
      ))}
    </section>
  );
}

function Version({ version: { id, piece, version, name, note, standing }, isOpen, href, again }) {
  const to = chooses(href);
  const rating = useAllRatings().ratings[id];
  const own = isOpen ? { href, onClick: (e) => (e.preventDefault(), again()) } : to;
  return (
    <a className="versions__to" data-id={id} {...own} aria-current={isOpen || undefined} data-aside={standing.status === NOT_PICKED || undefined}>
      <Still piece={piece} version={version} />
      <span className="versions__name t-body-s">{name}</span>
      {isTold(standing) && <Standing standing={standing} />}
      {rating && <span className="versions__rating t-meta">{RATINGS[rating]}</span>}
      {note && <span className="versions__note t-meta">{note}</span>}
    </a>
  );
}
