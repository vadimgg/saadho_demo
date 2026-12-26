import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { StepButton } from '#components/StepButton.jsx';
import { useDismiss } from '#lib/hooks.js';
import { useListPlace } from './useListPlace.js';
import './study-menu.css';

/**
 * The menu that changes a look, on every section of a study page and for the page as a whole: a
 * small pill that says what is on show, with the ways to the one before and the one after beside
 * it, and a list of everything there is to choose, opened by the name. The list stays open while
 * looks are tried from it; Esc, a press elsewhere or moving on by keyboard closes it, so only one
 * is ever open. With nothing to choose, the pill says so and is only words.
 *
 * name:     whose looks they are ('gallery', 'page')
 * groups:   what there is to choose (choiceGroups.js). The pill steps through the first
 * onChoose: (group, name) => void
 * children: what stands at the list's foot, in sight however long the list
 *
 * Keyboard: the pill's three buttons, then the list, where each group is one stop and the arrow
 * keys choose in it (they are radio buttons).
 */
export function StudyMenu({ name, groups, onChoose, children }) {
  const id = useId();
  const menu = useRef(null);
  const opener = useRef(null);
  const list = useRef(null);
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState('');
  const [first] = groups;
  const at = first.options.findIndex((o) => o.name === first.current);
  useListPlace(open, opener, list);

  const close = useCallback(() => {
    // Focus goes back to the name only if it was in the list
    if (list.current?.contains(document.activeElement)) opener.current.focus({ preventScroll: true });
    setOpen(false);
  }, []);
  useDismiss(menu, open, close);

  useEffect(() => {
    if (open) list.current.querySelector(':checked').focus({ preventScroll: true });
  }, [open]);

  // The one on show stays in sight in a long list, whichever way it was chosen
  useEffect(() => {
    if (!open) return;
    const scroller = list.current.firstElementChild;
    const row = scroller.querySelector(':checked').parentElement;
    const { scrollTop, clientHeight } = scroller;
    if (row.offsetTop < scrollTop || row.offsetTop + row.offsetHeight > scrollTop + clientHeight) {
      scroller.scrollTop = row.offsetTop - (clientHeight - row.offsetHeight) / 2;
    }
  }, [open, first.current]);

  const step = (by) => {
    const count = first.options.length;
    const next = (at + by + count) % count;
    onChoose(first, first.options[next].name);
    setSaid(`${first.options[next].label}, ${next + 1} of ${count}`);
  };

  const words = (
    <>
      <span className="study-menu__of">{name}</span>
      <span className="study-menu__dot" aria-hidden="true">·</span>
      <span className="study-menu__name">{first.options[at].label}</span>
    </>
  );

  if (!groups.some((g) => g.options.length > 1)) {
    return (
      <p className="study-menu study-menu__pill study-menu__pill--only t-meta">
        {words}
        <span className="study-menu__none">no others yet</span>
      </p>
    );
  }
  const steps = first.options.length > 1;
  return (
    <div
      className="study-menu"
      ref={menu}
      role="group"
      aria-label={`Studies: ${name}`}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <div className="study-menu__pill t-meta">
        {steps && <StepButton dir={-1} className="study-menu__step" label={`Previous ${first.label.toLowerCase()}`} onClick={() => step(-1)} />}
        <button type="button" ref={opener} className="study-menu__open" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => (open ? close() : setOpen(true))}>
          {words}
          {!steps && <ArrowIcon className="icon-arrow--sm study-menu__down" />}
        </button>
        {steps && <StepButton dir={1} className="study-menu__step" label={`Next ${first.label.toLowerCase()}`} onClick={() => step(1)} />}
      </div>
      <span className="visually-hidden" role="status">{said}</span>
      {open && (
        <div className="study-menu__list" id={id} ref={list}>
          <div className="study-menu__groups">
            {groups.map((group) => (
              <div key={group.key} className="study-menu__group" role="radiogroup" aria-labelledby={`${id}-${group.label}`}>
                <p className="study-menu__label t-label" id={`${id}-${group.label}`}>{group.label}</p>
                {group.options.map((o) => (
                  <label key={o.name} className="study-menu__choice t-meta">
                    <input
                      type="radio"
                      className="study-menu__radio"
                      name={`${id}-${group.label}`}
                      checked={o.name === group.current}
                      onChange={() => onChoose(group, o.name)}
                    />
                    {o.label}
                    {o.note && <span className="study-menu__note">{o.note}</span>}
                  </label>
                ))}
              </div>
            ))}
          </div>
          {children && <div className="study-menu__foot">{children}</div>}
        </div>
      )}
    </div>
  );
}
