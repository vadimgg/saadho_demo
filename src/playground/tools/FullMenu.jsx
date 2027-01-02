import { useEffect, useRef, useState } from 'react';
import { stillAt, useMadeStills } from '../../board/madeStills.js';
import { aboutOf, mainOf, saysOf, versionsIn } from './ideas.js';
import { nameOfVersion } from './pieces.js';
import { isNew } from './seen.js';
import './full-menu.css';

/**
 * All versions of a whole page (FullPage.jsx) at one look: the one that was picked, then the ideas that are open, by the part of the page they
 * are about, each with its small picture, taken at that part (src/board/stills.js), and what is different. What is passed over is behind one
 * word at the foot. A press shows one. The arrow keys go from picture to picture.
 * ideas: ideas.js;  children: what stands at the foot
 */
export function FullMenu({ id, piece, ideas, version, onShow, children }) {
  const made = useMadeStills();
  const box = useRef(null);
  const passed = versionsIn(ideas.aside);
  const [isPassed, showPassed] = useState(passed.includes(version));
  const passedNew = passed.filter((one) => isNew(piece, one)).length;

  // The one on show is in sight, and the keyboard on it
  useEffect(() => {
    const one = box.current.querySelector('[aria-current]') ?? box.current.querySelector('button');
    one?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    one?.focus({ preventScroll: true });
  }, [isPassed]);

  const onKeyDown = (e) => {
    const all = [...box.current.querySelectorAll('button')];
    const now = all.indexOf(e.target);
    if (now < 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    const to = { ArrowLeft: () => all[now - 1], ArrowRight: () => all[now + 1], ArrowUp: () => overOrUnder(all, now, -1), ArrowDown: () => overOrUnder(all, now, 1) }[e.key];
    if (!to) return;
    e.preventDefault();
    to()?.focus();
  };
  const tileOf = (one) => {
    const picture = stillAt(made, piece.name, one);
    const [about, says] = [aboutOf(piece, one), saysOf(piece, one)];
    return (
      <button
        key={one}
        type="button"
        className="full-menu__one t-meta"
        title={says && nameOfVersion(piece, one)}
        aria-current={one === version ? 'true' : undefined}
        onClick={() => onShow(one)}
      >
        <span className="full-menu__picture">{picture && <img src={picture} alt="" loading="lazy" decoding="async" />}</span>
        <span className="full-menu__words">
          {(about || isNew(piece, one)) && (
            <span className="full-menu__about tool__quiet">
              {about && <span className={one === mainOf(piece) ? 'full-menu__marked' : undefined}>{about}</span>} {isNew(piece, one) && <span className="full-menu__marked">New</span>}
            </span>
          )}
          <span className="full-menu__says">{says ?? nameOfVersion(piece, one)}</span>
        </span>
      </button>
    );
  };
  return (
    <div className="full-menu tool__glass" id={id} role="group" aria-label="All designs" onKeyDown={onKeyDown}>
      <div className="full-menu__scrolls" ref={box}>
        {ideas[isPassed ? 'aside' : 'open'].map(({ title, versions }) => (
          <section key={title ?? 'first'} className="full-menu__group">
            {title && <h2 className="full-menu__title t-meta tool__quiet">{title}</h2>}
            {versions.map(tileOf)}
          </section>
        ))}
      </div>
      <div className="full-menu__foot">
        {passed.length > 0 && (
          <button type="button" className="tool__press t-meta" onClick={() => showPassed(!isPassed)}>
            {isPassed && <span className="tool__chevron tool__chevron--back" aria-hidden="true" />}
            {isPassed ? 'Open ideas' : `Earlier designs: ${passed.length}`}
            {!isPassed && passedNew > 0 && <span className="full-menu__marked">{passedNew} new</span>}
            {!isPassed && <span className="tool__chevron" aria-hidden="true" />}
          </button>
        )}
        <p className="full-menu__keys t-meta tool__quiet">Keys: ← → next, C compare, D designs</p>
        {children}
      </div>
    </div>
  );
}

/** The picture nearest over or under one: in the next row that way. */
function overOrUnder(all, now, by) {
  const middleOf = (el) => el.offsetLeft + el.offsetWidth / 2;
  const others = (by > 0 ? all.slice(now) : all.slice(0, now).reverse()).filter((el) => (el.offsetTop - all[now].offsetTop) * by > 0);
  const row = others.filter((el) => el.offsetTop === others[0].offsetTop);
  return row.sort((a, b) => Math.abs(middleOf(a) - middleOf(all[now])) - Math.abs(middleOf(b) - middleOf(all[now])))[0];
}
