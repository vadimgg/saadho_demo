import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useDismiss } from '#lib/hooks.js';
import { useListPlace } from './useListPlace.js';
import './study-menu.css';

/**
 * The menu that changes a look, on every section of a study page and for the page as a whole: one
 * plain drop-down button, `gallery: cards-paper ⌄`, that opens the list of everything there is to
 * choose. The list stays open while looks are tried from it; Esc, a press elsewhere or moving on
 * by keyboard closes it, so only one is ever open. A tool, so a plain chevron, not the brush's.
 * With nothing to choose there is no menu at all.
 *
 * name:     what the button says first ('gallery', 'theme'), for the first group's choice
 * groups:   what there is to choose (choiceGroups.js); one with nothing to choose isn't listed
 * onChoose: (group, name) => void
 * children: what stands at the list's foot, in sight however long the list
 *
 * Keyboard: the button, then the list, where each group is one stop and the arrow keys choose
 * in it (they are radio buttons).
 */
export function StudyMenu({ name, groups, onChoose, children }) {
  const id = useId();
  const menu = useRef(null);
  const opener = useRef(null);
  const list = useRef(null);
  const [open, setOpen] = useState(false);
  const listed = groups.filter((g) => g.options.length > 1);
  const [lead] = listed;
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
  }, [open, lead?.current]);

  if (!lead) return null;
  const current = lead.options.find((o) => o.name === lead.current);
  return (
    <div
      className="study-menu"
      ref={menu}
      role="group"
      aria-label={`Studies: ${name}`}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <button type="button" ref={opener} className="study-menu__open t-meta" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => (open ? close() : setOpen(true))}>
        <span className="study-menu__of">{lead === groups[0] ? name : lead.label.toLowerCase()}:</span>
        <span className="study-menu__name">{current.label}</span>
        <span className="study-menu__chevron" aria-hidden="true" />
      </button>
      {open && (
        <div className="study-menu__list" id={id} ref={list} data-short={listed.some((g) => g.low) || undefined}>
          <div className="study-menu__groups">
            {listed.map((group) => (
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
                    {o.preview && <img className="study-menu__preview" src={o.preview} alt="" width="28" height="28" />}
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
